import { useEffect, useState } from "react";
import Alert from "../../components/Alert.jsx";
import Button from "../../components/Button.jsx";
import { api } from "../../services/api.js";
import { formatMoney } from "../../utils/format.js";

const emptyService = { name: "", duration: 30, price: 0, description: "" };

export default function ManageServices() {
  const [services, setServices] = useState([]);
  const [form, setForm] = useState(emptyService);
  const [editingId, setEditingId] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function load() {
    try {
      const data = await api("/services");
      setServices(data.services);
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
      const data = await api(editingId ? `/services/${editingId}` : "/services", {
        method: editingId ? "PUT" : "POST",
        body: form
      });
      setMessage(data.message);
      setForm(emptyService);
      setEditingId("");
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function remove(id) {
    if (!window.confirm("Delete this service?")) return;
    try {
      const data = await api(`/services/${id}`, { method: "DELETE" });
      setMessage(data.message);
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="grid gap-5 xl:grid-cols-[420px_1fr]">
      <form onSubmit={submit} className="rounded-md border border-slate-200 bg-white p-5 shadow-soft">
        <h1 className="text-2xl font-bold text-ink">Manage Services</h1>
        <div className="mt-4 space-y-4">
          <Alert type="success" message={message} />
          <Alert type="error" message={error} />
          <div>
            <label htmlFor="name">Service Name</label>
            <input id="name" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="duration">Duration</label>
              <input id="duration" type="number" min="10" value={form.duration} onChange={(event) => setForm({ ...form, duration: Number(event.target.value) })} required />
            </div>
            <div>
              <label htmlFor="price">Price</label>
              <input id="price" type="number" min="0" step="0.01" value={form.price} onChange={(event) => setForm({ ...form, price: Number(event.target.value) })} required />
            </div>
          </div>
          <div>
            <label htmlFor="description">Description</label>
            <textarea id="description" rows="4" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} />
          </div>
          <div className="flex gap-2">
            <Button>{editingId ? "Update Service" : "Add Service"}</Button>
            {editingId && <Button type="button" variant="secondary" onClick={() => { setEditingId(""); setForm(emptyService); }}>Cancel</Button>}
          </div>
        </div>
      </form>
      <div className="overflow-x-auto rounded-md border border-slate-200 bg-white shadow-soft">
        <table>
          <thead>
            <tr>
              <th>Service</th>
              <th>Duration</th>
              <th>Price</th>
              <th>Description</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {services.map((service) => (
              <tr key={service.id}>
                <td className="font-semibold text-ink">{service.name}</td>
                <td>{service.duration} min</td>
                <td>{formatMoney(service.price)}</td>
                <td className="max-w-md text-xs">{service.description}</td>
                <td>
                  <div className="flex gap-2">
                    <Button variant="secondary" onClick={() => { setEditingId(service.id); setForm(service); }}>Edit</Button>
                    <Button variant="danger" onClick={() => remove(service.id)}>Delete</Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
