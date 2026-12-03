const { z } = require("zod");
const AppError = require("../utils/AppError");

const validateCategory = (req, res, next) => {
  const schema = z.object({
    name: z.string().min(1, "Category name is required"),
    slug: z.string().min(1, "Category slug is required"),
  });

  const result = schema.safeParse(req.body);

  if (!result.success) {
    return next(
      new AppError(result.error.issues[0].message, 400)
    );
  }

  next();
};

module.exports = validateCategory;