const express = require("express");
const {
  getUserProfile,
  updateUserProfile,
} = require("../controllers/user.controller");
const verifyToken = require("../middlewares/auth.middleware");
const { validateupdatedProfile } = require("../middlewares/user.validation");
const router = express.Router();
router.get("/", verifyToken, getUserProfile);
router.patch("/", verifyToken, validateupdatedProfile, updateUserProfile);
module.exports = router;
