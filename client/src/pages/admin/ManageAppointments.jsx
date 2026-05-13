import { useEffect, useState } from "react";
import Alert from "../../components/Alert.jsx";
import Button from "../../components/Button.jsx";
import StatusBadge from "../../components/StatusBadge.jsx";
import { api } from "../../services/api.js";
import { formatDate, statuses } from "../../utils/format.js";

export default function ManageAppointments() {
  const [appointments, setAppointments] = useState([]);
  const [filters, setFilters] = useState({ date: "", status: "", customer: "" });
  const [reschedule, setReschedule] = useState({ id: "", appointment_date: "", appointment_time: "" });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function load() {
    const params = new URLSearchParams(Object.entries(filters).filter(([, value]) => value));
    try {
      const data = await api(`/appointments?${params.toString()}`);
      setAppointments(data.appointments);
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function setStatus(id, status) {
    setMessage("");
    setError("");
    try {
      const data = await api(`/appointments/${id}/status`, { method: "PATCH", body: { status } });
      setMessage(data.message);
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function submitReschedule(event) {
    event.preventDefault();
    setMessage("");
    setError("");
    try {
      const data = await api(`/appointments/${reschedule.id}/reschedule`, {
        method: "PATCH",
        body: { appointment_date: reschedule.appointment_date, appointment_time: reschedule.appointment_time }
      });
      setMessage(data.message);
      setReschedule({ id: "", appointment_date: "", appointment_time: "" });
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-ink">Manage Appointments</h1>
        <p className="text-sm text-slate-500">Approve, reject, complete, cancel, and reschedule bookings.</p>
      </div>
      <Alert type="success" message={message} />
      <Alert type="error" message={error} />
      <div className="grid gap-3 rounded-md border border-slate-200 bg-white p-4 shadow-soft md:grid-cols-4">
        <input type="date" value={filters.date} onChange={(event) => setFilters({ ...filters, date: event.target.value })} />
        <select value={filters.status} onChange={(event) => setFilters({ ...filters, status: event.target.value })}>
          <option value="">All statuses</option>
          {statuses.map((status) => <option key={status} value={status}>{status}</option>)}
        </select>
        <input placeholder="Customer name, email, phone" value={filters.customer} onChange={(event) => setFilters({ ...filters, customer: event.target.value })} />
        <Button onClick={load}>Apply Filters</Button>
      </div>
      {reschedule.id && (
        <form onSubmit={submitReschedule} className="grid gap-3 rounded-md border border-pine-100 bg-pine-50 p-4 md:grid-cols-[1fr_1fr_auto_auto]">
          <input type="date" value={reschedule.appointment_date} onChange={(event) => setReschedule({ ...reschedule, appointment_date: event.target.value })} required />
          <input type="time" value={reschedule.appointment_time} onChange={(event) => setReschedule({ ...reschedule, appointment_time: event.target.value })} required />
          <Button>Save Time</Button>
          <Button type="button" variant="secondary" onClick={() => setReschedule({ id: "", appointment_date: "", appointment_time: "" })}>Close</Button>
        </form>
      )}
      <div className="overflow-x-auto rounded-md border border-slate-200 bg-white shadow-soft">
        <table>
          <thead>
            <tr>
              <th>Customer</th>
              <th>Service</th>
              <th>Date</th>
              <th>Time</th>
              <th>Status</th>
              <th>Notes</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {appointments.map((appointment) => (
              <tr key={appointment.id}>
                <td>
                  <div className="font-semibold text-ink">{appointment.customer_name}</div>
                  <div className="text-xs text-slate-500">{appointment.customer_phone}</div>
                </td>
                <td>{appointment.service_name}</td>
                <td>{formatDate(appointment.appointment_date)}</td>
                <td>{appointment.appointment_time}</td>
                <td><StatusBadge status={appointment.status} /></td>
                <td className="max-w-xs text-xs">{appointment.notes || "-"}</td>
                <td>
                  <div className="flex min-w-[18rem] flex-wrap gap-2">
                    <Button variant="secondary" onClick={() => setStatus(appointment.id, "approved")}>Approve</Button>
                    <Button variant="secondary" onClick={() => setStatus(appointment.id, "rejected")}>Reject</Button>
                    <Button variant="secondary" onClick={() => setStatus(appointment.id, "completed")}>Complete</Button>
                    <Button variant="subtle" onClick={() => setReschedule({ id: appointment.id, appointment_date: appointment.appointment_date.slice(0, 10), appointment_time: appointment.appointment_time })}>Reschedule</Button>
                  </div>
                </td>
              </tr>
            ))}
            {!appointments.length && (
              <tr><td colSpan="7" className="text-center text-slate-500">No appointments match the filters.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
