const { Schema, model } = require("mongoose");
// creatHmac is a algo for encrypting password
const { createHmac, randomBytes } = require("crypto");
const {
  createTokenForUser,
  validateToken,
} = require("../services/authentication");

const userSchema = new Schema(
  {
    fullName: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
    },
    salt: {
      type: String,
    },
    password: {
      type: String,
      required: true,
    },
    profileImageUrl: {
      type: String,
      default: "/images/default.jpg",
    },
    role: {
      type: String,
      enum: ["USER", "ADMIN"],
      default: "USER",
    },
  },
  {
    timestamps: true,
  }
);

// Pre-save hook for hashing password
// Before saving the user to the database, run this function.
userSchema.pre("save", function (next) {
  // this points to the current user who try to save
  const user = this;

  // If password not modified, skip hashing
  if (!user.isModified("password")) {
    return next();
  }

  // Generate salt
  const salt = randomBytes(16).toString("hex");

  // Hash password using SHA256
  const hashedPassword = createHmac("sha256", salt)
    .update(user.password)
    .digest("hex");

  user.salt = salt;
  user.password = hashedPassword;

  next();
});

//  mostly used in login where if password is matched it generates token then only
userSchema.statics.matchPasswordAndGenerateToken = async function (
  email,
  password
) {
  const user = await this.findOne({ email });

  if (!user) return null;

  // Hash the password with the stored salt
  const userProvidedHash = createHmac("sha256", user.salt)
    .update(password)
    .digest("hex");

  // Compare both hashes
  if (userProvidedHash !== user.password) return null;

  // Return user without sensitive fields
  const safeUser = user.toObject();

  // creating token then only when hashedPassword is verified
  const token = createTokenForUser(safeUser);
  return token;
};

const User = model("User", userSchema); // Capital U is standard
module.exports = User;
