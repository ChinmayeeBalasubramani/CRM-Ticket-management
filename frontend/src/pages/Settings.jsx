import React, { useEffect, useState } from "react";
import {
  FaUser,
  FaLock,
  FaBell,
  FaEnvelope,
  FaPhone,
  FaSave,
  FaShieldAlt,
  FaClock,
  FaTicketAlt,
  FaCommentAlt,
} from "react-icons/fa";

import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import API from "../api/axios";
import "./Settings.css";

const Settings = () => {
  const [user, setUser] = useState({
    name: "",
    email: "",
    phone: "",
  });

  const [profile, setProfile] = useState({
    name: "",
    email: "",
    phone: "",
  });

  const [notifications, setNotifications] = useState({
    emailAlerts: true,
    ticketUpdates: true,
    slaAlerts: true,
    newComments: true,
  });

  const [passwords, setPasswords] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [activeSection, setActiveSection] = useState("profile");

  const [saveMessage, setSaveMessage] = useState("");
  const [saveError, setSaveError] = useState("");

  const [passwordMessage, setPasswordMessage] = useState("");
  const [passwordError, setPasswordError] = useState("");

  const [loading, setLoading] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);

  // ==========================================
  // LOAD PROFILE + NOTIFICATION SETTINGS
  // ==========================================

  useEffect(() => {
    const loadSettings = async () => {
      try {
        const response = await API.get("/users/me");

        if (response.data.success) {
          const userData = {
            name: response.data.user.name || "",
            email: response.data.user.email || "",
            phone: response.data.user.phone || "",
          };

          setUser(userData);
          setProfile(userData);

          localStorage.setItem(
            "user",
            JSON.stringify({
              ...response.data.user,
            })
          );
        }
      } catch (error) {
        console.error("Failed to load profile:", error);

        // Fallback to stored user
        const storedUser =
          JSON.parse(localStorage.getItem("user")) ||
          JSON.parse(sessionStorage.getItem("user"));

        if (storedUser) {
          const userData = {
            name: storedUser.name || "",
            email: storedUser.email || "",
            phone: storedUser.phone || "",
          };

          setUser(userData);
          setProfile(userData);
        }
      } finally {
        setLoading(false);
      }
    };

    loadSettings();

    const savedNotifications = localStorage.getItem(
      "notificationPreferences"
    );

    if (savedNotifications) {
      try {
        setNotifications(JSON.parse(savedNotifications));
      } catch (error) {
        console.error(
          "Failed to load notification preferences:",
          error
        );
      }
    }
  }, []);

  // ==========================================
  // PROFILE INPUT
  // ==========================================

  const handleProfileChange = (e) => {
    setProfile({
      ...profile,
      [e.target.name]: e.target.value,
    });
  };

  // ==========================================
  // SAVE PROFILE
  // ==========================================

  const handleSaveProfile = async () => {
    setSaveMessage("");
    setSaveError("");

    if (!profile.name.trim()) {
      setSaveError("Name is required");
      return;
    }

    try {
      setSavingProfile(true);

      const response = await API.put("/users/me", {
        name: profile.name,
        phone: profile.phone,
      });

      if (response.data.success) {
        const updatedUser = {
          ...user,
          ...profile,
        };

        setUser(updatedUser);

        const storedUser =
          JSON.parse(localStorage.getItem("user")) ||
          JSON.parse(sessionStorage.getItem("user"));

        if (storedUser) {
          const updatedStoredUser = {
            ...storedUser,
            name: response.data.user.name,
            phone: response.data.user.phone || "",
          };

          if (localStorage.getItem("user")) {
            localStorage.setItem(
              "user",
              JSON.stringify(updatedStoredUser)
            );
          } else {
            sessionStorage.setItem(
              "user",
              JSON.stringify(updatedStoredUser)
            );
          }
        }

        setProfile({
          name: response.data.user.name || "",
          email: response.data.user.email || "",
          phone: response.data.user.phone || "",
        });

        setSaveMessage("Changes saved successfully");

        setTimeout(() => {
          setSaveMessage("");
        }, 2500);
      }
    } catch (error) {
      console.error("Update profile error:", error);

      setSaveError(
        error.response?.data?.message ||
          "Failed to update profile"
      );
    } finally {
      setSavingProfile(false);
    }
  };

  // ==========================================
  // PASSWORD INPUT
  // ==========================================

  const handlePasswordChange = (e) => {
    setPasswords({
      ...passwords,
      [e.target.name]: e.target.value,
    });
  };

  // ==========================================
  // CHANGE PASSWORD
  // ==========================================

  const handleChangePassword = async () => {
    setPasswordMessage("");
    setPasswordError("");

    if (
      !passwords.currentPassword ||
      !passwords.newPassword ||
      !passwords.confirmPassword
    ) {
      setPasswordError("Please fill in all password fields");
      return;
    }

    if (passwords.newPassword.length < 6) {
      setPasswordError(
        "New password must be at least 6 characters"
      );
      return;
    }

    if (
      passwords.newPassword !==
      passwords.confirmPassword
    ) {
      setPasswordError("New passwords do not match");
      return;
    }

    try {
      setChangingPassword(true);

      const response = await API.put(
        "/users/change-password",
        {
          currentPassword: passwords.currentPassword,
          newPassword: passwords.newPassword,
        }
      );

      if (response.data.success) {
        setPasswordMessage(
          "Password updated successfully"
        );

        setPasswords({
          currentPassword: "",
          newPassword: "",
          confirmPassword: "",
        });

        setTimeout(() => {
          setPasswordMessage("");
        }, 3000);
      }
    } catch (error) {
      console.error("Change password error:", error);

      setPasswordError(
        error.response?.data?.message ||
          "Failed to change password"
      );
    } finally {
      setChangingPassword(false);
    }
  };

  // ==========================================
  // NOTIFICATIONS
  // ==========================================

  const toggleNotification = (key) => {
    const updated = {
      ...notifications,
      [key]: !notifications[key],
    };

    setNotifications(updated);

    localStorage.setItem(
      "notificationPreferences",
      JSON.stringify(updated)
    );
  };

  // ==========================================
  // LOADING
  // ==========================================

  if (loading) {
    return (
      <div className="settings-page">
        <Sidebar />

        <main className="settings-main">
          <div className="settings-topbar">
            <div className="settings-search">
              <span>⌕</span>
              <input
                type="text"
                placeholder="Search tickets, customers, or agents..."
              />
            </div>

            <Navbar />
          </div>

          <div
            style={{
              padding: "40px",
              textAlign: "center",
            }}
          >
            Loading settings...
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="settings-page">
      {/* Sidebar */}
      <Sidebar />

      {/* Main Content */}
      <main className="settings-main">

        {/* Top Header */}
        <div className="settings-topbar">
          <div className="settings-search">
            <span>⌕</span>

            <input
              type="text"
              placeholder="Search tickets, customers, or agents..."
            />
          </div>

          <Navbar />
        </div>

        {/* Page Header */}
        <div className="settings-header">
          <div className="settings-title-icon">
            ⚙
          </div>

          <div>
            <h1>Settings</h1>

            <p>
              Manage your account and application preferences.
            </p>
          </div>
        </div>

        {/* Content */}
        <div className="settings-content">

          {/* Settings Navigation */}
          <div className="settings-navigation">

            <button
              className={
                activeSection === "profile"
                  ? "settings-nav-item active"
                  : "settings-nav-item"
              }
              onClick={() =>
                setActiveSection("profile")
              }
            >
              <FaUser />
              <span>Profile</span>
            </button>

            <button
              className={
                activeSection === "security"
                  ? "settings-nav-item active"
                  : "settings-nav-item"
              }
              onClick={() =>
                setActiveSection("security")
              }
            >
              <FaLock />
              <span>Security</span>
            </button>

            <button
              className={
                activeSection === "notifications"
                  ? "settings-nav-item active"
                  : "settings-nav-item"
              }
              onClick={() =>
                setActiveSection("notifications")
              }
            >
              <FaBell />
              <span>Notifications</span>
            </button>

          </div>

          {/* Settings Panels */}
          <div className="settings-panels">

            {/* ==========================================
                PROFILE
            ========================================== */}

            {activeSection === "profile" && (
              <>
                <section className="settings-card profile-card">

                  <div className="card-heading">

                    <div className="heading-icon blue">
                      <FaUser />
                    </div>

                    <div>
                      <h2>Profile Information</h2>

                      <p>
                        Update your personal information and account details.
                      </p>
                    </div>

                    <button
                      className="save-button"
                      onClick={handleSaveProfile}
                      disabled={savingProfile}
                    >
                      <FaSave />

                      {savingProfile
                        ? "Saving..."
                        : "Save Changes"}
                    </button>

                  </div>

                  <div className="profile-body">

                    {/* Avatar */}
                    <div className="profile-avatar-section">

                      <div className="profile-avatar">
                        {profile.name
                          ? profile.name
                              .charAt(0)
                              .toUpperCase()
                          : "U"}
                      </div>

                      <button className="camera-button">
                        +
                      </button>

                    </div>

                    {/* Form */}
                    <div className="profile-form">

                      <div className="form-group">
                        <label>Full Name</label>

                        <div className="input-wrapper">
                          <FaUser />

                          <input
                            type="text"
                            name="name"
                            value={profile.name}
                            onChange={
                              handleProfileChange
                            }
                            placeholder="Enter your name"
                          />
                        </div>
                      </div>

                      <div className="form-group">
                        <label>Email Address</label>

                        <div className="input-wrapper">
                          <FaEnvelope />

                          <input
                            type="email"
                            name="email"
                            value={profile.email}
                            readOnly
                            placeholder="Enter your email"
                          />
                        </div>
                      </div>

                      <div className="form-group">
                        <label>Phone Number</label>

                        <div className="input-wrapper">
                          <FaPhone />

                          <input
                            type="text"
                            name="phone"
                            value={profile.phone}
                            onChange={
                              handleProfileChange
                            }
                            placeholder="Enter your phone number"
                          />
                        </div>
                      </div>

                    </div>
                  </div>

                  {saveMessage && (
                    <div className="save-message">
                      ✓ {saveMessage}
                    </div>
                  )}

                  {saveError && (
                    <div
                      className="save-message"
                      style={{
                        color: "#dc2626",
                      }}
                    >
                      ✕ {saveError}
                    </div>
                  )}

                </section>

                {/* Bottom Cards */}
                <div className="bottom-settings-grid">

                  {/* Security */}
                  <section className="settings-card small-card">

                    <div className="card-heading small-heading">

                      <div className="heading-icon blue">
                        <FaLock />
                      </div>

                      <div>
                        <h2>Security</h2>

                        <p>
                          Keep your account secure with a strong password.
                        </p>
                      </div>

                    </div>

                    <div
                      className="security-item"
                      onClick={() =>
                        setActiveSection("security")
                      }
                      style={{ cursor: "pointer" }}
                    >
                      <div className="security-icon">
                        <FaShieldAlt />
                      </div>

                      <div className="security-text">
                        <strong>
                          Change Password
                        </strong>

                        <span>
                          Update your password regularly to keep your account safe.
                        </span>
                      </div>

                      <span className="arrow">
                        ›
                      </span>
                    </div>

                    <div className="security-item">

                      <div className="security-icon">
                        <FaClock />
                      </div>

                      <div className="security-text">
                        <strong>
                          Password Security
                        </strong>

                        <span>
                          Your password is securely encrypted.
                        </span>
                      </div>

                      <span className="status-badge">
                        Active
                      </span>

                    </div>

                  </section>

                  {/* Notifications */}
                  <section className="settings-card small-card">

                    <div className="card-heading small-heading">

                      <div className="heading-icon blue">
                        <FaBell />
                      </div>

                      <div>
                        <h2>Notifications</h2>

                        <p>
                          Choose how you want to be notified.
                        </p>
                      </div>

                    </div>

                    <NotificationItem
                      icon={<FaEnvelope />}
                      title="Email Alerts"
                      description="Receive important updates via email."
                      enabled={
                        notifications.emailAlerts
                      }
                      onClick={() =>
                        toggleNotification(
                          "emailAlerts"
                        )
                      }
                    />

                    <NotificationItem
                      icon={<FaTicketAlt />}
                      title="Ticket Updates"
                      description="Get notified when ticket status changes."
                      enabled={
                        notifications.ticketUpdates
                      }
                      onClick={() =>
                        toggleNotification(
                          "ticketUpdates"
                        )
                      }
                    />

                    <NotificationItem
                      icon={<FaClock />}
                      title="SLA Alerts"
                      description="Receive alerts for approaching SLA limits."
                      enabled={
                        notifications.slaAlerts
                      }
                      onClick={() =>
                        toggleNotification(
                          "slaAlerts"
                        )
                      }
                    />

                    <NotificationItem
                      icon={<FaCommentAlt />}
                      title="New Comments"
                      description="Get notified when someone comments on your tickets."
                      enabled={
                        notifications.newComments
                      }
                      onClick={() =>
                        toggleNotification(
                          "newComments"
                        )
                      }
                    />

                  </section>

                </div>
              </>
            )}

            {/* ==========================================
                SECURITY
            ========================================== */}

            {activeSection === "security" && (
              <section className="settings-card full-tab-card">

                <div className="card-heading">

                  <div className="heading-icon blue">
                    <FaLock />
                  </div>

                  <div>
                    <h2>Security Settings</h2>

                    <p>
                      Manage your password and account security.
                    </p>
                  </div>

                </div>

                <div className="security-form">

                  <div className="form-group">
                    <label>Current Password</label>

                    <div className="input-wrapper">
                      <FaLock />

                      <input
                        type="password"
                        name="currentPassword"
                        value={
                          passwords.currentPassword
                        }
                        onChange={
                          handlePasswordChange
                        }
                        placeholder="Enter current password"
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label>New Password</label>

                    <div className="input-wrapper">
                      <FaLock />

                      <input
                        type="password"
                        name="newPassword"
                        value={
                          passwords.newPassword
                        }
                        onChange={
                          handlePasswordChange
                        }
                        placeholder="Enter new password"
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label>Confirm Password</label>

                    <div className="input-wrapper">
                      <FaLock />

                      <input
                        type="password"
                        name="confirmPassword"
                        value={
                          passwords.confirmPassword
                        }
                        onChange={
                          handlePasswordChange
                        }
                        placeholder="Confirm new password"
                      />
                    </div>
                  </div>

                  <button
                    className="save-button password-button"
                    onClick={handleChangePassword}
                    disabled={changingPassword}
                  >
                    <FaSave />

                    {changingPassword
                      ? "Updating..."
                      : "Update Password"}
                  </button>

                  {passwordMessage && (
                    <div className="save-message">
                      ✓ {passwordMessage}
                    </div>
                  )}

                  {passwordError && (
                    <div
                      className="save-message"
                      style={{
                        color: "#dc2626",
                      }}
                    >
                      ✕ {passwordError}
                    </div>
                  )}

                </div>

              </section>
            )}

            {/* ==========================================
                NOTIFICATIONS
            ========================================== */}

            {activeSection === "notifications" && (
              <section className="settings-card full-tab-card">

                <div className="card-heading">

                  <div className="heading-icon blue">
                    <FaBell />
                  </div>

                  <div>
                    <h2>
                      Notification Preferences
                    </h2>

                    <p>
                      Control which notifications you receive.
                    </p>
                  </div>

                </div>

                <NotificationItem
                  icon={<FaEnvelope />}
                  title="Email Alerts"
                  description="Receive important updates via email."
                  enabled={
                    notifications.emailAlerts
                  }
                  onClick={() =>
                    toggleNotification(
                      "emailAlerts"
                    )
                  }
                />

                <NotificationItem
                  icon={<FaTicketAlt />}
                  title="Ticket Updates"
                  description="Get notified when ticket status changes."
                  enabled={
                    notifications.ticketUpdates
                  }
                  onClick={() =>
                    toggleNotification(
                      "ticketUpdates"
                    )
                  }
                />

                <NotificationItem
                  icon={<FaClock />}
                  title="SLA Alerts"
                  description="Receive alerts for approaching SLA limits."
                  enabled={
                    notifications.slaAlerts
                  }
                  onClick={() =>
                    toggleNotification(
                      "slaAlerts"
                    )
                  }
                />

                <NotificationItem
                  icon={<FaCommentAlt />}
                  title="New Comments"
                  description="Get notified when someone comments on your tickets."
                  enabled={
                    notifications.newComments
                  }
                  onClick={() =>
                    toggleNotification(
                      "newComments"
                    )
                  }
                />

              </section>
            )}

          </div>
        </div>
      </main>
    </div>
  );
};

// ==========================================
// NOTIFICATION COMPONENT
// ==========================================

const NotificationItem = ({
  icon,
  title,
  description,
  enabled,
  onClick,
}) => {
  return (
    <div className="notification-item">

      <div className="notification-left">

        <div className="notification-icon-box">
          {icon}
        </div>

        <div className="notification-text">
          <strong>{title}</strong>
          <span>{description}</span>
        </div>

      </div>

      <button
        className={
          enabled
            ? "toggle active"
            : "toggle"
        }
        onClick={onClick}
      >
        <span></span>
      </button>

    </div>
  );
};

export default Settings;