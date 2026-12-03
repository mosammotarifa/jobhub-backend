const express = require("express");

const verifyToken = require("../middlewares/auth.middleware");
const verifyRole = require("../middlewares/role.middleware");
const { getJobseekerDashboard, getEmployerDashboard } = require("../controllers/deshboard.controllter");
const { getAdminStats } = require("../controllers/admin.controller");

const router = express.Router();

router.get(
  "/jobseeker",
  verifyToken,
  verifyRole("jobseeker"),
  getJobseekerDashboard
);
router.get(
  "/employer",
  verifyToken,
  verifyRole("employer"),
  getEmployerDashboard
);
router.get(
  "/admin",
  verifyToken,
  verifyRole("admin"),
  getAdminStats
);
module.exports = router;