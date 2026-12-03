const { registerUser, loginUser } = require("../controllers/auth.controller");
const verifyToken = require("../middlewares/auth.middleware");

const verifyRole = require("../middlewares/role.middleware");
const {
  validateRegister,
  validateLogin,
} = require("../middlewares/auth.validation");

const express = require("express");
const router = express.Router();
router.post("/", validateRegister, registerUser);
router.post("/login", validateLogin, loginUser);

// router.get("/me", verifyToken, verifyRole("admin"), (req, res) => {
//   res.status(200).send({
//     success: true,
//     user: req.user,
//   });
// });

// router.get("/admin", verifyToken, verifyRole("admin"), (req, res) => {
//   res.status(200).send({
//     success: true,
//     user: req.user,
//   });
// });
module.exports = router;
