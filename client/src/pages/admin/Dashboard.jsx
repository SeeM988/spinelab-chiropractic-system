import { CalendarCheck, Clock, ClipboardList, UsersRound } from "lucide-react";
import { useEffect, useState } from "react";
import Alert from "../../components/Alert.jsx";
import StatusBadge from "../../components/StatusBadge.jsx";
import { api } from "../../services/api.js";
import { formatDate } from "../../utils/format.js";

const cards = [
  { key: "customers", label: "Total Customers", icon: UsersRound },
  { key: "appointments", label: "Total Appointments", icon: ClipboardList },
  { key: "today", label: "Today's Appointments", icon: CalendarCheck },
  { key: "pending", label: "Pending Appointments", icon: Clock }
];

export default function Dashboard() {
  const [data, setData] = useState({ totals: {}, upcoming: [] });
  const [error, setError] = useState("");

  useEffect(() => {
    api("/admin/dashboard").then(setData).catch((err) => setError(err.message));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-ink">Admin Dashboard</h1>
        <p className="text-sm text-slate-500">Clinic overview and upcoming approved or pending work.</p>
      </div>
      <Alert type="error" message={error} />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(({ key, label, icon: Icon }) => (
          <div key={key} className="rounded-md border border-slate-200 bg-white p-5 shadow-soft">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-slate-500">{label}</span>
              <Icon className="text-pine-700" size={21} />
            </div>
            <div className="mt-4 text-3xl font-bold text-ink">{data.totals[key] || 0}</div>
          </div>
        ))}
      </div>
      <section className="rounded-md border border-slate-200 bg-white shadow-soft">
        <div className="border-b border-slate-100 p-5">
          <h2 className="font-bold text-ink">Upcoming Appointments</h2>
        </div>
        <div className="overflow-x-auto">
          <table>
            <thead>
              <tr>
                <th>Customer</th>
                <th>Service</th>
                <th>Date</th>
                <th>Time</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {data.upcoming.map((appointment) => (
                <tr key={appointment.id}>
                  <td>{appointment.customer_name}</td>
                  <td>{appointment.service_name}</td>
                  <td>{formatDate(appointment.appointment_date)}</td>
                  <td>{appointment.appointment_time}</td>
                  <td><StatusBadge status={appointment.status} /></td>
                </tr>
              ))}
              {!data.upcoming.length && (
                <tr><td colSpan="5" className="text-center text-slate-500">No upcoming appointments.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
