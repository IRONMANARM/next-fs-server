const Blog = require("../models/blog");
const slugify = require("slugify");
const fs = require("fs");
const sharp = require("sharp");

// To create a blog
exports.create = async (req, res) => {
  try {
    // console.log("req.fields =>", req.fields); // It gives all info like blog title,blog content
    // console.log("req.files =>", req.files); // It gives all files like image files as form data
    const { title, content, category } = req.fields;
    const { path, type } = req.files.image;
    console.log(path, type); // Testing
    if (!title || !title.trim()) {
      return res.status(400).json({ error: "Title is required" });
    }
    if (!content || !content.trim()) {
      return res.status(400).json({ error: "Content is required" });
    }
    if (!category || !category.trim()) {
      return res.status(400).json({ error: "Category is required" });
    }
    if (!path || !type) {
      return res.status(400).json({ error: "Image is required" });
    }

    const blog = new Blog({
      title,
      slug: slugify(title),
      content,
      category,
      postedBy: req.user._id,
    });

    // To check for already posted
    const existingBlog = await Blog.findOne({ slug: slugify(title) });
    if (existingBlog) {
      return res.status(400).json({ error: "Title is already taken" });
    }
    // save image in local directory
    const imageFileName = `${blog._id}.${type.split("/")[1]}`; // 'image/png' by the split we can chose which part to get
    // fs.copyFileSync(path, `./uploads/${imageFileName}`);
    await sharp(path).resize(1200).toFile(`./uploads/${imageFileName}`); //one value=width and height will auto

    blog.image = imageFileName;
    // saving the blog
    await blog.save();

    res.json(blog);
  } catch (err) {
    console.log(err);
    return res.status(400).json({ error: "Error creating blog post" });
  }
};

exports.read = async (req, res) => {
  try {
    const { slug } = req.params;
    const blog = await Blog.findOne({ slug }).populate("postedBy", "name");
    res.json(blog);
  } catch (err) {
    console.log(err);
    return res.status(500).json({ error: "Error fetching blog post" });
  }
};

exports.list = async (req, res) => {
  try {
    const blogs = await Blog.find({})
      .populate("postedBy", "name")
      .sort({ createdAt: -1 });
    res.json(blogs);
  } catch (err) {
    console.log(err);
    return res.status(500).json({ error: "Error fetching blog post" });
  }
};

// To update the blog
exports.update = async (req, res) => {
  try {
    const { title, content, category } = req.fields;
    const { path, type } = req.files.image;
    const { slug } = req.params;
    // console.log(path, type); // Testing
    if (!title || !title.trim()) {
      return res.status(400).json({ error: "Title is required" });
    }
    if (!content || !content.trim()) {
      return res.status(400).json({ error: "Content is required" });
    }
    if (!category || !category.trim()) {
      return res.status(400).json({ error: "Category is required" });
    }
    if (!path || !type) {
      return res.status(400).json({ error: "Image is required" });
    }

    // to check for existing blog
    const blog = await Blog.findOne({ slug });
    if (!blog) {
      return res.status(400).json({ error: "Blog not found" });
    }
    //check if image is updated
    // if (req.files.image) {
    //   // remove existing image
    //   fs.unlinkSync(`./uploads/${blog._id}.${blog.image.split(".")[1]}`); //delete
    //   // fs.copyFileSync(path, `./uploads/${imageFileName}`); //new updated
    //   await sharp(path).resize(1200).toFile(`./uploads/${imageFileName}`);
    //   blog.image = imageFileName;
    // }
    if (blog.image && fs.existsSync(`./uploads/${blog.image}`)) {
      fs.unlinkSync(`./uploads/${blog.image}`); //delete
    }
    const imageFileName = `${blog._id}.${type.split("/")[1]}`; // 'image/png' by the split we can chose which part to get
    await sharp(path).resize(1200).toFile(`./uploads/${imageFileName}`);
    blog.image = imageFileName;

    blog.title = title;
    blog.slug = slugify(title);
    blog.content = content;
    blog.category = category;

    // saving the blog
    await blog.save();

    res.json(blog);
  } catch (err) {
    console.log(err);
    return res.status(400).json({ error: "Error creating blog post" });
  }
};

// To delete a blog
exports.remove = async (req, res) => {
  try {
    const { slug } = req.params;
    const blog = await Blog.findOneAndDelete({ slug });
    if (blog) {
      fs.unlinkSync(`./uploads/${blog._id}.${blog.image.split(".")[1]}`);
      res.json({ message: "Blog deleted successfully" });
    }
  } catch (err) {
    console.log(err);
    return res.status(400).json({ error: "Error deleting blog post" });
  }
};
