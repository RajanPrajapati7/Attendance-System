import { NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const NAV_ITEMS = [
  { to: "/dashboard", label: "Dashboard", roles: ["student", "teacher", "admin", "parent"] },
  { to: "/attendance", label: "Attendance", roles: ["student", "teacher", "admin"] },
  { to: "/marks", label: "Marks & Results", roles: ["student", "teacher", "admin"] },
  { to: "/ai-coach", label: "AI Study Coach", roles: ["student"] },
];

export default function Sidebar() {
  const { user, logout } = useAuth();
  const items = NAV_ITEMS.filter((i) => i.roles.includes(user?.role));

  return (
    <aside className="w-64 shrink-0 h-screen sticky top-0 bg-ink text-white flex flex-col">
      <div className="px-6 py-7 border-b border-white/10">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-signal flex items-center justify-center text-ink font-display font-bold text-sm">
            EP
          </div>
          <div>
            <p className="font-display font-semibold leading-tight">EduPilot AI</p>
            <p className="text-[11px] text-white/50 leading-tight">Campus Platform</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 px-3 py-5 space-y-1">
        {items.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `block rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors border-l-2 ${
                isActive
                  ? "bg-white/10 border-signal text-white"
                  : "border-transparent text-white/60 hover:text-white hover:bg-white/5"
              }`
            }
          >
            {item.label}
          </NavLink>
        ))}
      </nav>

      <div className="px-4 py-5 border-t border-white/10">
        <p className="text-sm font-medium truncate">{user?.name}</p>
        <p className="text-[11px] text-white/50 capitalize mb-3">{user?.role}</p>
        <button
          onClick={logout}
          className="w-full text-left text-xs text-white/60 hover:text-coral transition-colors"
        >
          Sign out
        </button>
      </div>
    </aside>
  );
}
