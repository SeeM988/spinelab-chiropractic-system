import { Router } from "express";
import bcrypt from "bcryptjs";
import { body } from "express-validator";
import { query } from "../config/db.js";
import { authenticate } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { publicUser, signAuthToken } from "../utils/jwt.js";

const router = Router();

const loginValidators = [
  body("email").isEmail().withMessage("A valid email is required.").normalizeEmail(),
  body("password").notEmpty().withMessage("Password is required.")
];

router.post(
  "/register",
  [
    body("name").trim().isLength({ min: 2 }).withMessage("Name must be at least 2 characters."),
    body("email").isEmail().withMessage("A valid email is required.").normalizeEmail(),
    body("phone").trim().isLength({ min: 6 }).withMessage("Phone number is required."),
    body("password").isLength({ min: 8 }).withMessage("Password must be at least 8 characters.")
  ],
  validate,
  asyncHandler(async (req, res) => {
    const { name, email, phone, password } = req.body;
    const existing = await query("SELECT id FROM users WHERE email = ?", [email]);

    if (existing.length) {
      return res.status(409).json({ message: "An account with this email already exists." });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const result = await query(
      "INSERT INTO users (name, email, phone, password_hash, role) VALUES (?, ?, ?, ?, 'customer')",
      [name, email, phone, passwordHash]
    );

    const users = await query("SELECT id, name, email, phone, role, created_at FROM users WHERE id = ?", [result.insertId]);
    const user = publicUser(users[0]);

    res.status(201).json({ user, token: signAuthToken(user), message: "Registration successful." });
  })
);

router.post(
  "/login",
  loginValidators,
  validate,
  asyncHandler(async (req, res) => {
    const { email, password } = req.body;
    const users = await query("SELECT * FROM users WHERE email = ?", [email]);

    if (!users.length || users[0].role !== "customer") {
      return res.status(401).json({ message: "Invalid customer email or password." });
    }

    const validPassword = await bcrypt.compare(password, users[0].password_hash);
    if (!validPassword) {
      return res.status(401).json({ message: "Invalid customer email or password." });
    }

    const user = publicUser(users[0]);
    res.json({ user, token: signAuthToken(user), message: "Login successful." });
  })
);

router.post(
  "/admin/login",
  loginValidators,
  validate,
  asyncHandler(async (req, res) => {
    const { email, password } = req.body;
    const users = await query("SELECT * FROM users WHERE email = ?", [email]);

    if (!users.length || users[0].role !== "admin") {
      return res.status(401).json({ message: "Invalid admin email or password." });
    }

    const validPassword = await bcrypt.compare(password, users[0].password_hash);
    if (!validPassword) {
      return res.status(401).json({ message: "Invalid admin email or password." });
    }

    const user = publicUser(users[0]);
    res.json({ user, token: signAuthToken(user), message: "Admin login successful." });
  })
);

router.get("/me", authenticate, (req, res) => {
  res.json({ user: req.user });
});

router.put(
  "/profile",
  authenticate,
  [
    body("name").trim().isLength({ min: 2 }).withMessage("Name must be at least 2 characters."),
    body("phone").trim().isLength({ min: 6 }).withMessage("Phone number is required."),
    body("email").isEmail().withMessage("A valid email is required.").normalizeEmail()
  ],
  validate,
  asyncHandler(async (req, res) => {
    const { name, email, phone } = req.body;
    const existing = await query("SELECT id FROM users WHERE email = ? AND id <> ?", [email, req.user.id]);

    if (existing.length) {
      return res.status(409).json({ message: "Another account already uses this email." });
    }

    await query("UPDATE users SET name = ?, email = ?, phone = ? WHERE id = ?", [name, email, phone, req.user.id]);
    const users = await query("SELECT id, name, email, phone, role, created_at FROM users WHERE id = ?", [req.user.id]);

    res.json({ user: publicUser(users[0]), message: "Profile updated successfully." });
  })
);

export default router;
