const { Router } = require("express");
const Blog = require("../models/blog");
const Comment = require("../models/comment");
const multer = require("multer");
const router = Router();

// ----- DISK STORAGE SETUP -----
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "uploads/"); // Save images in uploads folder
  },
  filename: function (req, file, cb) {
    const uniqueName = Date.now() + "-" + file.originalname;
    cb(null, uniqueName); // Save with unique filename
  },
});

const upload = multer({ storage });

// it is sometype of middleware
function requireLogin(req, res, next) {
  if (!req.user) return res.redirect("/signin");
  next();
}

// Get all post
router.get("/add-new", requireLogin, (req, res) => {
  return res.render("addBlog");
});

//    /blog + /:id ==== /blog/691de9a7b75cf347c85a6669
router.get("/:id", async (req, res) => {
  // get ur blog  from blogs database with the given id
  // Populate = Use the ObjectId to fetch the full document
  const blog = await Blog.findById(req.params.id).populate("createdBy");

  blog.views += 1;
  await blog.save();
  
  const comments = await Comment.find({ blogId: req.params.id })
    .populate("createdBy")
    .sort({ createdAt: -1 });

  return res.render("blog", {
    user: req.user,
    blog,
    comments,
  });
});

//  POST NEW BLOG
// u must be thinking why /
// in addblog.ejs we used /blog means action will perform in /blog
// but in index it is already /blog so er mounting our url like /blog + / =/blog
router.post(
  "/",
  requireLogin,
  //   imageCover is a name for the tag ib addblog ejs
  upload.single("imageCover"),
  async (req, res) => {
    try {
      const { title, content } = req.body;

      const blogData = await Blog.create({
        title,
        content,
        createdBy: req.user._id,
        coverImageUrl: req.file ? `/uploads/${req.file.filename}` : null,
      });

      return res.redirect("/");
    } catch (err) {
      console.log(err);
      return res.status(500).send("Error creating blog");
    }
  }
);

router.post("/comment/:blogId", requireLogin, async (req, res) => {
  await Comment.create({
    content: req.body.content,
    blogId: req.params.blogId,
    createdBy: req.user._id,
  });

  //   returning him to that blog
  return res.redirect("/blog/" + req.params.blogId);
});

router.post("/like/:id", requireLogin, async (req, res) => {
  const blog = await Blog.findById(req.params.id);

  if (!blog.likes.includes(req.user._id)) {
    blog.likes.push(req.user._id);
  }

  await blog.save();
  res.redirect("/blog/" + req.params.id);
});


module.exports = router;
