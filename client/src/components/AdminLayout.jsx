import { CalendarClock, ClipboardList, LayoutDashboard, LogOut, Settings, UsersRound } from "lucide-react";
import { NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import Button from "./Button.jsx";

const links = [
  { to: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { to: "/admin/appointments", label: "Appointments", icon: ClipboardList },
  { to: "/admin/customers", label: "Customers", icon: UsersRound },
  { to: "/admin/services", label: "Services", icon: Settings },
  { to: "/admin/availability", label: "Availability", icon: CalendarClock }
];

export default function AdminLayout() {
  const { logout, user } = useAuth();

  return (
    <div className="min-h-screen bg-slate-100">
      <aside className="fixed inset-y-0 left-0 hidden w-64 border-r border-slate-200 bg-white p-4 lg:block">
        <div className="mb-8">
          <div className="text-lg font-bold text-ink">SpineLab Admin</div>
          <div className="text-sm text-slate-500">{user?.email}</div>
        </div>
        <nav className="space-y-1">
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === "/admin"}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-md px-3 py-2 text-sm font-semibold ${
                  isActive ? "bg-pine-700 text-white" : "text-slate-700 hover:bg-slate-100"
                }`
              }
            >
              <Icon size={17} /> {label}
            </NavLink>
          ))}
        </nav>
      </aside>
      <div className="lg:pl-64">
        <header className="border-b border-slate-200 bg-white px-4 py-4 lg:hidden">
          <div className="mb-3 flex items-center justify-between">
            <div className="font-bold">SpineLab Admin</div>
            <Button variant="subtle" onClick={logout}><LogOut size={16} /> Log out</Button>
          </div>
          <div className="flex gap-2 overflow-x-auto pb-1">
            {links.map(({ to, label }) => (
              <NavLink key={to} to={to} end={to === "/admin"} className="whitespace-nowrap rounded-md bg-slate-100 px-3 py-2 text-sm">
                {label}
              </NavLink>
            ))}
          </div>
        </header>
        <main className="mx-auto max-w-7xl px-4 py-6 lg:px-8">
          <div className="mb-5 hidden justify-end lg:flex">
            <Button variant="subtle" onClick={logout}><LogOut size={16} /> Log out</Button>
          </div>
          <Outlet />
        </main>
      </div>
    </div>
  );
}
