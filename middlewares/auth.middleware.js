
const AppError = require("../utils/AppError");

const verifyToken = async (req, res, next) => {
  try {
    const cookie = req.headers.cookie;

    if (!cookie) {
      throw new AppError("Access denied. No session provided.", 401);
    }

    const response = await fetch(
      `${process.env.FRONTEND_URL}/api/auth/get-session`,
      {
        method: "GET",
        headers: {
          cookie,
        },
      }
    );

    if (!response.ok) {
      throw new AppError("Unable to verify session.", 401);
    }

    const sessionData = await response.json();

    if (!sessionData?.user || !sessionData?.session) {
      throw new AppError("Invalid or expired session.", 401);
    }

    req.user = sessionData.user;
    req.session = sessionData.session;

    next();
  } catch (error) {
    if (error instanceof AppError) {
      return next(error);
    }

    next(new AppError("Authentication failed.", 401));
  }
};

module.exports = verifyToken;
