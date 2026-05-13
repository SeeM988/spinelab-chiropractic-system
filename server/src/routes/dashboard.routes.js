import { Router } from "express";
import { query } from "../config/db.js";
import { authenticate, requireRole } from "../middleware/auth.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const router = Router();

router.get(
  "/",
  authenticate,
  requireRole("admin"),
  asyncHandler(async (req, res) => {
    const [customers] = await query("SELECT COUNT(*) AS count FROM users WHERE role = 'customer'");
    const [appointments] = await query("SELECT COUNT(*) AS count FROM appointments");
    const [today] = await query("SELECT COUNT(*) AS count FROM appointments WHERE appointment_date = CURDATE()");
    const [pending] = await query("SELECT COUNT(*) AS count FROM appointments WHERE status = 'pending'");
    const upcoming = await query(
      `SELECT a.id, a.appointment_date, a.appointment_time, a.status,
        u.name AS customer_name, s.name AS service_name
       FROM appointments a
       JOIN users u ON u.id = a.customer_id
       JOIN services s ON s.id = a.service_id
       WHERE a.appointment_date >= CURDATE()
       ORDER BY a.appointment_date ASC, a.appointment_time ASC
       LIMIT 8`
    );

    res.json({
      totals: {
        customers: Number(customers.count),
        appointments: Number(appointments.count),
        today: Number(today.count),
        pending: Number(pending.count)
      },
      upcoming: upcoming.map((appointment) => ({
        ...appointment,
        appointment_time: String(appointment.appointment_time || "").slice(0, 5)
      }))
    });
  })
);

export default router;
