const { ObjectId } = require("mongodb");
const AppError = require("../utils/AppError");
const parseObjectId = require("../utils/parseObjectId");

const createApplication = async (req, res, next) => {
  try {
    const db = req.app.locals.db;
    const applicationCollection = db.collection("applications");
    const jobCollection = db.collection("jobs");
    const { jobId, resume, coverLetter } = req.body;
    //volidate job id
    if (!ObjectId.isValid(jobId)) {
      throw new AppError("Invalid iob Id", 400);
    }
    //check whether job existes and is active
    const existingJob = await jobCollection.findOne({
      _id: new ObjectId(jobId),
      status: "active",
    });
    if (!existingJob) {
      throw new AppError("job not found or no longer active", 404);
    }
    const applicantId = parseObjectId(req.user.id, "user ID");
    const existingApplication = await applicationCollection.findOne({
      jobId: new ObjectId(jobId),
      applicantId,
    });
    if (existingApplication) {
      throw new AppError("you have already applied for this job", 409);
    }
    //create application
    const applicationData = {
      jobId: new ObjectId(jobId),
      employerId: existingJob.employerId,
      applicantId,
      resume,
      coverLetter,
      status: "pending",
        createdAt: new Date(),
    };
    const result = await applicationCollection.insertOne(applicationData);
    res.status(201).send({
      success: true,
      message: "Application submitted successfully ",
      applicationId: result.insertedId,
    });
  } catch (error) {
    next(error);
  }
};
const getMyApplication = async (req, res, next) => {
  try {
    const db = req.app.locals.db;
    const applicationCollection = db.collection("applications");

    const applicantId = parseObjectId(req.user.id, "user ID");

    const applications = await applicationCollection
      .find({
        applicantId,
      })
      .sort({ _id: -1 })
      .toArray();

    res.status(200).send({
      success: true,
      totalApplications: applications.length,
      applications,
    });
  } catch (error) {
    next(error);
  }
};
const getJobApplications = async (req, res, next) => {
  try {
    const db = req.app.locals.db;
    const applicationCollection = db.collection("applications");
    const jobCollection = db.collection("jobs");
    const jobId = req.params.jobId;
    const isAdmin = req.user.role === "admin";
    const employerId = isAdmin ? null : parseObjectId(req.user.id, "user ID");
    //validate job Id
    if (!ObjectId.isValid(jobId)) {
      throw new AppError("Invalid job Id", 400);
    }
    //check job owership
    const jobQuery = isAdmin
      ? { _id: new ObjectId(jobId) }
      : { _id: new ObjectId(jobId), employerId };
    const existingJob = await jobCollection.findOne(jobQuery);
    if (!existingJob) {
      throw new AppError("job not found or you are not authorized", 404);
    }
    //find applications for this job
    const applications = await applicationCollection
      .find({
        jobId: new ObjectId(jobId),
      })
      .sort({ _id: -1 })
      .toArray();
    res.status(200).send({
      success: true,
      totalApplications: applications.length,
      applications,
    });
  } catch (error) {
    next(error);
  }
};
const updateApplicationStatus = async (req, res, next) => {
  try {
    const db = req.app.locals.db;
    const applicationCollection = db.collection("applications");
    const jobCollection = db.collection("jobs");
    const applicationId = req.params.applicationId;
    const { status } = req.body;
    const employerId = parseObjectId(req.user.id, "user ID");
    //validate application Id
    if (!ObjectId.isValid(applicationId)) {
      throw new AppError("Invalid application Id", 400);
    }
    //find application
    const existingApplication = await applicationCollection.findOne({
      _id: new ObjectId(applicationId),
    });
    if (!existingApplication) {
      throw new AppError("Application not found", 404);
    }
    //check job ownership
    const existingJob = await jobCollection.findOne({
      _id: existingApplication.jobId,
      employerId,
    });
    if (!existingJob) {
      throw new AppError(
        "you are not authorized to update this application,",
        403,
      );
    }
    //updateStatus
    await applicationCollection.updateOne(
      { _id: new ObjectId(applicationId) },
      { $set: { status } },
    );
    res.status(200).send({
      success: true,
      message: "Application status updated successfully",
    });
  } catch (error) {
    next(error);
  }
};
module.exports = {
  createApplication,
  getMyApplication,
  getJobApplications,
  updateApplicationStatus,
};
