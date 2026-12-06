const { ObjectId } = require("mongodb");
const AppError = require("../utils/AppError");
const parseObjectId = require("../utils/parseObjectId");

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const createJob = async (req, res, next) => {
  try {
    const db = req.app.locals.db;
    const jobCollection = db.collection("jobs");
    const {
      title,
      description,
      categoryId,
      location,
      jobType,
      salary,
      requirements,
      responsibilities,
      deadline,
    } = req.body;
    const employerId = parseObjectId(req.user.id, "user ID");
    //validation category Id
    if (!ObjectId.isValid(categoryId)) {
      throw new AppError("Invalid category Id", 400);
    }
    //check category exists
    const category = await db
      .collection("categories")
      .findOne({ _id: new ObjectId(categoryId) });
    if (!category) {
      throw new AppError("Category not found", 404);
    }
    const newJob = {
      title,
      description,
      categoryId: new ObjectId(categoryId),
      categoryName: category.name,
      location,
      jobType,
      salary,
      requirements,
      responsibilities,
      deadline: new Date(deadline),
      employerId,
      status: "active",
    };
    const result = await jobCollection.insertOne(newJob);
    res.status(201).send({
      success: true,
      message: "job created successfully",
      jobId: result.insertedId,
    });
  } catch (error) {
    next(error);
  }
};
const getAllJobs = async (req, res, next) => {
  try {
    const db = req.app.locals.db;
    const jobCollection = db.collection("jobs");

    const {
      search,
      categoryId,
      location,
      jobType,
      minSalary,
      maxSalary,
      sortBy,
    } = req.query;

    const filter = {
      status: "active",
    };

    // Search by title
    if (search) {
      filter.title = { $regex: escapeRegex(String(search)), $options: "i" };
    }

    // Filter by category
    if (categoryId) {
      if (!ObjectId.isValid(categoryId)) {
        throw new AppError("Invalid category ID", 400);
      }

      filter.categoryId = new ObjectId(categoryId);
    }

    // Filter by location
    if (location) {
      filter.location = { $regex: escapeRegex(String(location)), $options: "i" };
    }

    // Filter by job type
    if (jobType) {
      filter.jobType = jobType;
    }

    // Filter by salary
    if (minSalary !== undefined && minSalary !== "") {
      const parsedMin = Number(minSalary);
      if (Number.isNaN(parsedMin) || parsedMin < 0) {
        throw new AppError("Invalid minSalary value", 400);
      }
      filter["salary.min"] = { $gte: parsedMin };
    }

    if (maxSalary !== undefined && maxSalary !== "") {
      const parsedMax = Number(maxSalary);
      if (Number.isNaN(parsedMax) || parsedMax < 0) {
        throw new AppError("Invalid maxSalary value", 400);
      }
      filter["salary.max"] = { $lte: parsedMax };
    }

    // Sorting
    const sortOptions = {
      newest: { _id: -1 },
      oldest: { _id: 1 },
      salaryLowToHigh: { "salary.min": 1 },
      salaryHighToLow: { "salary.max": -1 },
    };

    const sort = sortOptions[sortBy] || sortOptions.newest;

    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 10));
    const skip = (page - 1) * limit;

    const totalJobs = await jobCollection.countDocuments(filter);
    const totalPages = Math.ceil(totalJobs / limit);
    const jobs = await jobCollection
      .find(filter)
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .toArray();
    res.status(200).send({
      success: true,
      totalJobs,
      currentPage: page,
      totalPages,
      hasPreviousPage: page > 1,
      hasNextPage: page < totalPages,
      jobs,
    });
  } catch (error) {
    next(error);
  }
};
const getSingleJob = async (req, res, next) => {
  try {
    const db = req.app.locals.db;
    const jobCollection = db.collection("jobs");
    const id = req.params.id;
    if (!ObjectId.isValid(id)) {
      throw new AppError("Invalid job id", 400);
    }
    const job = await jobCollection.findOne({
      _id: new ObjectId(id),
      status: "active",
    });
    if (!job) {
      throw new AppError("job not found", 404);
    }
    res.status(200).send({
      success: true,
      job,
    });
  } catch (error) {
    next(error);
  }
};
const updateJob = async (req, res, next) => {
  try {
    const db = req.app.locals.db;
    const jobCollection = db.collection("jobs");
    const id = req.params.id;
    const isAdmin = req.user.role === "admin";
    const userId = isAdmin ? null : parseObjectId(req.user.id, "user ID");
    if (!ObjectId.isValid(id)) {
      throw new AppError("Invalid job id", 400);
    }
    //find job
    const existingJob = await jobCollection.findOne({
      _id: new ObjectId(id),
    });
    if (!existingJob) {
      throw new AppError("job not found", 404);
    }
    if (!isAdmin && existingJob.employerId.toString() !== userId.toString()) {
      throw new AppError("you are not allowd to updated this job", 403);
    }
    const updateData = { ...req.body };

    (delete updateData.employerId,
      delete updateData.status,
      delete updateData._id);

    //handle category update
    if (updateData.categoryId) {
      if (!ObjectId.isValid(updateData.categoryId)) {
        throw new AppError("Invalid category id ", 400);
      }
      const category = await db.collection("categories").findOne({
        _id: new ObjectId(updateData.categoryId),
      });
      if (!category) {
        throw new AppError("category not found", 404);
      }
      updateData.categoryId = new ObjectId(updateData.categoryId);
      updateData.categoryName = category.name;
    }

    //handle deadline update
    if (updateData.deadline) {
      updateData.deadline = new Date(updateData.deadline);
    }
    const result = await jobCollection.updateOne(
      { _id: new ObjectId(id) },
      { $set: updateData },
    );
    if (result.matchedCount === 0) {
      throw new AppError("job not Found", 404);
    }
    const updatedJob = await jobCollection.findOne({ _id: new ObjectId(id) });
    res.status(200).send({
      success: true,
      message: "job updated successfully",
      job: updatedJob,
    });
  } catch (error) {
    next(error);
  }
};
const deleteJob = async (req, res, next) => {
  try {
    const db = req.app.locals.db;
    const jobCollection = db.collection("jobs");
    const id = req.params.id;
    const isAdmin = req.user.role === "admin";
    const userId = isAdmin ? null : parseObjectId(req.user.id, "user ID");
    //validate job Id
    if (!ObjectId.isValid(id)) {
      throw new AppError("Invalied job id", 400);
    }
    //find job
    const existingJob = await jobCollection.findOne({
      _id: new ObjectId(id),
    });
    if (!existingJob) {
      throw new AppError("job not found", 404);
    }
    //check ownership
    if (!isAdmin && existingJob.employerId.toString() !== userId.toString()) {
      throw new AppError("you are not allowed to delted this job", 403);
    }
    await jobCollection.deleteOne({
      _id: new ObjectId(id),
    });
    res.status(200).send({
      success: true,
      message: "job deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};
module.exports = { createJob, getAllJobs, getSingleJob, updateJob, deleteJob };

