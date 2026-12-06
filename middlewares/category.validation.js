const { z } = require("zod");
const AppError = require("../utils/AppError");

const createCategorySchema = z.object({
  name: z.string().trim().min(1, "Category name is required"),
  slug: z.string().trim().min(1, "Category slug is required"),
});

const updateCategorySchema = createCategorySchema.partial();

const validateWithSchema = (schema, requireNonEmpty = false) => {
  return (req, res, next) => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      return next(new AppError(result.error.issues[0].message, 400));
    }

    if (requireNonEmpty && Object.keys(result.data).length === 0) {
      return next(new AppError("At least one field is required", 400));
    }

    req.body = result.data;
    next();
  };
};

const validateCategory = validateWithSchema(createCategorySchema);
const validateUpdateCategory = validateWithSchema(updateCategorySchema, true);

module.exports = {
  validateCategory,
  validateUpdateCategory,
};