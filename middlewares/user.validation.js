const { default: z } = require("zod");

const updatedProfileRequest = z.object({
  name: z.string().trim().min(2).optional(),
  phone: z
    .string()
    .regex(/^01[3-9]\d{8}$/)
    .optional(),
  profileImage: z.string().url().optional().or(z.literal("")),
});
const validateupdatedProfile = async (req, res, next) => {
  const result = updatedProfileRequest.safeParse(req.body);
  if (!result.success) {
    return res.status(400).send({
      success: false,
      message: "Validation failed",
      errors: result.error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      })),
    });
  }
  req.body = result.data
  next()
};
module.exports={validateupdatedProfile}