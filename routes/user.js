const { Router } = require("express");
const User = require("../models/user");

const router = Router();

// Login render
router.get("/signin", (req, res) => {
  return res.render("signin");
});
// Signup render
router.get("/user/signup", (req, res) => {
  return res.render("signup");
});

// post request in signup
router.post("/signup", async (req, res) => {
  // we extract those data
  const { fullName, email, password } = req.body;
  // we push these data in db
  const data = await User.create({
    fullName,
    email,
    password,
  });

  if (!data) {
    return res.status(401).send("User Cannot be created");
  }

  return res.redirect("/");
});

//post request for signin
router.post("/signin", async (req, res) => {
  const { email, password } = req.body;

  const token = await User.matchPasswordAndGenerateToken(email, password);

  if (!token) {
    return res.status(401).render("signin", {
      error: "Invalid Email or Password",
    });
  }
  // handling token to the cookie
  return res.cookie("token", token).redirect("/");
});

router.get("/logout", (req, res) => {
  res.clearCookie("token");
  req.user = null;
  res.redirect("/signin");
});

module.exports = router;
