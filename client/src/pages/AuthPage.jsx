import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Alert from "../components/Alert.jsx";
import Button from "../components/Button.jsx";
import { useAuth } from "../context/AuthContext.jsx";

export default function AuthPage({ mode = "login", admin = false }) {
  const navigate = useNavigate();
  const { login, register, adminLogin } = useAuth();
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const isRegister = mode === "register";

  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function submit(event) {
    event.preventDefault();
    setError("");

    if (!form.email || !form.password || (isRegister && (!form.name || !form.phone))) {
      setError("Please complete all required fields.");
      return;
    }

    try {
      setLoading(true);
      if (admin) {
        await adminLogin({ email: form.email, password: form.password });
        navigate("/admin");
      } else if (isRegister) {
        await register(form);
        navigate("/book");
      } else {
        await login({ email: form.email, password: form.password });
        navigate("/book");
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto flex min-h-[calc(100vh-73px)] max-w-md items-center px-4 py-10">
      <form onSubmit={submit} className="w-full rounded-md border border-slate-200 bg-white p-6 shadow-soft">
        <h1 className="text-2xl font-bold text-ink">{admin ? "Admin Login" : isRegister ? "Create Customer Account" : "Customer Login"}</h1>
        <p className="mt-2 text-sm text-slate-500">SpineLab Chiropractic Centre</p>
        <div className="mt-5">
          <Alert type="error" message={error} />
        </div>
        <div className="mt-5 space-y-4">
          {isRegister && (
            <>
              <div>
                <label htmlFor="name">Name</label>
                <input id="name" value={form.name} onChange={(event) => update("name", event.target.value)} />
              </div>
              <div>
                <label htmlFor="phone">Phone</label>
                <input id="phone" value={form.phone} onChange={(event) => update("phone", event.target.value)} />
              </div>
            </>
          )}
          <div>
            <label htmlFor="email">Email</label>
            <input id="email" type="email" value={form.email} onChange={(event) => update("email", event.target.value)} />
          </div>
          <div>
            <label htmlFor="password">Password</label>
            <input id="password" type="password" value={form.password} onChange={(event) => update("password", event.target.value)} />
          </div>
        </div>
        <Button className="mt-6 w-full" disabled={loading}>{loading ? "Please wait..." : admin ? "Login as Admin" : isRegister ? "Register" : "Login"}</Button>
        {!admin && (
          <p className="mt-4 text-center text-sm text-slate-600">
            {isRegister ? "Already registered?" : "New customer?"}{" "}
            <Link className="font-semibold text-pine-700" to={isRegister ? "/login" : "/register"}>
              {isRegister ? "Login" : "Create an account"}
            </Link>
          </p>
        )}
      </form>
    </div>
  );
}
