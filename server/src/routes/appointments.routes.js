import { Router } from "express";
import { body, param, query as queryParam } from "express-validator";
import { pool, query } from "../config/db.js";
import { authenticate, requireRole } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const router = Router();

const statuses = ["pending", "approved", "rejected", "completed", "cancelled"];
const activeStatuses = ["pending", "approved"];

function formatAppointment(row) {
  return {
    ...row,
    appointment_time: String(row.appointment_time || "").slice(0, 5),
    price: row.price === null || row.price === undefined ? row.price : Number(row.price)
  };
}

const appointmentValidators = [
  body("service_id").isInt().withMessage("Please choose a service."),
  body("appointment_date").isISO8601({ strict: true }).withMessage("Please choose a valid appointment date."),
  body("appointment_time").matches(/^([01]\d|2[0-3]):[0-5]\d$/).withMessage("Please choose a valid appointment time."),
  body("notes").optional({ values: "falsy" }).trim().isLength({ max: 2000 }).withMessage("Notes are too long.")
];

async function assertSlotAvailable(connection, date, time, excludeAppointmentId = null) {
  const [slots] = await connection.execute(
    "SELECT id FROM availability WHERE date = ? AND start_time = ? AND is_available = 1 FOR UPDATE",
    [date, time]
  );

  if (!slots.length) {
    const error = new Error("The selected time slot is not available.");
    error.status = 409;
    throw error;
  }

  const params = [date, time, ...activeStatuses];
  let excludeSql = "";
  if (excludeAppointmentId) {
    excludeSql = " AND id <> ?";
    params.push(excludeAppointmentId);
  }

  const [existing] = await connection.execute(
    `SELECT id FROM appointments
     WHERE appointment_date = ?
       AND appointment_time = ?
       AND status IN (?, ?)
       ${excludeSql}
     FOR UPDATE`,
    params
  );

  if (existing.length) {
    const error = new Error("This appointment time has already been booked.");
    error.status = 409;
    throw error;
  }
}

router.get(
  "/my",
  authenticate,
  requireRole("customer"),
  asyncHandler(async (req, res) => {
    const appointments = await query(
      `SELECT a.*, s.name AS service_name, s.duration, s.price
       FROM appointments a
       JOIN services s ON s.id = a.service_id
       WHERE a.customer_id = ?
       ORDER BY a.appointment_date DESC, a.appointment_time DESC`,
      [req.user.id]
    );

    res.json({ appointments: appointments.map(formatAppointment) });
  })
);

router.post(
  "/",
  authenticate,
  requireRole("customer"),
  appointmentValidators,
  validate,
  asyncHandler(async (req, res) => {
    const { service_id, appointment_date, appointment_time, notes = "" } = req.body;
    const connection = await pool.getConnection();

    try {
      await connection.beginTransaction();

      const [services] = await connection.execute("SELECT id FROM services WHERE id = ?", [service_id]);
      if (!services.length) {
        await connection.rollback();
        return res.status(404).json({ message: "Selected service was not found." });
      }

      await assertSlotAvailable(connection, appointment_date, appointment_time);

      const [result] = await connection.execute(
        `INSERT INTO appointments
          (customer_id, service_id, appointment_date, appointment_time, notes, status)
         VALUES (?, ?, ?, ?, ?, 'pending')`,
        [req.user.id, service_id, appointment_date, appointment_time, notes]
      );

      await connection.commit();

      const appointments = await query(
        `SELECT a.*, s.name AS service_name, s.duration, s.price
         FROM appointments a
         JOIN services s ON s.id = a.service_id
         WHERE a.id = ?`,
        [result.insertId]
      );

      res.status(201).json({ appointment: formatAppointment(appointments[0]), message: "Appointment submitted for approval." });
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  })
);

router.patch(
  "/:id/cancel",
  authenticate,
  requireRole("customer"),
  [param("id").isInt().withMessage("Valid appointment id is required.")],
  validate,
  asyncHandler(async (req, res) => {
    const result = await query(
      `UPDATE appointments SET status = 'cancelled'
       WHERE id = ? AND customer_id = ? AND status IN ('pending', 'approved')`,
      [req.params.id, req.user.id]
    );

    if (!result.affectedRows) {
      return res.status(404).json({ message: "Appointment cannot be cancelled." });
    }

    res.json({ message: "Appointment cancelled." });
  })
);

router.get(
  "/",
  authenticate,
  requireRole("admin"),
  [
    queryParam("date").optional().isISO8601({ strict: true }).withMessage("Date must be valid."),
    queryParam("status").optional().isIn(statuses).withMessage("Status is not valid."),
    queryParam("customer").optional().trim().isLength({ max: 120 }).withMessage("Customer filter is too long.")
  ],
  validate,
  asyncHandler(async (req, res) => {
    const where = [];
    const params = [];

    if (req.query.date) {
      where.push("a.appointment_date = ?");
      params.push(req.query.date);
    }
    if (req.query.status) {
      where.push("a.status = ?");
      params.push(req.query.status);
    }
    if (req.query.customer) {
      where.push("(u.name LIKE ? OR u.email LIKE ? OR u.phone LIKE ?)");
      const search = `%${req.query.customer}%`;
      params.push(search, search, search);
    }

    const appointments = await query(
      `SELECT a.*, u.name AS customer_name, u.email AS customer_email, u.phone AS customer_phone,
        s.name AS service_name, s.duration, s.price
       FROM appointments a
       JOIN users u ON u.id = a.customer_id
       JOIN services s ON s.id = a.service_id
       ${where.length ? `WHERE ${where.join(" AND ")}` : ""}
       ORDER BY a.appointment_date DESC, a.appointment_time DESC`,
      params
    );

    res.json({ appointments: appointments.map(formatAppointment) });
  })
);

router.patch(
  "/:id/status",
  authenticate,
  requireRole("admin"),
  [
    param("id").isInt().withMessage("Valid appointment id is required."),
    body("status").isIn(["approved", "rejected", "completed", "cancelled"]).withMessage("Status is not valid.")
  ],
  validate,
  asyncHandler(async (req, res) => {
    const { status } = req.body;
    const result = await query("UPDATE appointments SET status = ? WHERE id = ?", [status, req.params.id]);

    if (!result.affectedRows) {
      return res.status(404).json({ message: "Appointment not found." });
    }

    res.json({ message: `Appointment marked as ${status}.` });
  })
);

router.patch(
  "/:id/reschedule",
  authenticate,
  requireRole("admin"),
  [
    param("id").isInt().withMessage("Valid appointment id is required."),
    body("appointment_date").isISO8601({ strict: true }).withMessage("Please choose a valid appointment date."),
    body("appointment_time").matches(/^([01]\d|2[0-3]):[0-5]\d$/).withMessage("Please choose a valid appointment time.")
  ],
  validate,
  asyncHandler(async (req, res) => {
    const { appointment_date, appointment_time } = req.body;
    const connection = await pool.getConnection();

    try {
      await connection.beginTransaction();
      const [appointments] = await connection.execute("SELECT id, status FROM appointments WHERE id = ? FOR UPDATE", [req.params.id]);

      if (!appointments.length) {
        await connection.rollback();
        return res.status(404).json({ message: "Appointment not found." });
      }
      if (["completed", "cancelled", "rejected"].includes(appointments[0].status)) {
        await connection.rollback();
        return res.status(409).json({ message: "Only pending or approved appointments can be rescheduled." });
      }

      await assertSlotAvailable(connection, appointment_date, appointment_time, req.params.id);
      await connection.execute(
        "UPDATE appointments SET appointment_date = ?, appointment_time = ? WHERE id = ?",
        [appointment_date, appointment_time, req.params.id]
      );
      await connection.commit();

      res.json({ message: "Appointment rescheduled." });
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  })
);

export default router;
