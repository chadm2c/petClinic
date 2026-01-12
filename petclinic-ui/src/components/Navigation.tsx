import React from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

interface NavigationProps {
  children: React.ReactNode;
}

const Navigation: React.FC<NavigationProps> = ({ children }) => {
  const location = useLocation();
  const { user, logout } = useAuth();

  const isActive = (path: string) => {
    return location.pathname === path || location.pathname.startsWith(path + "/");
  };

  const navigationItems = [
    { path: "/", label: "Dashboard", icon: "🏠" },
    { path: "/owners", label: "Owners", icon: "👥" },
    { path: "/pets", label: "Pets", icon: "🐕" },
    { path: "/visits", label: "Visits", icon: "📋" },
  ];

  return (
    <div className="min-h-screen flex">
      {/* Sidebar */}
      <nav className="w-64 glass border-r border-white/20 p-6 flex flex-col">
        {/* Logo */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-white">&nbsp;✨⚕️🐾<br/>Yooo wassup <br/>
          &nbsp;PetClinic</h1>
        </div>

        {/* User Info */}
        <div className="glass-card p-4 mb-6">
          <div className="text-white">
            <p className="font-semibold">Welcome back!</p>
            <p className="text-white/70 text-sm">
              {user?.sub || "User"}
            </p>
          </div>
        </div>

        {/* Navigation Items */}
        <ul className="space-y-2 flex-1">
          {navigationItems.map((item) => (
            <li key={item.path}>
              <Link
                to={item.path}
                className={`
                  flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-200
                  ${
                    isActive(item.path)
                      ? "bg-white/20 text-white border border-white/30"
                      : "text-white/70 hover:text-white hover:bg-white/10"
                  }
                `}
              >
                <span className="text-xl">{item.icon}</span>
                <span className="font-medium">{item.label}</span>
              </Link>
            </li>
          ))}
        </ul>

        {/* Logout Button */}
        <div className="mt-auto pt-6 border-t border-white/20">
          <button
            onClick={logout}
            className="w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-white/70 hover:text-white hover:bg-red-500/20 transition-all duration-200"
          >
            <span className="text-xl">🚪</span>
            <span className="font-medium">Logout</span>
          </button>
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-1 overflow-auto">
        {children}
      </main>
    </div>
  );
};

export default Navigation;
