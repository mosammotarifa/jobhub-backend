const { z } = require("zod");
const AppError = require("../utils/AppError");

const createCategorySchema = z.object({
  name: z
    .string({ error: "Category name is required" })
    .trim()
    .min(1, "Category name is required"),
  slug: z
    .string({ error: "Category slug must be a string" })
    .trim()
    .optional(),
});

const updateCategorySchema = z.object({
  name: z
    .string({ error: "Category name must be a string" })
    .trim()
    .min(1, "Category name is required")
    .optional(),
  slug: z
    .string({ error: "Category slug must be a string" })
    .trim()
    .min(1, "Category slug is required")
    .optional(),
});

const validateWithSchema = (schema, requireNonEmpty = false) => {
  return (req, res, next) => {
    const result = schema.safeParse(req.body || {});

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