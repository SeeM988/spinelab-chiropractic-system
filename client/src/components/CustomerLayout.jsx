import { CalendarPlus, ClipboardList, Home, UserRound } from "lucide-react";
import { NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import Button from "./Button.jsx";

const links = [
  { to: "/", label: "Home", icon: Home },
  { to: "/book", label: "Book", icon: CalendarPlus },
  { to: "/appointments", label: "Appointments", icon: ClipboardList },
  { to: "/profile", label: "Profile", icon: UserRound }
];

export default function CustomerLayout() {
  const { logout } = useAuth();

  return (
    <div className="min-h-screen bg-mist">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-4">
          <div className="font-bold text-ink">SpineLab Chiropractic Centre</div>
          <div className="flex flex-wrap items-center gap-2">
            {links.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `inline-flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium ${
                    isActive ? "bg-pine-50 text-pine-700" : "text-slate-700 hover:bg-slate-100"
                  }`
                }
              >
                <Icon size={16} /> {label}
              </NavLink>
            ))}
            <Button variant="subtle" onClick={logout}>Log out</Button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-6">
        <Outlet />
      </main>
    </div>
  );
}
