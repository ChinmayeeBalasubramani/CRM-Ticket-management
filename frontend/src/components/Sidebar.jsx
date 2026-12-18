import React from "react";
import { NavLink } from "react-router-dom";

import {
  LayoutDashboard,
  Users,
  Ticket,
  UserCheck,
  Bell,
  BarChart3,
  Settings,
  LogOut,
  Headset,
   Star,
} from "lucide-react";

import "./Sidebar.css";

const Sidebar = () => {
  const getUserInitial = () => {
    try {
      const storedUser =
        localStorage.getItem("user") || sessionStorage.getItem("user");
      const user = storedUser ? JSON.parse(storedUser) : null;
      const value = user?.name || user?.email || "U";

      return value.trim().charAt(0).toUpperCase() || "U";
    } catch (error) {
      return "U";
    }
  };

  const menuItems = [
    {
      name: "Dashboard",
      path: "/dashboard",
      icon: LayoutDashboard,
    },
    {
      name: "Ticket Management",
      path: "/tickets",
      icon: Ticket,
    },
    {
      name: "Ticket Assignment",
      path: "/ticket-assignment",
      icon: UserCheck,
    },
    {
      name: "Customers",
      path: "/customers",
      icon: Users,
    },
    {
      name: "Agents",
      path: "/agents",
      icon: Users,
    },
    {
      name: "Notifications",
      path: "/notifications",
      icon: Bell,
    },
    {
      name: "Reports",
      path: "/reports",
      icon: BarChart3,
    },
    {
      name: "Settings",
      path: "/settings",
      icon: Settings,
    },
    {
      name: "Feedback",
      path: "/feedback",
      icon: Star,
    }
  ];

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("user");

    window.location.replace("/login");
  };

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div className="sidebar-logo-icon">
          <Headset size={22} />
        </div>

        <div className="sidebar-logo-text">
          <strong>SUPPORT<span>HUB</span></strong>
          <small>Customer care</small>
        </div>
      </div>

      <nav className="sidebar-menu">
        {menuItems.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `sidebar-link ${
                  isActive ? "active" : ""
                }`
              }
            >
              <Icon size={14} />
              <span>{item.name}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="sidebar-bottom">
        <button
          className="logout-button"
          onClick={handleLogout}
        >
          <LogOut size={14} />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;