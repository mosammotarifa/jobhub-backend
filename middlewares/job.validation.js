const { z } = require("zod");

const creatdJobRequest = z.object({
  title: z.string().trim().min(3, "job title nust be at least 3 charecters"),
  description: z.string().trim().min(10, "Description is too short"),
  categoryId: z.string().trim().min(1, "category Id is required"),
  location: z.string().trim().min(2, "location is required"),
  jobType: z.enum([
    "full-time",
    "part-time",
    "remote",
    "internship",
    "contract",
  ]),
  salary: z.object({ min: z.number().min(0), max: z.number().min(0) }),
  requirements: z.array(z.string().trim().min(1)),
  responsibilities: z.array(z.string().trim().min(1)),
  deadline: z.string().datetime(),
});
const validateCreateJob = (req, res, next) => {
  const result = creatdJobRequest.safeParse(req.body);
  if (!result.success) {
    return res.status(400).send({
      success: false,
      message: "Validation failed ",
      errors: result.error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      })),
    });
  }
  req.body = result.data;
  next();
};
const updateJobRequest = z.object({
  title: z.string().trim().min(3).optional(),
  description: z.string().trim().min(10).optional(),
  categoryId: z.string().trim().min(1).optional(),
  location: z.string().trim().min(2).optional(),
  jobType: z.enum([
    "full-time",
    "part-time",
    "remote",
    "internship",
    "contract",
  ]).optional(),
  salary: z
    .object({ min: z.number().min(0), max: z.number().min(0) })
    .optional(),
  requirements: z.array(z.string().trim().min(1)).optional(),
  responsibilities: z.array(z.string().trim().min(1)).optional(),
  deadline: z.string().datetime().optional(),
  status: z.enum(["active", "closed", "inactive", "paused", "draft"]).optional(),
});
const validateUpdateJob = (req, res, next) => {
  const result = updateJobRequest.safeParse(req.body);
  if (!result.success) {
    return res.status(400).send({
      success: false,
      message: "Validation Failed",
      errors: result.error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      })),
    });
  }
  if (Object.keys(result.data).length === 0) {
    return res.status(400).send({
      success: false,
      message: "Please provide at least one field to update",
    });
  }
  req.body = result.data;
  next();
};
module.exports = { validateCreateJob ,validateUpdateJob};
