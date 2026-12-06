const { ObjectId } = require("mongodb");
const AppError = require("../utils/AppError");
const getAllUsers = async (req, res, next) => {
  try {
    const db = req.app.locals.db;
    const userCollection = db.collection("user");

    const users = await userCollection
      .find({}, { projection: { password: 0 } })
      .sort({ _id: -1 })
      .toArray();

    res.status(200).send({
      success: true,
      totalUsers: users.length,
      users,
    });
  } catch (error) {
    next(error);
  }
};
const getSingleUser = async (req, res, next) => {
  try {
    const db = req.app.locals.db;
    const userCollection = db.collection("user");
    const id = req.params.id;

    if (!ObjectId.isValid(id)) {
      throw new AppError("Invalid user ID", 400);
    }

    const user = await userCollection.findOne(
      { _id: new ObjectId(id) },
      { projection: { password: 0 } }
    );

    if (!user) {
      throw new AppError("User not found", 404);
    }

    res.status(200).send({
      success: true,
      user,
    });
  } catch (error) {
    next(error);
  }
};
const updateUserRole = async (req, res, next) => {
  try {
    const db = req.app.locals.db;
    const userCollection = db.collection("user");
    const id = req.params.id;
    const { role } = req.body || {};

    if (!ObjectId.isValid(id)) {
      throw new AppError("Invalid user ID", 400);
    }

    if (id === req.user.id) {
      throw new AppError("You cannot change your own role", 403);
    }

    const allowedRoles = ["jobseeker", "employer", "admin"];

    if (!allowedRoles.includes(role)) {
      throw new AppError("Invalid user role", 400);
    }

    const existingUser = await userCollection.findOne({
      _id: new ObjectId(id),
    });

    if (!existingUser) {
      throw new AppError("User not found", 404);
    }

    await userCollection.updateOne(
      { _id: new ObjectId(id) },
      { $set: { role } }
    );

    res.status(200).send({
      success: true,
      message: "User role updated successfully",
    });
  } catch (error) {
    next(error);
  }
};
const deleteUser = async (req, res, next) => {
  try {
    const db = req.app.locals.db;
    const userCollection = db.collection("user");
    const id = req.params.id;

    if (!ObjectId.isValid(id)) {
      throw new AppError("Invalid user ID", 400);
    }

    if (id === req.user.id) {
      throw new AppError("You cannot delete your own account", 403);
    }

    const existingUser = await userCollection.findOne({
      _id: new ObjectId(id),
    });

    if (!existingUser) {
      throw new AppError("User not found", 404);
    }

    await userCollection.deleteOne({
      _id: new ObjectId(id),
    });

    res.status(200).send({
      success: true,
      message: "User deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};
const getAdminStats = async (req, res, next) => {
  try {
    const db = req.app.locals.db;

    const userCollection = db.collection("user");
    const jobCollection = db.collection("jobs");
    const applicationCollection = db.collection("applications");
    const companyCollection = db.collection("companies");

    const [
      totalUsers,
      totalJobseekers,
      totalEmployers,
      totalAdmins,
      totalJobs,
      totalApplications,
      totalCompanies,
    ] = await Promise.all([
      userCollection.countDocuments(),
      userCollection.countDocuments({ role: "jobseeker" }),
      userCollection.countDocuments({ role: "employer" }),
      userCollection.countDocuments({ role: "admin" }),
      jobCollection.countDocuments(),
      applicationCollection.countDocuments(),
      companyCollection.countDocuments(),
    ]);

    res.status(200).send({
      success: true,
      stats: {
        totalUsers,
        totalJobseekers,
        totalEmployers,
        totalAdmins,
        totalJobs,
        totalApplications,
        totalCompanies,
      },
    });
  } catch (error) {
    next(error);
  }
};
module.exports = {
  getAllUsers,
  getSingleUser,
  updateUserRole,
  deleteUser,
  getAdminStats,
};