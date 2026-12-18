import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";

import {
  FaHome,
  FaTicketAlt,
  FaBell,
  FaClipboardList,
  FaUserFriends,
  FaUsers,
  FaChartBar,
  FaCog,
  FaSignOutAlt,
  FaSearch,
  FaCheckCircle,
  FaClock,
  FaExclamationCircle,
  FaInfoCircle,
  FaUserCheck,
  FaCheckDouble,
} from "react-icons/fa";

import API from "../api/axios";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";

import "./Notifications.css";

const Notifications = () => {
  const [notifications, setNotifications] = useState([]);

  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");

  const [filter, setFilter] = useState("ALL");

  const [unreadCount, setUnreadCount] = useState(0);

  const [errorMessage, setErrorMessage] = useState("");

  const [successMessage, setSuccessMessage] = useState("");

  // ---------------------------------------
  // GET CURRENT USER
  // ---------------------------------------

  const getCurrentUser = () => {
    try {
      const storedUser =
        localStorage.getItem("user") ||
        sessionStorage.getItem("user");

      if (!storedUser) {
        return null;
      }

      return JSON.parse(storedUser);
    } catch (error) {
      console.error("User data error:", error);
      return null;
    }
  };

  // ---------------------------------------
  // FETCH NOTIFICATIONS
  // ---------------------------------------

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      setErrorMessage("");

      const user = getCurrentUser();

      if (!user?.id) {
        setNotifications([]);
        setUnreadCount(0);
        setLoading(false);
        return;
      }

      const response = await API.get(
        `/notifications?userId=${user.id}`
      );

      setNotifications(
        response.data.notifications || []
      );

      setUnreadCount(
        response.data.unreadCount || 0
      );

    } catch (error) {
      console.error(
        "Failed to fetch notifications:",
        error
      );

      setErrorMessage(
        error.response?.data?.message ||
          "Failed to load notifications."
      );
    } finally {
      setLoading(false);
    }
  };

  // ---------------------------------------
  // INITIAL LOAD
  // ---------------------------------------

  useEffect(() => {
    fetchNotifications();
  }, []);

  // ---------------------------------------
  // MARK ONE AS READ
  // ---------------------------------------

  const markAsRead = async (notificationId) => {
    try {
      await API.put(
        `/notifications/${notificationId}/read`
      );

      setNotifications((previousNotifications) =>
        previousNotifications.map(
          (notification) =>
            notification.id === notificationId
              ? {
                  ...notification,
                  isRead: true,
                }
              : notification
        )
      );

      setUnreadCount((previousCount) =>
        Math.max(previousCount - 1, 0)
      );

      showSuccess("Notification marked as read.");

    } catch (error) {
      console.error(
        "Mark notification error:",
        error
      );

      setErrorMessage(
        error.response?.data?.message ||
          "Failed to mark notification as read."
      );
    }
  };

  // ---------------------------------------
  // MARK ALL AS READ
  // ---------------------------------------

  const markAllAsRead = async () => {
    try {
      const user = getCurrentUser();

      if (!user?.id) {
        return;
      }

      await API.put("/notifications/read-all", {
        userId: user.id,
      });

      setNotifications((previousNotifications) =>
        previousNotifications.map(
          (notification) => ({
            ...notification,
            isRead: true,
          })
        )
      );

      setUnreadCount(0);

      showSuccess(
        "All notifications marked as read."
      );

    } catch (error) {
      console.error(
        "Mark all notifications error:",
        error
      );

      setErrorMessage(
        error.response?.data?.message ||
          "Failed to mark notifications as read."
      );
    }
  };

  // ---------------------------------------
  // SUCCESS MESSAGE
  // ---------------------------------------

  const showSuccess = (message) => {
    setSuccessMessage(message);

    setTimeout(() => {
      setSuccessMessage("");
    }, 4000);
  };

  // ---------------------------------------
  // FORMAT NOTIFICATION TYPE
  // ---------------------------------------

  const getNotificationTitle = (notification) => {
    if (notification.title) {
      return notification.title;
    }

    switch (notification.type) {
      case "TICKET_CREATED":
        return "New Ticket Created";

      case "TICKET_ASSIGNED":
        return "Ticket Assigned";

      case "COMMENT_ADDED":
        return "New Comment";

      case "STATUS_CHANGED":
        return "Ticket Status Changed";

      case "SLA_WARNING":
        return "SLA Warning";

      case "SLA_BREACHED":
        return "SLA Breached";

      case "TICKET_RESOLVED":
        return "Ticket Resolved";

      default:
        return "Notification";
    }
  };

  // ---------------------------------------
  // NOTIFICATION ICON
  // ---------------------------------------

  const getNotificationIcon = (type) => {
    switch (type) {
      case "TICKET_CREATED":
        return <FaTicketAlt />;

      case "TICKET_ASSIGNED":
        return <FaUserCheck />;

      case "COMMENT_ADDED":
        return <FaInfoCircle />;

      case "STATUS_CHANGED":
        return <FaClock />;

      case "SLA_WARNING":
        return <FaExclamationCircle />;

      case "SLA_BREACHED":
        return <FaExclamationCircle />;

      case "TICKET_RESOLVED":
        return <FaCheckCircle />;

      default:
        return <FaBell />;
    }
  };

  // ---------------------------------------
  // NOTIFICATION CLASS
  // ---------------------------------------

  const getNotificationClass = (type) => {
    switch (type) {
      case "TICKET_CREATED":
        return "blue";

      case "TICKET_ASSIGNED":
        return "purple";

      case "COMMENT_ADDED":
        return "cyan";

      case "STATUS_CHANGED":
        return "orange";

      case "SLA_WARNING":
        return "yellow";

      case "SLA_BREACHED":
        return "red";

      case "TICKET_RESOLVED":
        return "green";

      default:
        return "blue";
    }
  };

  // ---------------------------------------
  // TIME FORMAT
  // ---------------------------------------

  const formatDate = (date) => {
    if (!date) {
      return "";
    }

    const notificationDate = new Date(date);

    return notificationDate.toLocaleString(
      "en-IN",
      {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }
    );
  };

  // ---------------------------------------
  // FILTER NOTIFICATIONS
  // ---------------------------------------

  const filteredNotifications = useMemo(() => {
    const searchText = search
      .toLowerCase()
      .trim();

    return notifications.filter(
      (notification) => {
        const matchesSearch =
          !searchText ||
          notification.title
            ?.toLowerCase()
            .includes(searchText) ||
          notification.message
            ?.toLowerCase()
            .includes(searchText) ||
          notification.ticket?.ticketNumber
            ?.toLowerCase()
            .includes(searchText) ||
          notification.ticket?.subject
            ?.toLowerCase()
            .includes(searchText);

        const matchesFilter =
          filter === "ALL" ||
          (filter === "UNREAD" &&
            !notification.isRead) ||
          (filter === "READ" &&
            notification.isRead);

        return (
          matchesSearch &&
          matchesFilter
        );
      }
    );
  }, [
    notifications,
    search,
    filter,
  ]);

  // ---------------------------------------
  // STATISTICS
  // ---------------------------------------

  const totalNotifications =
    notifications.length;

  const readCount =
    notifications.filter(
      (notification) =>
        notification.isRead
    ).length;

  // ---------------------------------------
  // RENDER
  // ---------------------------------------

  return (
    <div className="notification-layout">

      <Sidebar />

      {/* =====================================
          MAIN CONTENT
      ===================================== */}

      <main className="notification-main">

        {/* HEADER */}

        <header className="notification-page-header">

          <div>

            <h1>
              Notifications
            </h1>

            <p>
              Stay updated with your support activity
            </p>

          </div>

          <Navbar />

        </header>

        {/* =====================================
            STAT CARDS
        ===================================== */}

        <section className="notification-stats">

          <div className="notification-stat-card">

            <div className="notification-stat-icon blue">
              <FaBell />
            </div>

            <div>

              <span>
                Total Notifications
              </span>

              <h2>
                {loading
                  ? "..."
                  : totalNotifications}
              </h2>

              <small>
                All notifications
              </small>

            </div>

          </div>

          <div className="notification-stat-card">

            <div className="notification-stat-icon orange">
              <FaClock />
            </div>

            <div>

              <span>
                Unread
              </span>

              <h2>
                {loading
                  ? "..."
                  : unreadCount}
              </h2>

              <small>
                Need your attention
              </small>

            </div>

          </div>

          <div className="notification-stat-card">

            <div className="notification-stat-icon green">
              <FaCheckCircle />
            </div>

            <div>

              <span>
                Read
              </span>

              <h2>
                {loading
                  ? "..."
                  : readCount}
              </h2>

              <small>
                Already reviewed
              </small>

            </div>

          </div>

          <div className="notification-stat-card">

            <div className="notification-stat-icon purple">
              <FaCheckDouble />
            </div>

            <div>

              <span>
                Pending Review
              </span>

              <h2>
                {loading
                  ? "..."
                  : unreadCount}
              </h2>

              <small>
                Notifications to review
              </small>

            </div>

          </div>

        </section>

        {/* =====================================
            SECTION HEADING
        ===================================== */}

        <div className="notification-section-heading">

          <div>

            <h2>
              All Notifications
            </h2>

            <p>
              {filteredNotifications.length}{" "}
              {filteredNotifications.length === 1
                ? "notification"
                : "notifications"}{" "}
              found
            </p>

          </div>

          {unreadCount > 0 && (
            <button
              className="notification-mark-all"
              onClick={markAllAsRead}
            >
              <FaCheckDouble />
              Mark all as read
            </button>
          )}

        </div>

        {/* =====================================
            NOTIFICATION CARD
        ===================================== */}

        <section className="notification-card">

          {/* SEARCH + FILTER */}

          <div className="notification-search-row">

            <div className="notification-search">

              <FaSearch />

              <input
                type="text"
                placeholder="Search notifications..."
                value={search}
                onChange={(event) =>
                  setSearch(event.target.value)
                }
              />

            </div>

            <div className="notification-filter-buttons">

              <button
                className={
                  filter === "ALL"
                    ? "notification-filter active"
                    : "notification-filter"
                }
                onClick={() =>
                  setFilter("ALL")
                }
              >
                All
              </button>

              <button
                className={
                  filter === "UNREAD"
                    ? "notification-filter active"
                    : "notification-filter"
                }
                onClick={() =>
                  setFilter("UNREAD")
                }
              >
                Unread
              </button>

              <button
                className={
                  filter === "READ"
                    ? "notification-filter active"
                    : "notification-filter"
                }
                onClick={() =>
                  setFilter("READ")
                }
              >
                Read
              </button>

            </div>

          </div>

          {/* SUCCESS */}

          {successMessage && (
            <div className="notification-success">
              <FaCheckCircle />
              {successMessage}
            </div>
          )}

          {/* ERROR */}

          {errorMessage && (
            <div className="notification-error">
              <FaExclamationCircle />
              {errorMessage}
            </div>
          )}

          {/* CONTENT */}

          <div className="notification-list">

            {loading ? (

              <div className="notification-loading">
                Loading notifications...
              </div>

            ) : filteredNotifications.length === 0 ? (

              <div className="notification-empty">

                <div className="notification-empty-icon">
                  <FaBell />
                </div>

                <h3>
                  No notifications
                </h3>

                <p>
                  You do not have any notifications yet.
                </p>

              </div>

            ) : (

              filteredNotifications.map(
                (notification) => (

                  <div
                    key={notification.id}
                    className={
                      notification.isRead
                        ? "notification-item"
                        : "notification-item unread"
                    }
                  >

                    {/* ICON */}

                    <div
                      className={`notification-item-icon ${getNotificationClass(
                        notification.type
                      )}`}
                    >
                      {getNotificationIcon(
                        notification.type
                      )}
                    </div>

                    {/* CONTENT */}

                    <div className="notification-item-content">

                      <div className="notification-item-top">

                        <h3>
                          {getNotificationTitle(
                            notification
                          )}
                        </h3>

                        {!notification.isRead && (
                          <span className="notification-unread-dot">
                            New
                          </span>
                        )}

                      </div>

                      <p>
                        {notification.message}
                      </p>

                      {notification.ticket && (
                        <div className="notification-ticket-info">

                          <FaTicketAlt />

                          <span>
                            {notification.ticket.ticketNumber}
                          </span>

                          <span>
                            {notification.ticket.subject}
                          </span>

                        </div>
                      )}

                      <span className="notification-time">
                        {formatDate(
                          notification.createdAt
                        )}
                      </span>

                    </div>

                    {/* ACTION */}

                    <div className="notification-item-action">

                      {!notification.isRead ? (

                        <button
                          onClick={() =>
                            markAsRead(
                              notification.id
                            )
                          }
                        >
                          <FaCheckCircle />
                          Mark as read
                        </button>

                      ) : (

                        <span className="notification-read-label">
                          <FaCheckCircle />
                          Read
                        </span>

                      )}

                    </div>

                  </div>

                )
              )

            )}

          </div>

        </section>

      </main>

    </div>
  );
};

export default Notifications;