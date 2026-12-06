
const { ObjectId } = require("mongodb");
const AppError = require("../utils/AppError");

const verifyToken = async (req, res, next) => {
  try {
    const cookie = req.headers.cookie;
    const authHeader = req.headers.authorization;
    const bearerToken =
      authHeader && authHeader.startsWith("Bearer ")
        ? authHeader.slice(7).trim()
        : null;
    const sessionToken =
      req.headers["x-session-token"] || bearerToken || null;

    if (!cookie && !sessionToken && !authHeader) {
      throw new AppError("Access denied. No session provided.", 401);
    }

    let user = null;
    let session = null;
    let authServiceError = false;

    const frontendUrl = (
      process.env.FRONTEND_URL || "http://localhost:3000"
    ).replace(/\/+$/, "");

    const forwardHeaders = {};
    if (cookie) forwardHeaders.cookie = cookie;
    if (authHeader) forwardHeaders.authorization = authHeader;

    if (Object.keys(forwardHeaders).length > 0) {
      try {
        const response = await fetch(`${frontendUrl}/api/auth/get-session`, {
          method: "GET",
          headers: forwardHeaders,
        });

        if (response.ok) {
          const sessionData = await response.json();
          if (sessionData?.user && sessionData?.session) {
            user = sessionData.user;
            session = sessionData.session;
          }
        } else {
          authServiceError = true;
        }
      } catch {
        authServiceError = true;
      }
    }

    // Fallback for clients sending a raw Better Auth session token via Bearer/x-session-token
    if (!user && sessionToken && req.app?.locals?.db) {
      const db = req.app.locals.db;
      const dbSession = await db.collection("session").findOne({
        token: sessionToken,
      });

      if (
        dbSession &&
        (!dbSession.expiresAt || new Date(dbSession.expiresAt) > new Date())
      ) {
        const userIdFilters = [{ _id: dbSession.userId }];
        if (ObjectId.isValid(String(dbSession.userId))) {
          userIdFilters.push({ _id: new ObjectId(String(dbSession.userId)) });
        }

        const dbUser = await db
          .collection("user")
          .findOne({ $or: userIdFilters }, { projection: { password: 0 } });

        if (dbUser) {
          user = { ...dbUser, id: String(dbUser._id) };
          session = dbSession;
          authServiceError = false;
        }
      }
    }

    if (!user || !session) {
      if (authServiceError && !sessionToken) {
        throw new AppError("Unable to verify session.", 401);
      }
      throw new AppError("Invalid or expired session.", 401);
    }

    // Populate role from DB if the auth session response omitted custom user fields
    if (!user.role && req.app?.locals?.db && ObjectId.isValid(String(user.id))) {
      const dbUser = await req.app.locals.db
        .collection("user")
        .findOne(
          { _id: new ObjectId(String(user.id)) },
          { projection: { role: 1 } }
        );
      if (dbUser?.role) {
        user.role = dbUser.role;
      }
    }

    if (typeof user.role === "string") {
      user.role = user.role.trim().toLowerCase();
    }

    req.user = user;
    req.session = session;

    next();
  } catch (error) {
    if (error instanceof AppError) {
      return next(error);
    }

    next(new AppError("Authentication failed.", 401));
  }
};

module.exports = verifyToken;
