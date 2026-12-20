
const { z } = require("zod");

const createCompanyRequest = z.object({
  name: z.string().trim().min(2, "Company name must be at least 2 characters"),
  description: z.string().trim().min(10, "Description must be at least 10 characters"),
  industry: z.string().trim().min(2, "Industry is required"),
  website: z.string().url("Please provide a valid website URL"),
  location: z.string().trim().min(2, "Location is required"),
  logo: z.string().url("Please provide a valid logo URL"),
  coverImage: z
    .union([
      z.string().trim().url("Please provide a valid cover image URL"),
      z.literal(""),
      z.null(),
    ])
    .optional(),
});

const updateCompanyRequest = createCompanyRequest.partial();

const validateCreateCompany = (req, res, next) => {
  const result = createCompanyRequest.safeParse(req.body);

  if (!result.success) {
    return res.status(400).send({
      success: false,
      message: result.error.issues[0].message,
    });
  }

  req.body = result.data;
  next();
};

const validateUpdateCompany = (req, res, next) => {
  const result = updateCompanyRequest.safeParse(req.body);

  if (!result.success) {
    return res.status(400).send({
      success: false,
      message: result.error.issues[0].message,
    });
  }

  if (Object.keys(result.data).length === 0) {
    return res.status(400).send({
      success: false,
      message: "At least one field is required to update",
    });
  }

  req.body = result.data;
  next();
};

module.exports = {
  validateCreateCompany,
  validateUpdateCompany,
};
