const parseObjectId = require("../utils/parseObjectId");
const getJobseekerDashboard = async (req, res, next) => {
  try {
    const db = req.app.locals.db;

    const userId = parseObjectId(req.user.id, "user ID");

    const applicationCollection = db.collection("applications");
    const savedJobCollection = db.collection("savedJobs");

    const [
      totalApplications,
      totalSavedJobs,
      pending,
      reviewing,
      shortlisted,
      rejected,
      accepted,
    ] = await Promise.all([
      applicationCollection.countDocuments({ applicantId: userId }),
      savedJobCollection.countDocuments({ userId }),
      applicationCollection.countDocuments({ applicantId: userId, status: "pending" }),
      applicationCollection.countDocuments({ applicantId: userId, status: "reviewing" }),
      applicationCollection.countDocuments({ applicantId: userId, status: "shortlisted" }),
      applicationCollection.countDocuments({ applicantId: userId, status: "rejected" }),
      applicationCollection.countDocuments({ applicantId: userId, status: "accepted" }),
    ]);

    res.status(200).send({
      success: true,
      dashboard: {
        totalApplications,
        totalSavedJobs,
        applicationsByStatus: {
          pending,
          reviewing,
          shortlisted,
          rejected,
          accepted,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};
const getEmployerDashboard = async (req, res, next) => {
  try {
    const db = req.app.locals.db;
    const employerId = parseObjectId(req.user.id, "user ID");

    const jobCollection = db.collection("jobs");
    const applicationCollection = db.collection("applications");

    const jobs = await jobCollection.find({ employerId }).toArray();

    const jobIds = jobs.map((job) => job._id);

    const totalApplications = await applicationCollection.countDocuments({
      employerId,
    });

    const [
      pending,
      reviewing,
      shortlisted,
      rejected,
      accepted,
    ] = await Promise.all([
      applicationCollection.countDocuments({ employerId, status: "pending" }),
      applicationCollection.countDocuments({ employerId, status: "reviewing" }),
      applicationCollection.countDocuments({ employerId, status: "shortlisted" }),
      applicationCollection.countDocuments({ employerId, status: "rejected" }),
      applicationCollection.countDocuments({ employerId, status: "accepted" }),
    ]);

    const totalJobs = jobs.length;
    const activeJobs = jobs.filter((job) => job.status === "active").length;

    res.status(200).send({
      success: true,
      dashboard: {
        totalJobs,
        activeJobs,
        totalApplications,
        applicationsByStatus: {
          pending,
          reviewing,
          shortlisted,
          rejected,
          accepted,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getJobseekerDashboard,getEmployerDashboard };