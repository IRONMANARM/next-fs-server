const mongoose = require("mongoose");

const blogSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      max: 320,
    },
    // To make URL clean and eassy
    slug: {
      type: String,
      lowercase: true,
      unique: true,
      index: true, // it will improve performance of quries
      required: true,
    },
    content: {
      type: {}, // For any type of data
      required: true,
    },
    category: {
      type: String,
    },

    postedBy: {
      type: mongoose.Schema.Types.ObjectId, //.populate() to find who post the blog
      ref: "User",
    },
    image: String,
  },
  { timestamps: true }
);

module.exports = mongoose.model("Blog", blogSchema);
