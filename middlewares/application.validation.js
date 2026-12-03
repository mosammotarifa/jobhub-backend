const { z } = require("zod");
const createApplicationRequest = z.object({
  jobId: z.string().min(1, "jobId is required"),
  resume: z.string().trim().url("Invalied resume URL"),
  coverLetter: z
    .string()
    .trim()
    .min(10, "cover letter must be at least 10 characters"),
});
const validateCreateApplication = (req, res, next) => {
  const result = createApplicationRequest.safeParse(req.body);
  if (!result.success) {
    return res.status(400).send({
      success: false,
      message: result.error.issues[0].message,
    });
  }
  req.body = result.data;
  next();
};
const updateApplicationStatusRequest = z.object({
  status: z.enum([
    "pending",
    "reviewing",
    "shortlisted",
    "rejected",
    "accepted",
  ]),
});
const validateUpdatedApplicationStatus = (req, res, next) => {
  const result = updateApplicationStatusRequest.safeParse(req.body);
  if (!result.success) {
    return res.status(400).send({
      success: false,
      message: result.error.issues[0].message,
    });
  }
  req.body = result.data;
  next()
};
module.exports = {
  validateCreateApplication,
  validateUpdatedApplicationStatus,
};
