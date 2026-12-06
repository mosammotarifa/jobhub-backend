
const AppError = require("../utils/AppError");

const verifyRole = (...allowedRoles) => {
  return (req, res, next) => {
    try {
      if (!req.user) {
        throw new AppError("Authentication required", 401);
      }

      const userRole =
        typeof req.user.role === "string"
          ? req.user.role.trim().toLowerCase()
          : "";

      if (!allowedRoles.includes(userRole)) {
        throw new AppError("Access denied. Insufficient permissions", 403);
      }

      next();
    } catch (error) {
      next(error);
    }
  };
};

module.exports = verifyRole;
