import { Router } from "express";
import { body, param, query as queryParam } from "express-validator";
import { query } from "../config/db.js";
import { authenticate, requireRole } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const router = Router();

const slotValidators = [
  body("date").isISO8601({ strict: true }).withMessage("A valid date is required."),
  body("start_time").matches(/^([01]\d|2[0-3]):[0-5]\d$/).withMessage("Start time must be HH:mm."),
  body("end_time").matches(/^([01]\d|2[0-3]):[0-5]\d$/).withMessage("End time must be HH:mm."),
  body("is_available").optional().isBoolean().withMessage("Availability must be true or false.")
];

function asTime(value) {
  return String(value || "").slice(0, 5);
}

router.get(
  "/",
  authenticate,
  [
    queryParam("date").optional().isISO8601({ strict: true }).withMessage("Date must be valid."),
    queryParam("from").optional().isISO8601({ strict: true }).withMessage("From date must be valid."),
    queryParam("to").optional().isISO8601({ strict: true }).withMessage("To date must be valid.")
  ],
  validate,
  asyncHandler(async (req, res) => {
    const params = [];
    const where = [];

    if (req.query.date) {
      where.push("av.date = ?");
      params.push(req.query.date);
    } else {
      if (req.query.from) {
        where.push("av.date >= ?");
        params.push(req.query.from);
      }
      if (req.query.to) {
        where.push("av.date <= ?");
        params.push(req.query.to);
      }
    }

    if (req.user.role === "customer") {
      where.push("av.is_available = 1");
      where.push("av.date >= CURDATE()");
    }

    const slots = await query(
      `SELECT av.id, av.date, av.start_time, av.end_time, av.is_available,
        EXISTS (
          SELECT 1 FROM appointments a
          WHERE a.appointment_date = av.date
            AND a.appointment_time = av.start_time
            AND a.status IN ('pending', 'approved')
        ) AS is_booked
       FROM availability av
       ${where.length ? `WHERE ${where.join(" AND ")}` : ""}
       ORDER BY av.date ASC, av.start_time ASC`,
      params
    );

    res.json({
      availability: slots.map((slot) => ({
        ...slot,
        start_time: asTime(slot.start_time),
        end_time: asTime(slot.end_time),
        is_available: Boolean(slot.is_available),
        is_booked: Boolean(slot.is_booked)
      }))
    });
  })
);

router.post(
  "/",
  authenticate,
  requireRole("admin"),
  slotValidators,
  validate,
  asyncHandler(async (req, res) => {
    const { date, start_time, end_time, is_available = true } = req.body;
    if (start_time >= end_time) {
      return res.status(422).json({ message: "End time must be after start time." });
    }

    const result = await query(
      "INSERT INTO availability (date, start_time, end_time, is_available) VALUES (?, ?, ?, ?)",
      [date, start_time, end_time, is_available ? 1 : 0]
    );
    const slots = await query("SELECT * FROM availability WHERE id = ?", [result.insertId]);

    res.status(201).json({ availability: slots[0], message: "Availability slot added." });
  })
);

router.put(
  "/:id",
  authenticate,
  requireRole("admin"),
  [param("id").isInt().withMessage("Valid availability id is required."), ...slotValidators],
  validate,
  asyncHandler(async (req, res) => {
    const { date, start_time, end_time, is_available = true } = req.body;
    if (start_time >= end_time) {
      return res.status(422).json({ message: "End time must be after start time." });
    }

    const result = await query(
      "UPDATE availability SET date = ?, start_time = ?, end_time = ?, is_available = ? WHERE id = ?",
      [date, start_time, end_time, is_available ? 1 : 0, req.params.id]
    );

    if (!result.affectedRows) {
      return res.status(404).json({ message: "Availability slot not found." });
    }

    const slots = await query("SELECT * FROM availability WHERE id = ?", [req.params.id]);
    res.json({ availability: slots[0], message: "Availability slot updated." });
  })
);

router.delete(
  "/:id",
  authenticate,
  requireRole("admin"),
  [param("id").isInt().withMessage("Valid availability id is required.")],
  validate,
  asyncHandler(async (req, res) => {
    const result = await query("DELETE FROM availability WHERE id = ?", [req.params.id]);
    if (!result.affectedRows) {
      return res.status(404).json({ message: "Availability slot not found." });
    }
    res.json({ message: "Availability slot deleted." });
  })
);

export default router;
