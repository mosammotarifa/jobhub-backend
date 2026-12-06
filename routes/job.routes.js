const express = require("express");
const {
  createJob,
  getAllJobs,
  getSingleJob,
  updateJob,
  deleteJob,
} = require("../controllers/job.controller");
const { validateCreateJob, validateUpdateJob } = require("../middlewares/job.validation");
const verifyToken = require("../middlewares/auth.middleware");
const verifyRole = require("../middlewares/role.middleware");
const router = express.Router();
//public routes
router.get("/", getAllJobs);
router.get("/:id", getSingleJob);
//protected routes
router.post(
  "/",
  verifyToken,
  verifyRole("employer"),
  validateCreateJob,
  createJob,
);
router.patch(
  "/:id",
  verifyToken,
  verifyRole("employer", "admin"),
  validateUpdateJob,
  updateJob,
);
router.delete(
  "/:id",
  verifyToken,
  verifyRole("employer", "admin"),
  deleteJob,
);
module.exports = router;
