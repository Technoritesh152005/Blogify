require("dotenv").config();
const express = require("express");
const path = require("path");
const userRoutes = require("./routes/user");
const app = express();
const PORT = process.env.PORT || 8000;
const mongoose = require("mongoose");
const blogRoutes = require("./routes/blog");
const cookieParser = require("cookie-parser");
const { checkForAuthenticationCookie } = require("./middleware/authentication");
const Blog = require("./models/blog");

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URL).then(() => {
  console.log("DB connected");
});

// Middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
// this converts cookie into object from string
app.use(cookieParser());
app.use(checkForAuthenticationCookie("token")); // <-- Sets req.user if token valid
// for viewing pic as they r static express find it difficult to view
app.use("/uploads", express.static("uploads"));
// “Make everything inside the uploads/ folder available to the browser.”
app.use(express.static(path.join(__dirname, "uploads")));
app.use(express.static(path.join(__dirname, "public")));

// Make user available to ALL EJS templates
app.use((req, res, next) => {
  res.locals.user = req.user; // <-- Required for navbar
  next();
});

// EJS setup
app.set("view engine", "ejs");
app.set("views", path.resolve("./views"));

// Home route
// app.get always handle single url
app.get("/", async (req, res) => {
  // Debug
  // as we want to show all blogs in home we take it from Blog collections
  const allBlogs = await Blog.find({});
  res.render("Home", {
    user: req.user,
    blog: allBlogs,
  });
});

// Routes
// app.use means when u want to work on multiple urls or we can say simply mounting
// /+/login = /login
app.use("/", userRoutes);
app.use("/blog", blogRoutes);
// Start server
app.listen(PORT, () => {
  console.log(`Server is started at port ${PORT}`);
});


// what all to add
// add like to post also comments.
// show views to comment
// make blog look good like instagram 