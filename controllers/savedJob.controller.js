const { ObjectId } = require("mongodb");
const AppError = require("../utils/AppError");
const parseObjectId = require("../utils/parseObjectId");

const saveJob = async (req, res, next) => {
  try {
    const db = req.app.locals.db;
    const savedCollection = db.collection("savedJobs");
    const jobCollection = db.collection("jobs");
    const userObjectId = parseObjectId(req.user.id, "user id");
    const { jobId } = req.body || {};
    //validate job Id
    if (!ObjectId.isValid(jobId)) {
      throw new AppError(" Invalid job id", 400);
    }
    //chek whether job exists and is active
    const existingJob = await jobCollection.findOne({
      _id: new ObjectId(jobId),
      status: "active",
    });
    if (!existingJob) {
      throw new AppError(" job not fount or no longer active", 404);
    }
    //check whther job is alreadyt saved
    const existingSavedJob = await savedCollection.findOne({
      jobId: new ObjectId(jobId),
      userId: userObjectId,
    });
    if (existingSavedJob) {
      throw new AppError("you have already saved this job", 409);
    }
    const savedJobData = {
      jobId: new ObjectId(jobId),
      userId: userObjectId,
      savedAt: new Date(),
    };
    const result = await savedCollection.insertOne(savedJobData);
    res.status(201).send({
      success: true,
      message: "job saved successfully",
      savedJobId: result.insertedId,
    });
  } catch (error) {
    next(error);
  }
};
const getSavedJobs = async (req, res, next) => {
  try {
    const db = req.app.locals.db;
    const savedCollection = db.collection("savedJobs");
    const jobCollection = db.collection("jobs");
    const userObjectId = parseObjectId(req.user.id, "user id");
    const savedJobs = await savedCollection
      .find({ userId: userObjectId })
      .sort({ _id: -1 })
      .toArray();
    const jobs = await Promise.all(
      savedJobs.map((savedJob) =>
        jobCollection.findOne({ _id: savedJob.jobId }),
      ),
    );
    res.status(200).send({
      success: true,
      totalSavedJobs: jobs.filter(Boolean).length,
      savedJobs: jobs.filter(Boolean),
    });
  } catch (error) {
    next(error);
  }
};
const deletedSavedJob = async (req, res, next) => {
  try {
    const db = req.app.locals.db;
    const savedCollection = db.collection("savedJobs");
    const userObjectId = parseObjectId(req.user.id, "user id");
    const jobId = req.params.jobId;
    //validate job Id
    if (!ObjectId.isValid(jobId)) {
      throw new AppError("Invalied job Id", 400);
    }
    //find saved job
    const existingSavedJob = await savedCollection.findOne({
      jobId: new ObjectId(jobId),
      userId: userObjectId,
    });
    if (!existingSavedJob) {
      throw new AppError("Saved job not found", 404);
    }
    await savedCollection.deleteOne({
      _id: existingSavedJob._id,
    });
    res.status(200).send({
      success: true,
      message: "saved job removed successfully",
    });
  } catch (error) {
    next(error);
  }
};
module.exports = { saveJob, getSavedJobs, deletedSavedJob };
