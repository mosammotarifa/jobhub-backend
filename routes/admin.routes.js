const express = require("express");

const {
  getAllUsers,
  getSingleUser,
  updateUserRole,
  deleteUser,
  getAdminStats,
} = require("../controllers/admin.controller");

const verifyToken = require("../middlewares/auth.middleware");
const verifyRole = require("../middlewares/role.middleware");

const router = express.Router();

// All routes require admin access
router.use(verifyToken, verifyRole("admin"));

// Dashboard statistics
router.get("/stats", getAdminStats);

// User management
router.get("/users", getAllUsers);
router.get("/users/:id", getSingleUser);
router.patch("/users/:id/role", updateUserRole);
router.delete("/users/:id", deleteUser);

module.exports = router;