import { useState } from "react";
import Alert from "../../components/Alert.jsx";
import Button from "../../components/Button.jsx";
import { useAuth } from "../../context/AuthContext.jsx";

export default function Profile() {
  const { user, updateProfile } = useAuth();
  const [form, setForm] = useState({ name: user?.name || "", email: user?.email || "", phone: user?.phone || "" });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function submit(event) {
    event.preventDefault();
    setError("");
    setMessage("");

    if (!form.name || !form.email || !form.phone) {
      setError("Please complete all profile fields.");
      return;
    }

    try {
      setLoading(true);
      const data = await updateProfile(form);
      setMessage(data.message);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={submit} className="max-w-2xl rounded-md border border-slate-200 bg-white p-5 shadow-soft">
      <h1 className="text-2xl font-bold text-ink">Profile</h1>
      <div className="mt-5 space-y-4">
        <Alert type="success" message={message} />
        <Alert type="error" message={error} />
        <div>
          <label htmlFor="name">Name</label>
          <input id="name" value={form.name} onChange={(event) => update("name", event.target.value)} />
        </div>
        <div>
          <label htmlFor="email">Email</label>
          <input id="email" type="email" value={form.email} onChange={(event) => update("email", event.target.value)} />
        </div>
        <div>
          <label htmlFor="phone">Phone</label>
          <input id="phone" value={form.phone} onChange={(event) => update("phone", event.target.value)} />
        </div>
        <Button disabled={loading}>{loading ? "Saving..." : "Update Profile"}</Button>
      </div>
    </form>
  );
}
