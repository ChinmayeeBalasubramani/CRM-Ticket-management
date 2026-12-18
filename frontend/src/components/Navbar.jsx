import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { FaBell, FaCheck, FaSignOutAlt, FaUser } from "react-icons/fa";

import API from "../api/axios";
import "./Navbar.css";

const getStoredUser = () => {
  try {
    const storedUser =
      localStorage.getItem("user") || sessionStorage.getItem("user");

    return storedUser ? JSON.parse(storedUser) : null;
  } catch (error) {
    console.error("User data error:", error);
    return null;
  }
};

const formatRole = (role) =>
  role
    ? role
        .replace(/_/g, " ")
        .toLowerCase()
        .replace(/\b\w/g, (character) => character.toUpperCase())
    : "Support user";

const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [user, setUser] = useState(getStoredUser);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfile, setShowProfile] = useState(false);

  const loadNotifications = async () => {
    const currentUser = getStoredUser();

    if (!currentUser?.id) {
      return;
    }

    try {
      const response = await API.get(
        `/notifications?userId=${currentUser.id}`
      );
      setNotifications(response.data.notifications || []);
      setUnreadCount(response.data.unreadCount || 0);
    } catch (error) {
      console.error("Failed to load notifications:", error);
    }
  };

  useEffect(() => {
    setUser(getStoredUser());
    loadNotifications();
  }, [location.pathname]);

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (!event.target.closest(".app-header-actions")) {
        setShowNotifications(false);
        setShowProfile(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  const markAsRead = async (notificationId) => {
    try {
      await API.put(`/notifications/${notificationId}/read`);
      setNotifications((current) =>
        current.map((notification) =>
          notification.id === notificationId
            ? { ...notification, isRead: true }
            : notification
        )
      );
      setUnreadCount((current) => Math.max(current - 1, 0));
    } catch (error) {
      console.error("Failed to mark notification:", error);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    sessionStorage.removeItem("user");
    sessionStorage.removeItem("token");
    window.location.replace("/login");
  };

  const displayName = user?.name || "User";
  const initials = displayName.trim().charAt(0).toUpperCase();

  return (
    <div className="app-header-actions">
      <div className="app-header-control">
        <button
          className="app-header-icon-button"
          type="button"
          aria-label="Open notifications"
          onClick={() => {
            setShowProfile(false);
            setShowNotifications((current) => !current);
            loadNotifications();
          }}
        >
          <FaBell />
          {unreadCount > 0 && (
            <span className="app-header-badge">
              {unreadCount > 99 ? "99+" : unreadCount}
            </span>
          )}
        </button>

        {showNotifications && (
          <div className="app-header-dropdown app-notification-dropdown">
            <div className="app-dropdown-heading">
              <div>
                <strong>Notifications</strong>
                <span>{unreadCount} unread</span>
              </div>
              <button type="button" onClick={() => navigate("/notifications")}>
                View all
              </button>
            </div>
            {notifications.length === 0 ? (
              <p className="app-dropdown-empty">No notifications yet.</p>
            ) : (
              notifications.slice(0, 5).map((notification) => (
                <button
                  className={`app-notification-item ${notification.isRead ? "read" : ""}`}
                  key={notification.id}
                  type="button"
                  onClick={() => markAsRead(notification.id)}
                >
                  <span>{notification.title || "Support update"}</span>
                  <small>{notification.message || "Open notifications for details"}</small>
                  {!notification.isRead && <FaCheck aria-label="Mark as read" />}
                </button>
              ))
            )}
          </div>
        )}
      </div>

      <div className="app-header-control">
        <button
          className="app-header-profile-button"
          type="button"
          aria-label="Open profile menu"
          onClick={() => {
            setShowNotifications(false);
            setShowProfile((current) => !current);
          }}
        >
          <span className="app-header-avatar">{initials || <FaUser />}</span>
          <span className="app-header-user-text">
            <strong>{displayName}</strong>
            <small>{formatRole(user?.role)}</small>
          </span>
        </button>

        {showProfile && (
          <div className="app-header-dropdown app-profile-dropdown">
            <div className="app-profile-summary">
              <span className="app-header-avatar large">{initials || <FaUser />}</span>
              <div>
                <strong>{displayName}</strong>
                <small>{user?.email || "Account information"}</small>
              </div>
            </div>
            <button type="button" onClick={() => navigate("/settings")}>
              <FaUser /> Profile settings
            </button>
            <button type="button" onClick={handleLogout}>
              <FaSignOutAlt /> Log out
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Navbar;
