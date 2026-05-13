import { useEffect, useState } from "react";
import Alert from "../../components/Alert.jsx";
import Button from "../../components/Button.jsx";
import StatusBadge from "../../components/StatusBadge.jsx";
import { api } from "../../services/api.js";
import { formatDate } from "../../utils/format.js";

export default function ManageCustomers() {
  const [customers, setCustomers] = useState([]);
  const [editing, setEditing] = useState(null);
  const [history, setHistory] = useState({ customer: null, rows: [] });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function load() {
    try {
      const data = await api("/customers");
      setCustomers(data.customers);
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function saveCustomer(event) {
    event.preventDefault();
    setError("");
    setMessage("");
    try {
      const data = await api(`/customers/${editing.id}`, { method: "PUT", body: editing });
      setMessage(data.message);
      setEditing(null);
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function deleteCustomer(id) {
    if (!window.confirm("Delete this customer and their appointments?")) return;
    try {
      const data = await api(`/customers/${id}`, { method: "DELETE" });
      setMessage(data.message);
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function showHistory(customer) {
    try {
      const data = await api(`/customers/${customer.id}/appointments`);
      setHistory({ customer, rows: data.appointments });
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-ink">Manage Customers</h1>
        <p className="text-sm text-slate-500">Customer details and appointment history.</p>
      </div>
      <Alert type="success" message={message} />
      <Alert type="error" message={error} />
      {editing && (
        <form onSubmit={saveCustomer} className="grid gap-3 rounded-md border border-slate-200 bg-white p-4 shadow-soft md:grid-cols-[1fr_1fr_1fr_auto]">
          <input value={editing.name} onChange={(event) => setEditing({ ...editing, name: event.target.value })} required />
          <input type="email" value={editing.email} onChange={(event) => setEditing({ ...editing, email: event.target.value })} required />
          <input value={editing.phone} onChange={(event) => setEditing({ ...editing, phone: event.target.value })} required />
          <Button>Save</Button>
        </form>
      )}
      <div className="overflow-x-auto rounded-md border border-slate-200 bg-white shadow-soft">
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Phone</th>
              <th>Created</th>
              <th>Appointments</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {customers.map((customer) => (
              <tr key={customer.id}>
                <td className="font-semibold text-ink">{customer.name}</td>
                <td>{customer.email}</td>
                <td>{customer.phone}</td>
                <td>{formatDate(customer.created_at)}</td>
                <td>{customer.appointment_count || 0}</td>
                <td>
                  <div className="flex flex-wrap gap-2">
                    <Button variant="secondary" onClick={() => setEditing(customer)}>Edit</Button>
                    <Button variant="secondary" onClick={() => showHistory(customer)}>History</Button>
                    <Button variant="danger" onClick={() => deleteCustomer(customer.id)}>Delete</Button>
                  </div>
                </td>
              </tr>
            ))}
            {!customers.length && (
              <tr><td colSpan="6" className="text-center text-slate-500">No customers found.</td></tr>
            )}
          </tbody>
        </table>
      </div>
      {history.customer && (
        <section className="rounded-md border border-slate-200 bg-white p-4 shadow-soft">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-bold text-ink">{history.customer.name} History</h2>
            <Button variant="subtle" onClick={() => setHistory({ customer: null, rows: [] })}>Close</Button>
          </div>
          <div className="overflow-x-auto">
            <table>
              <thead>
                <tr>
                  <th>Service</th>
                  <th>Date</th>
                  <th>Time</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {history.rows.map((appointment) => (
                  <tr key={appointment.id}>
                    <td>{appointment.service_name}</td>
                    <td>{formatDate(appointment.appointment_date)}</td>
                    <td>{appointment.appointment_time}</td>
                    <td><StatusBadge status={appointment.status} /></td>
                  </tr>
                ))}
                {!history.rows.length && (
                  <tr><td colSpan="4" className="text-center text-slate-500">No history.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
