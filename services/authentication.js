const jwt = require("jsonwebtoken");
const secret = "Ankita@1502";

function createTokenForUser(user) {
  // Because _id is the unique identifier of the user in MongoDB.
  const payload = {
    _id: user._id,
    email: user.email,
    profileImageUrl: user.profileImageUrl,
    role: user.role,
    fullName: user.fullName,
  };

  // Ur token is valuable for all the schema fiels so u take them in payload
  const token = jwt.sign(payload, secret, {
    expiresIn: "30m",
  });
  return token;
}

function validateToken(token) {
  const payload = jwt.verify(token, secret);
  return payload;
}

module.exports = {
  createTokenForUser,
  validateToken,
};
