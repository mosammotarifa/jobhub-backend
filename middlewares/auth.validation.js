
const { z  } = require("zod");

const registerRequest = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters"),

  email: z.string().trim().toLowerCase().email("Invalid email address"),

  phone: z
    .string()
    .regex(/^01[3-9]\d{8}$/, "Invalid phone number"),

  password: z
    .string()
    .min(6, "Password must be at least 6 characters")
    .regex(/[A-Z]/, "Must contain an uppercase letter")
    .regex(/[a-z]/, "Must contain a lowercase letter")
    .regex(/[0-9]/, "Must contain a number"),

  profileImage: z.string().url().optional().or(z.literal("")),
});

const validateRegister = (req, res, next) => {
  const result = registerRequest.safeParse(req.body);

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

  req.body = result.data;
  next();
};
const loginRequest =z.object({
  email:z.string().trim().toLowerCase().email('Invalied email address'),
  password:z.string().min(1,"password is requried")
})
const validateLogin= (req,res,next)=>{
  const result = loginRequest.safeParse(req.body)
  if(!result.success){
    return res.status(400).send({
      success:false,
      message:'Validation Failed',
      errors:result.error.issues.map((issue)=>({
        field:issue.path.join(" "),
        message:issue.message
      }))
    })
  }
  req.body= result.data
  next()
}
module.exports = { validateRegister ,validateLogin};
