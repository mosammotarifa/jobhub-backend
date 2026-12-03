require("dotenv").config();
const express = require("express");
const cors = require("cors");
const authRoutes = require("./routes/auth.routes");
const errorHandle = require("./middlewares/error.middleware");
const categoryRoutes = require("./routes/category.routes");
const applicationRoutes = require("./routes/application.routes");
const savedJobRoutes = require("./routes/savedJob.routes");
const companyRoutes = require("./routes/company.routes");
const jobRouters = require("./routes/job.routes");
const userRouters = require("./routes/user.routes");
const adminRoutes = require("./routes/admin.routes");
const dashboardRoutes = require("./routes/dashboard.routes");
// const AppError = require("./utils/AppError");
const { connectDB } = require("./config/db");
const app = express();
const port = process.env.PORT || 5000;

//middleware
app.use(cors());
app.use(express.json());

//routes
app.use("/auth", authRoutes);
app.use("/users", userRouters);
app.use("/categories", categoryRoutes);
app.use("/job", jobRouters);
app.use("/application", applicationRoutes);
app.use("/saved-jobs", savedJobRoutes);
app.use("/companies", companyRoutes);
app.use("/admin/users", adminRoutes);
app.use("/admin", adminRoutes);
app.use("/dashboard", dashboardRoutes);

//text routes
app.get("/", (req, res) => {
  res.status(200).send({
    success: true,
    message: "jobhub server is running",
  });
});
//text-error-route
// app.get('/test-error',(req,res)=>{
// next(new AppError("this is a test error",400))
// })
app.use(errorHandle);
//startover
const startover = async () => {
  try {
    const db = await connectDB();
    app.locals.db = db;

    //server
    app.listen(port, () => {
      console.log(`the running server port is ${port}`);
    });
  } catch (error) {
    console.log("Server startup failed", error);
    process.exit(1);
  }
};

startover();
