import { Router } from "express";
import { body, param } from "express-validator";
import { query } from "../config/db.js";
import { authenticate, requireRole } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const router = Router();

const serviceValidators = [
  body("name").trim().isLength({ min: 2 }).withMessage("Service name is required."),
  body("duration").isInt({ min: 10, max: 480 }).withMessage("Duration must be between 10 and 480 minutes."),
  body("price").isFloat({ min: 0 }).withMessage("Price must be zero or more."),
  body("description").optional({ values: "falsy" }).trim().isLength({ max: 1000 }).withMessage("Description is too long.")
];

router.get(
  "/",
  asyncHandler(async (req, res) => {
    const services = await query("SELECT id, name, description, duration, price FROM services ORDER BY name ASC");
    res.json({ services });
  })
);

router.post(
  "/",
  authenticate,
  requireRole("admin"),
  serviceValidators,
  validate,
  asyncHandler(async (req, res) => {
    const { name, description = "", duration, price } = req.body;
    const result = await query(
      "INSERT INTO services (name, description, duration, price) VALUES (?, ?, ?, ?)",
      [name, description, duration, price]
    );
    const services = await query("SELECT id, name, description, duration, price FROM services WHERE id = ?", [result.insertId]);
    res.status(201).json({ service: services[0], message: "Service added." });
  })
);

router.put(
  "/:id",
  authenticate,
  requireRole("admin"),
  [param("id").isInt().withMessage("Valid service id is required."), ...serviceValidators],
  validate,
  asyncHandler(async (req, res) => {
    const { name, description = "", duration, price } = req.body;
    const result = await query(
      "UPDATE services SET name = ?, description = ?, duration = ?, price = ? WHERE id = ?",
      [name, description, duration, price, req.params.id]
    );

    if (!result.affectedRows) {
      return res.status(404).json({ message: "Service not found." });
    }

    const services = await query("SELECT id, name, description, duration, price FROM services WHERE id = ?", [req.params.id]);
    res.json({ service: services[0], message: "Service updated." });
  })
);

router.delete(
  "/:id",
  authenticate,
  requireRole("admin"),
  [param("id").isInt().withMessage("Valid service id is required.")],
  validate,
  asyncHandler(async (req, res) => {
    const appointments = await query("SELECT id FROM appointments WHERE service_id = ? LIMIT 1", [req.params.id]);
    if (appointments.length) {
      return res.status(409).json({ message: "This service has appointments and cannot be deleted." });
    }

    const result = await query("DELETE FROM services WHERE id = ?", [req.params.id]);
    if (!result.affectedRows) {
      return res.status(404).json({ message: "Service not found." });
    }

    res.json({ message: "Service deleted." });
  })
);

export default router;
