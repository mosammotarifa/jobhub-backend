const { ObjectId } = require("mongodb");
const AppError = require("../utils/AppError");
const parseObjectId = require("../utils/parseObjectId");

const createCompany = async (req, res, next) => {
  try {
    const db = req.app.locals.db;
    const companyCollection = db.collection("companies");

    const employerId = parseObjectId(req.user.id, "user ID");

    // Check whether employer already has a company
    const existingCompany = await companyCollection.findOne({
      employerId,
    });

    if (existingCompany) {
      throw new AppError("You already have a company profile", 409);
    }

    const companyData = {
      employerId,
      name: req.body.name,
      description: req.body.description,
      industry: req.body.industry,
      website: req.body.website,
      location: req.body.location,
      logo: req.body.logo,
      ...(req.body.coverImage ? { coverImage: req.body.coverImage } : {}),
    };

    const result = await companyCollection.insertOne(companyData);

    res.status(201).send({
      success: true,
      message: "Company profile created successfully",
      companyId: result.insertedId,
    });
  } catch (error) {
    next(error);
  }
};

const getAllCompanies = async (req, res, next) => {
  try {
    const db = req.app.locals.db;
    const companyCollection = db.collection("companies");

    const companies = await companyCollection
      .find()
      .sort({ _id: -1 })
      .toArray();

    res.status(200).send({
      success: true,
      totalCompanies: companies.length,
      companies,
    });
  } catch (error) {
    next(error);
  }
};

const getSingleCompany = async (req, res, next) => {
  try {
    const db = req.app.locals.db;
    const companyCollection = db.collection("companies");
    const id = req.params.id;

    if (!ObjectId.isValid(id)) {
      throw new AppError("Invalid company ID", 400);
    }

    const company = await companyCollection.findOne({
      _id: new ObjectId(id),
    });

    if (!company) {
      throw new AppError("Company not found", 404);
    }

    res.status(200).send({
      success: true,
      company,
    });
  } catch (error) {
    next(error);
  }
};

const updateCompany = async (req, res, next) => {
  try {
    const db = req.app.locals.db;
    const companyCollection = db.collection("companies");
    const isAdmin = req.user.role === "admin";
    const employerId = isAdmin ? null : parseObjectId(req.user.id, "user ID");
    const id = req.params.id;

    if (!ObjectId.isValid(id)) {
      throw new AppError("Invalid company ID", 400);
    }

    const existingCompany = await companyCollection.findOne({
      _id: new ObjectId(id),
    });

    if (!existingCompany) {
      throw new AppError("Company not found", 404);
    }

    if (
      !isAdmin &&
      existingCompany.employerId.toString() !== employerId.toString()
    ) {
      throw new AppError("You are not allowed to update this company", 403);
    }

    const updateData = { ...req.body };

    delete updateData.employerId;
    delete updateData._id;

    await companyCollection.updateOne(
      { _id: new ObjectId(id) },
      { $set: updateData },
    );

    res.status(200).send({
      success: true,
      message: "Company updated successfully",
    });
  } catch (error) {
    next(error);
  }
};

const deleteCompany = async (req, res, next) => {
  try {
    const db = req.app.locals.db;
    const companyCollection = db.collection("companies");
    const isAdmin = req.user.role === "admin";
    const employerId = isAdmin ? null : parseObjectId(req.user.id, "user ID");
    const id = req.params.id;

    if (!ObjectId.isValid(id)) {
      throw new AppError("Invalid company ID", 400);
    }

    const existingCompany = await companyCollection.findOne({
      _id: new ObjectId(id),
    });

    if (!existingCompany) {
      throw new AppError("Company not found", 404);
    }

    if (
      !isAdmin &&
      existingCompany.employerId.toString() !== employerId.toString()
    ) {
      throw new AppError("You are not allowed to delete this company", 403);
    }

    await companyCollection.deleteOne({
      _id: new ObjectId(id),
    });

    res.status(200).send({
      success: true,
      message: "Company deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

const getMyCompany = async (req, res, next) => {
  try {
    const db = req.app.locals.db;
    const companyCollection = db.collection("companies");

    const employerId = parseObjectId(req.user.id, "user ID");

    const company = await companyCollection.findOne({
      employerId,
    });

    if (!company) {
      throw new AppError("Company profile not found", 404);
    }

    res.status(200).send({
      success: true,
      company,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createCompany,
  getAllCompanies,
  getSingleCompany,
  getMyCompany,
  updateCompany,
  deleteCompany,
};
