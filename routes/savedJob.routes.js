const express = require("express");
const {
  saveJob,
  getSavedJobs,
  deletedSavedJob,
} = require("../controllers/savedJob.controller");
const verifyToken = require("../middlewares/auth.middleware");
const verifyRole = require("../middlewares/role.middleware");
const router = express.Router();
router.post("/", verifyToken, verifyRole("jobseeker"), saveJob);
router.get("/", verifyToken, verifyRole("jobseeker"), getSavedJobs);
router.delete("/:jobId", verifyToken, verifyRole("jobseeker"), deletedSavedJob);
module.exports = router;
