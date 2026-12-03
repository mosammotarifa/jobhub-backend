const AppError = require("../utils/AppError");
const jwt = require("jsonwebtoken");
const verifyToken =  (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      throw new AppError("Access denied.No token Provided", 401);
    }
    const token = authHeader.split(" ")[1];
    //verifiy token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    //attact user information
    req.user = decoded;
    next()
  } catch (error) {
    if (error instanceof AppError) {
      return next(error);
    }
    next(new AppError("invalid or expired token", 401));
  }
};
module.exports = verifyToken;
