const jwt = require("jsonwebtoken");
// when not works uncomment it
// require("dotenv").config
const User = require("../models/user");

exports.requireSignin = (req, res, next) => {
  try {
    const decoded = jwt.verify(
      req.headers.authorization,
      process.env.JWT_SECRET
    );
    console.log(decoded); //remove if not want console messy
    req.user = decoded;
    next();
  } catch (err) {
    console.log(err);
    return res.status(401).json({ error: "Invalid Token!" });
  }
};

exports.isAdmin = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    if (user.role !== "Admin") {
      return res.status(401).json({ error: "Admin resource.Access denied!" });
    } else {
      next();
    }
  } catch (err) {
    console.log(err);
    return res.status(401).json({ error: "Admin resource.Access denied!" });
  }
};
