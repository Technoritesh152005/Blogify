const { Schema, model } = require("mongoose");

const blogSchema = new Schema(
  {
    title: {
      type: String,
      required: true,
    },
    content: {
      type: String,
      required: true,
    },
     views: {
      type: Number,
      default: 0,
    },
    coverImageUrl: {
      type: String,
    },
    likes: [{ type: Schema.Types.ObjectId, ref: "User" }],
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
    },
  },
  { timestamps: true }
);

blogSchema.virtual("readTime").get(function () {
  const words = this.content.split(" ").length;
  const minutes = Math.ceil(words / 200);
  return minutes;
});


const Blog = model("blog", blogSchema);

module.exports = Blog;
