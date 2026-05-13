import { CalendarCheck } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import Alert from "../../components/Alert.jsx";
import Button from "../../components/Button.jsx";
import { api } from "../../services/api.js";
import { formatMoney } from "../../utils/format.js";

export default function BookAppointment() {
  const today = new Date().toISOString().slice(0, 10);
  const [services, setServices] = useState([]);
  const [availability, setAvailability] = useState([]);
  const [form, setForm] = useState({ service_id: "", appointment_date: today, appointment_time: "", notes: "" });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api("/services").then((data) => setServices(data.services)).catch((err) => setError(err.message));
  }, []);

  useEffect(() => {
    if (!form.appointment_date) return;
    api(`/availability?date=${form.appointment_date}`)
      .then((data) => setAvailability(data.availability))
      .catch((err) => setError(err.message));
  }, [form.appointment_date]);

  const availableSlots = useMemo(() => availability.filter((slot) => slot.is_available && !slot.is_booked), [availability]);

  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value, ...(field === "appointment_date" ? { appointment_time: "" } : {}) }));
  }

  async function submit(event) {
    event.preventDefault();
    setError("");
    setMessage("");

    if (!form.service_id || !form.appointment_date || !form.appointment_time) {
      setError("Please choose a service, date, and available time.");
      return;
    }

    try {
      setLoading(true);
      const data = await api("/appointments", { method: "POST", body: form });
      setMessage(data.message);
      setForm((current) => ({ ...current, appointment_time: "", notes: "" }));
      const refreshed = await api(`/availability?date=${form.appointment_date}`);
      setAvailability(refreshed.availability);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
      <form onSubmit={submit} className="rounded-md border border-slate-200 bg-white p-5 shadow-soft">
        <div className="mb-5 flex items-center gap-3">
          <CalendarCheck className="text-pine-700" />
          <div>
            <h1 className="text-2xl font-bold text-ink">Book Appointment</h1>
            <p className="text-sm text-slate-500">Appointments are submitted as pending until approved.</p>
          </div>
        </div>
        <div className="space-y-4">
          <Alert type="success" message={message} />
          <Alert type="error" message={error} />
          <div>
            <label htmlFor="service">Service</label>
            <select id="service" value={form.service_id} onChange={(event) => update("service_id", event.target.value)}>
              <option value="">Select a service</option>
              {services.map((service) => (
                <option key={service.id} value={service.id}>
                  {service.name} - {service.duration} min - {formatMoney(service.price)}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="date">Date</label>
            <input id="date" type="date" min={today} value={form.appointment_date} onChange={(event) => update("appointment_date", event.target.value)} />
          </div>
          <div>
            <label htmlFor="time">Available Time Slot</label>
            <select id="time" value={form.appointment_time} onChange={(event) => update("appointment_time", event.target.value)}>
              <option value="">Select a time</option>
              {availableSlots.map((slot) => (
                <option key={slot.id} value={slot.start_time}>{slot.start_time} - {slot.end_time}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="notes">Notes / Symptoms</label>
            <textarea id="notes" rows="5" value={form.notes} onChange={(event) => update("notes", event.target.value)} />
          </div>
          <Button disabled={loading}>{loading ? "Submitting..." : "Submit Appointment"}</Button>
        </div>
      </form>
      <aside className="rounded-md border border-slate-200 bg-white p-5 shadow-soft">
        <h2 className="font-bold text-ink">Selected Service</h2>
        {services.filter((service) => String(service.id) === String(form.service_id)).map((service) => (
          <div key={service.id} className="mt-4 text-sm text-slate-600">
            <div className="text-lg font-semibold text-ink">{service.name}</div>
            <div className="mt-2">{service.description}</div>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <span>Duration</span><strong>{service.duration} min</strong>
              <span>Price</span><strong>{formatMoney(service.price)}</strong>
            </div>
          </div>
        ))}
      </aside>
    </div>
  );
}
