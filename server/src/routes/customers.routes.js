import { Router } from "express";
import { body, param } from "express-validator";
import { query } from "../config/db.js";
import { authenticate, requireRole } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { publicUser } from "../utils/jwt.js";

const router = Router();

router.use(authenticate, requireRole("admin"));

router.get(
  "/",
  asyncHandler(async (req, res) => {
    const customers = await query(
      `SELECT u.id, u.name, u.email, u.phone, u.role, u.created_at,
        COUNT(a.id) AS appointment_count,
        SUM(a.status = 'pending') AS pending_count
       FROM users u
       LEFT JOIN appointments a ON a.customer_id = u.id
       WHERE u.role = 'customer'
       GROUP BY u.id
       ORDER BY u.created_at DESC`
    );

    res.json({ customers });
  })
);

router.get(
  "/:id/appointments",
  [param("id").isInt().withMessage("Valid customer id is required.")],
  validate,
  asyncHandler(async (req, res) => {
    const appointments = await query(
      `SELECT a.*, s.name AS service_name, s.duration, s.price
       FROM appointments a
       JOIN services s ON s.id = a.service_id
       WHERE a.customer_id = ?
       ORDER BY a.appointment_date DESC, a.appointment_time DESC`,
      [req.params.id]
    );

    res.json({
      appointments: appointments.map((appointment) => ({
        ...appointment,
        appointment_time: String(appointment.appointment_time || "").slice(0, 5)
      }))
    });
  })
);

router.put(
  "/:id",
  [
    param("id").isInt().withMessage("Valid customer id is required."),
    body("name").trim().isLength({ min: 2 }).withMessage("Name must be at least 2 characters."),
    body("email").isEmail().withMessage("A valid email is required.").normalizeEmail(),
    body("phone").trim().isLength({ min: 6 }).withMessage("Phone number is required.")
  ],
  validate,
  asyncHandler(async (req, res) => {
    const { name, email, phone } = req.body;
    const existing = await query("SELECT id FROM users WHERE email = ? AND id <> ?", [email, req.params.id]);

    if (existing.length) {
      return res.status(409).json({ message: "Another account already uses this email." });
    }

    const result = await query(
      "UPDATE users SET name = ?, email = ?, phone = ? WHERE id = ? AND role = 'customer'",
      [name, email, phone, req.params.id]
    );

    if (!result.affectedRows) {
      return res.status(404).json({ message: "Customer not found." });
    }

    const users = await query("SELECT id, name, email, phone, role, created_at FROM users WHERE id = ?", [req.params.id]);
    res.json({ customer: publicUser(users[0]), message: "Customer updated." });
  })
);

router.delete(
  "/:id",
  [param("id").isInt().withMessage("Valid customer id is required.")],
  validate,
  asyncHandler(async (req, res) => {
    const result = await query("DELETE FROM users WHERE id = ? AND role = 'customer'", [req.params.id]);
    if (!result.affectedRows) {
      return res.status(404).json({ message: "Customer not found." });
    }

    res.json({ message: "Customer deleted." });
  })
);

export default router;
