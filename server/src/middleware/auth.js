import jwt from "jsonwebtoken";
import { query } from "../config/db.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { publicUser } from "../utils/jwt.js";

export const authenticate = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;

  if (!token) {
    return res.status(401).json({ message: "Authentication token is required." });
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const users = await query(
      "SELECT id, name, email, phone, role, created_at FROM users WHERE id = ?",
      [payload.id]
    );

    if (!users.length) {
      return res.status(401).json({ message: "User account no longer exists." });
    }

    req.user = publicUser(users[0]);
    next();
  } catch {
    return res.status(401).json({ message: "Invalid or expired authentication token." });
  }
});

export function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ message: "You do not have permission to access this resource." });
    }
    next();
  };
}
