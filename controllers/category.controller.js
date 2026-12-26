const AppError = require("../utils/AppError");
const { ObjectId } = require("mongodb");

const getCategories = async (req, res, next) => {
  try {
    const db = req.app.locals.db;
    const categoryCollection = db.collection("categories");
    const categories = await categoryCollection
      .find({})
      .sort({ name: 1 })
      .toArray();
    res.status(200).send({
      success: true,
      totalCategories: categories.length,
      categories,
    });
  } catch (error) {
    next(error);
  }
};
const generateSlug = (value) => {
  const cleaned = value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return cleaned || value.toLowerCase().trim().replace(/\s+/g, "-");
};

const createCategory = async (req, res, next) => {
  try {
    const db = req.app.locals.db;
    const categoryCollection = db.collection("categories");

    const { name } = req.body;
    const slug = req.body.slug ? generateSlug(req.body.slug) : generateSlug(name);

    const existingCategory = await categoryCollection.findOne({
      $or: [{ name }, { slug }],
    });

    if (existingCategory) {
      throw new AppError("Category already exists", 409);
    }

    const newCategory = {
      name,
      slug,
      createdAt: new Date(),
    };

    const result = await categoryCollection.insertOne(newCategory);

    res.status(201).send({
      success: true,
      message: "Category created successfully",
      categoryId: result.insertedId,
    });
  } catch (error) {
    next(error);
  }
};
const updateCategory = async (req, res, next) => {
  try {
    const db = req.app.locals.db;
    const categoryCollection = db.collection("categories");
    const id = req.params.id;

    if (!ObjectId.isValid(id)) {
      throw new AppError("Invalid category ID", 400);
    }

    const { name, slug } = req.body;

    if (!name && !slug) {
      throw new AppError("At least one field is required", 400);
    }

    const existingCategory = await categoryCollection.findOne({
      _id: new ObjectId(id),
    });

    if (!existingCategory) {
      throw new AppError("Category not found", 404);
    }

    const updateData = {};

    if (name) updateData.name = name;
    if (slug) updateData.slug = slug;

    const duplicateCategory = await categoryCollection.findOne({
      _id: { $ne: new ObjectId(id) },
      $or: [...(name ? [{ name }] : []), ...(slug ? [{ slug }] : [])],
    });

    if (duplicateCategory) {
      throw new AppError("Category name or slug already exists", 409);
    }

    await categoryCollection.updateOne(
      { _id: new ObjectId(id) },
      { $set: updateData },
    );

    res.status(200).send({
      success: true,
      message: "Category updated successfully",
    });
  } catch (error) {
    next(error);
  }
};
const deleteCategory = async (req, res, next) => {
  try {
    const db = req.app.locals.db;
    const categoryCollection = db.collection("categories");
    const id = req.params.id;

    if (!ObjectId.isValid(id)) {
      throw new AppError("Invalid category ID", 400);
    }

    const existingCategory = await categoryCollection.findOne({
      _id: new ObjectId(id),
    });

    if (!existingCategory) {
      throw new AppError("Category not found", 404);
    }

    const result = await categoryCollection.deleteOne({
      _id: new ObjectId(id),
    });

    res.status(200).send({
      success: true,
      message: "Category deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};
module.exports = {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
};
