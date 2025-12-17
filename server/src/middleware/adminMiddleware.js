const jwt = require("jsonwebtoken");
const User = require("../models/user");
const client = require("../config/redis");

const adminMiddleware = async (req, res, next) => {
  try {
    const { token } = req.cookies;

    if (!token) {
      return res.status(401).json({ message: "Authentication required" });
    }

    // 1. Check Redis Blacklist
    const isBlocked = await client.exists(`token${token}`);
    if (isBlocked) {
      return res.status(401).json({ message: "Session expired" });
    }

    // 2. Verify JWT
    const payload = jwt.verify(token, process.env.JWT_KEY);
    
    // Quick check: If the token itself doesn't claim to be admin, stop early
    if (payload.role !== "admin") {
      return res.status(403).json({ message: "Access denied: Admins only" });
    }

    // 3. Database Check (The Source of Truth)
    const user = await User.findById(payload._id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Double check the DB role in case it changed since the token was issued
    if (user.role !== "admin") {
      return res.status(403).json({ message: "Access denied: Administrative privileges revoked" });
    }

    req.user = user;
    next();

  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({ message: "Token expired" });
    }
    res.status(401).json({ error: "Authentication failed" });
  }
};

module.exports = adminMiddleware;