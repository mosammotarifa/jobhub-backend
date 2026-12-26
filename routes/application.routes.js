const express = require("express");
const {
  createApplication,
  getMyApplication,
  getJobApplications,
  updateApplicationStatus,
} = require("../controllers/application.controller");
const {
  validateCreateApplication,
  validateUpdatedApplicationStatus,
} = require("../middlewares/application.validation");
const verifyToken = require("../middlewares/auth.middleware");
const verifyRole = require("../middlewares/role.middleware");

const router = express.Router();
router.post(
  "/",
  verifyToken,
  verifyRole("jobseeker"),
  validateCreateApplication,
  createApplication,
);
router.get(
  "/my-applications",
  verifyToken,
  verifyRole("jobseeker"),
  getMyApplication,
);
router.get(
  "/job/:jobId",
  verifyToken,
  verifyRole("employer", "admin"),
  getJobApplications,
);
router.patch(
  "/:applicationId/status",
  verifyToken,
  verifyRole("employer"),
  validateUpdatedApplicationStatus,
  updateApplicationStatus,
);
module.exports = router;
