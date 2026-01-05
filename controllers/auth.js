const { hashPassword, comparePassword } = require("../helpers/auth");
const User = require("../models/user");
const validator = require("email-validator");
const jwt = require("jsonwebtoken");

//REGISTERATION

try {
  exports.register = async (req, res) => {
    // console.log(req.body);
    // destructure re.body(request body)
    const { name, email, password } = req.body;
    //validation
    if (!name || name.trim() === "") {
      return res.status(400).json({ error: "Name is required" });
    }
    if (!validator.validate(email)) {
      return res.status(400).json({ error: "Enter a valid E-mail" });
    }
    if (!password) {
      return res.status(400).json({ error: "password is required" });
    }
    if (password.length < 6) {
      return res
        .status(400)
        .json({ error: "password should be more than 6 characters" });
    }
    const existingUser = await User.findOne({ email });
    if (existingUser) return res.status(400).json({ error: "Email is taken" });
    // then hash password
    const hashedPassword = await hashPassword(password);
    // then create and save user
    const user = await new User({
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
    }).save(); //to save data
    // await user.save(); //other way to save data

    // generate jwt
    const token = jwt.sign({ _id: user._id }, process.env.JWT_SECRET, {
      expiresIn: "1d", //also can use 1h, 1d= 1 day
    });

    user.password = undefined;

    // afterthat send response
    res.json({ user, token });
  };
  // const time = (req, res) => {
  //   res.json({
  //     time: new Date().toDateString(),
  //   });
  // };

  // const about = (req, res) => {
  //   res.json({
  //     data: "This is the data for about page...",
  //   });
  // };

  // module.exports = {
  //   time,
  //   about,
  // };
} catch (err) {
  console.log(err);
  return res.status(400).json({ error: "Something went wrong!" });
}

//LOGIN
try {
  exports.login = async (req, res) => {
    const { email, password } = req.body;
    //find user by email
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ error: "No user existed" });
    }
    //compare the password
    const match = await comparePassword(password, user.password);
    if (!match) {
      return res.status(400).json({ error: "Wrong Password!!" });
    }
    //create jwt
    const token = jwt.sign({ _id: user._id }, process.env.JWT_SECRET, {
      expiresIn: "1d", //also can use 1h, 1d= 1 day
    });
    // console.log(req.body);
    // console.log(user);
    // console.log(token);

    user.password = undefined;
    res.json({ user, token });
  };
} catch (err) {
  console.log(err);
  return res.status(400).json({ error: "Something gone wrong!" });
}
