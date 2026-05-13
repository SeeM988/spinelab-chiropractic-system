import { Activity, CalendarDays, LogIn, UserPlus } from "lucide-react";
import { Link, NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import Button from "./Button.jsx";

export default function PublicLayout() {
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen bg-mist">
      <header className="border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4">
          <Link to="/" className="flex items-center gap-3 font-bold text-ink">
            <span className="flex h-10 w-10 items-center justify-center rounded-md bg-pine-700 text-white">
              <Activity size={21} />
            </span>
            <span>SpineLab Chiropractic Centre</span>
          </Link>
          <nav className="flex flex-wrap items-center justify-end gap-2">
            {user?.role === "customer" && (
              <>
                <NavLink className="rounded-md px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100" to="/book">
                  Book
                </NavLink>
                <NavLink className="rounded-md px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100" to="/appointments">
                  My Appointments
                </NavLink>
                <NavLink className="rounded-md px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100" to="/profile">
                  Profile
                </NavLink>
                <Button variant="subtle" onClick={logout}>Log out</Button>
              </>
            )}
            {!user && (
              <>
                <Link to="/login">
                  <Button variant="secondary"><LogIn size={16} /> Login</Button>
                </Link>
                <Link to="/register">
                  <Button><UserPlus size={16} /> Register</Button>
                </Link>
              </>
            )}
            {user?.role === "admin" && (
              <Link to="/admin">
                <Button><CalendarDays size={16} /> Admin</Button>
              </Link>
            )}
          </nav>
        </div>
      </header>
      <main>
        <Outlet />
      </main>
    </div>
  );
}
