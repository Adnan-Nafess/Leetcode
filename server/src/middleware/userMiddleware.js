const jwt = require("jsonwebtoken");
const User = require("../models/user");
const client = require("../config/redis");

const userMiddleware = async (req, res, next) => {
  try {
    const { token } = req.cookies;

    if (!token) {
      return res.status(401).json({ message: "Authentication required" });
    }

    // 1. Check Redis Blacklist FIRST (Saves DB call)
    const isBlocked = await client.exists(`token${token}`);
    if (isBlocked) {
      return res.status(401).json({ message: "Session expired, please login again" });
    }

    // 2. Verify JWT
    const payload = jwt.verify(token, process.env.JWT_KEY);
    const { _id } = payload;

    if (!_id) {
      return res.status(401).json({ message: "Invalid Token" });
    }

    // 3. Find User
    const user = await User.findById(_id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // 4. Attach user to request object for use in next routes
    req.user = user;
    
    next();

  } catch (err) {
    console.error("Auth Middleware Error:", err.message);
    
    // Handle specific JWT errors
    if (err.name === 'TokenExpiredError') {
        return res.status(401).json({ message: "Token expired" });
    }

    res.status(401).json({ error: "Authentication failed" });
  }
};

module.exports = userMiddleware;