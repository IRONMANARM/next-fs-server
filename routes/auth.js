const router = require("express").Router();
// const { time, about } = require("../controllers/auth");
const auth = require("../controllers/auth");
const { requireSignin, isAdmin } = require("../middlewares/auth");

// router.get("/", auth.time);
// router.get("/about", auth.about);
router.post("/register", auth.register);
router.post("/login", auth.login);

router.get("/user-secret", requireSignin, (req, res) => {
  res.json({ userId: req.user._id });
});
//   res.json({ message: "You got access to user secret page" });
// });

router.get("/admin-secret", requireSignin, isAdmin, (req, res) => {
  res.json({ message: "You got access to admin secret page" });
});

module.exports = router;
