const express = require("express");
const {
  saveJob,
  getSavedJobs,
  deletedSavedJob,
} = require("../controllers/savedJob.controller");
const verifyToken = require("../middlewares/auth.middleware");
const AppError = require("../utils/AppError");
const router = express.Router();

const onlyJobseeker = (req, res, next) => {
  if (!req.user) {
    return next(new AppError("Authentication required", 401));
  }
  if (req.user.role !== "jobseeker") {
    return next(
      new AppError("Only jobseekers are allowed to save jobs", 403),
    );
  }
  next();
};

router.post("/", verifyToken, onlyJobseeker, saveJob);
router.get("/", verifyToken, onlyJobseeker, getSavedJobs);
router.delete("/:jobId", verifyToken, onlyJobseeker, deletedSavedJob);
module.exports = router;
