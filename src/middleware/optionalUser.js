import jwt from "jsonwebtoken";
import User from "../models/User.js";

const optionalUser = async (req, res, next) => {
  try {
    const token = req.cookies.token;

    // Guest User
    if (!token) {
      req.user = null;
      return next();
    }

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      const user = await User.findById(decoded.id);

      if (user && user.isActive) {
        req.user = user;
      } else {
        req.user = null;
      }
    } catch (error) {
      // Invalid / Expired token
      req.user = null;
    }

    next();
  } catch (error) {
    console.error("Optional User Middleware Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error.",
    });
  }
};

export default optionalUser;