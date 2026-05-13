import { useEffect, useState } from "react";
import Alert from "../../components/Alert.jsx";
import Button from "../../components/Button.jsx";
import { api } from "../../services/api.js";
import { formatDate } from "../../utils/format.js";

const today = new Date().toISOString().slice(0, 10);
const emptySlot = { date: today, start_time: "09:00", end_time: "09:30", is_available: true };

export default function ManageAvailability() {
  const [slots, setSlots] = useState([]);
  const [filterDate, setFilterDate] = useState(today);
  const [form, setForm] = useState(emptySlot);
  const [editingId, setEditingId] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function load() {
    try {
      const path = filterDate ? `/availability?date=${filterDate}` : "/availability";
      const data = await api(path);
      setSlots(data.availability);
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function submit(event) {
    event.preventDefault();
    setError("");
    setMessage("");
    try {
      const data = await api(editingId ? `/availability/${editingId}` : "/availability", {
        method: editingId ? "PUT" : "POST",
        body: form
      });
      setMessage(data.message);
      setForm(emptySlot);
      setEditingId("");
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function remove(id) {
    if (!window.confirm("Delete this slot?")) return;
    try {
      const data = await api(`/availability/${id}`, { method: "DELETE" });
      setMessage(data.message);
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="grid gap-5 xl:grid-cols-[420px_1fr]">
      <form onSubmit={submit} className="rounded-md border border-slate-200 bg-white p-5 shadow-soft">
        <h1 className="text-2xl font-bold text-ink">Manage Availability</h1>
        <div className="mt-4 space-y-4">
          <Alert type="success" message={message} />
          <Alert type="error" message={error} />
          <div>
            <label htmlFor="slot-date">Date</label>
            <input id="slot-date" type="date" value={form.date} onChange={(event) => setForm({ ...form, date: event.target.value })} required />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="start">Start</label>
              <input id="start" type="time" value={form.start_time} onChange={(event) => setForm({ ...form, start_time: event.target.value })} required />
            </div>
            <div>
              <label htmlFor="end">End</label>
              <input id="end" type="time" value={form.end_time} onChange={(event) => setForm({ ...form, end_time: event.target.value })} required />
            </div>
          </div>
          <label className="flex items-center gap-2">
            <input className="h-4 w-4" type="checkbox" checked={form.is_available} onChange={(event) => setForm({ ...form, is_available: event.target.checked })} />
            Available for booking
          </label>
          <div className="flex gap-2">
            <Button>{editingId ? "Update Slot" : "Add Slot"}</Button>
            {editingId && <Button type="button" variant="secondary" onClick={() => { setEditingId(""); setForm(emptySlot); }}>Cancel</Button>}
          </div>
        </div>
      </form>
      <div className="space-y-4">
        <div className="flex gap-3 rounded-md border border-slate-200 bg-white p-4 shadow-soft">
          <input type="date" value={filterDate} onChange={(event) => setFilterDate(event.target.value)} />
          <Button onClick={load}>Filter</Button>
        </div>
        <div className="overflow-x-auto rounded-md border border-slate-200 bg-white shadow-soft">
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Start</th>
                <th>End</th>
                <th>Available</th>
                <th>Booked</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {slots.map((slot) => (
                <tr key={slot.id}>
                  <td>{formatDate(slot.date)}</td>
                  <td>{slot.start_time}</td>
                  <td>{slot.end_time}</td>
                  <td>{slot.is_available ? "Yes" : "No"}</td>
                  <td>{slot.is_booked ? "Yes" : "No"}</td>
                  <td>
                    <div className="flex gap-2">
                      <Button variant="secondary" onClick={() => { setEditingId(slot.id); setForm({ date: slot.date.slice(0, 10), start_time: slot.start_time, end_time: slot.end_time, is_available: slot.is_available }); }}>Edit</Button>
                      <Button variant="danger" onClick={() => remove(slot.id)}>Delete</Button>
                    </div>
                  </td>
                </tr>
              ))}
              {!slots.length && (
                <tr><td colSpan="6" className="text-center text-slate-500">No availability slots found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
