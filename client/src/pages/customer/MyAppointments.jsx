import { RefreshCw } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import Alert from "../../components/Alert.jsx";
import Button from "../../components/Button.jsx";
import StatusBadge from "../../components/StatusBadge.jsx";
import { api } from "../../services/api.js";
import { formatDate, formatMoney } from "../../utils/format.js";

export default function MyAppointments() {
  const [appointments, setAppointments] = useState([]);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const today = new Date().toISOString().slice(0, 10);

  async function load() {
    try {
      const data = await api("/appointments/my");
      setAppointments(data.appointments);
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    load();
  }, []);

  const upcoming = useMemo(
    () => appointments.filter((item) => item.appointment_date >= today && !["completed", "cancelled", "rejected"].includes(item.status)),
    [appointments, today]
  );
  const history = useMemo(
    () => appointments.filter((item) => item.appointment_date < today || ["completed", "cancelled", "rejected"].includes(item.status)),
    [appointments, today]
  );

  async function cancelAppointment(id) {
    setError("");
    setMessage("");
    try {
      const data = await api(`/appointments/${id}/cancel`, { method: "PATCH" });
      setMessage(data.message);
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  function AppointmentTable({ rows }) {
    if (!rows.length) {
      return <div className="rounded-md border border-dashed border-slate-300 bg-white p-6 text-sm text-slate-500">No appointments found.</div>;
    }

    return (
      <div className="overflow-x-auto rounded-md border border-slate-200 bg-white">
        <table>
          <thead>
            <tr>
              <th>Service</th>
              <th>Date</th>
              <th>Time</th>
              <th>Status</th>
              <th>Price</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((appointment) => (
              <tr key={appointment.id}>
                <td>
                  <div className="font-semibold text-ink">{appointment.service_name}</div>
                  {appointment.notes && <div className="mt-1 max-w-xs text-xs text-slate-500">{appointment.notes}</div>}
                </td>
                <td>{formatDate(appointment.appointment_date)}</td>
                <td>{appointment.appointment_time}</td>
                <td><StatusBadge status={appointment.status} /></td>
                <td>{formatMoney(appointment.price)}</td>
                <td>
                  {["pending", "approved"].includes(appointment.status) ? (
                    <Button variant="secondary" onClick={() => cancelAppointment(appointment.id)}>Cancel</Button>
                  ) : (
                    <span className="text-xs text-slate-400">Closed</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-ink">My Appointments</h1>
          <p className="text-sm text-slate-500">Upcoming visits and appointment history.</p>
        </div>
        <Button variant="secondary" onClick={load}><RefreshCw size={16} /> Refresh</Button>
      </div>
      <Alert type="success" message={message} />
      <Alert type="error" message={error} />
      <section>
        <h2 className="mb-3 font-bold text-ink">Upcoming</h2>
        <AppointmentTable rows={upcoming} />
      </section>
      <section>
        <h2 className="mb-3 font-bold text-ink">History</h2>
        <AppointmentTable rows={history} />
      </section>
    </div>
  );
}
