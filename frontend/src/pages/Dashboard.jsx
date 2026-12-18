import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import {
  FaHome,
  FaTicketAlt,
  FaUserFriends,
  FaUsers,
  FaChartBar,
  FaClipboardList,
  FaCog,
  FaSignOutAlt,
  FaPlus,
  FaClock,
  FaCheckCircle,
  FaExclamationCircle,
  FaBell,
  FaCheck,
  FaTimes,
  FaCommentAlt,
  FaUserCheck,
  FaInfoCircle,
} from "react-icons/fa";

import "./Dashboard.css";
import CreateTicketModal from "./CreateTicket";
import API from "../api/axios";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";


function Dashboard() {
  const [showCreateTicket, setShowCreateTicket] = useState(false);

  // ==========================================
  // TICKET STATES
  // ==========================================

  const [tickets, setTickets] = useState([]);
  const [ticketLoading, setTicketLoading] = useState(true);

  // ==========================================
  // NOTIFICATION STATES
  // ==========================================

  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notificationLoading, setNotificationLoading] = useState(false);

  const notificationRef = useRef(null);

  // ==========================================
  // GET LOGGED-IN USER
  // ==========================================

  const getLoggedInUser = () => {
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

  // ==========================================
  // TICKET DISPLAY HELPERS
  // ==========================================

  const formatStatus = (status) => {
    switch (status) {
      case "OPEN":
        return "Open";
      case "ASSIGNED":
        return "Assigned";
      case "IN_PROGRESS":
        return "In Progress";
      case "WAITING_FOR_CUSTOMER":
        return "Pending";
      case "RESOLVED":
        return "Resolved";
      case "CLOSED":
        return "Closed";
      default:
        return status || "Unknown";
    }
  };

  const formatPriority = (priority) => {
    switch (priority) {
      case "URGENT":
        return "Critical";
      case "HIGH":
        return "High";
      case "MEDIUM":
        return "Medium";
      case "LOW":
        return "Low";
      default:
        return priority || "Medium";
    }
  };

  const getPriorityClass = (priority) => {
    switch (priority) {
      case "URGENT":
        return "high";
      case "HIGH":
        return "high";
      case "MEDIUM":
        return "medium";
      case "LOW":
        return "low";
      default:
        return "medium";
    }
  };

  const getStatusClass = (status) => {
    switch (status) {
      case "OPEN":
      case "ASSIGNED":
        return "open";
      case "IN_PROGRESS":
        return "open";
      case "WAITING_FOR_CUSTOMER":
        return "pending";
      case "RESOLVED":
      case "CLOSED":
        return "resolved";
      default:
        return "open";
    }
  };

  // ==========================================
  // FETCH TICKETS FROM BACKEND
  // ==========================================

  const fetchTickets = async () => {
    try {
      setTicketLoading(true);

      const response = await API.get("/tickets");

      if (response.data.success) {
        setTickets(response.data.tickets || []);
      } else {
        setTickets([]);
      }
    } catch (error) {
      console.error("Failed to fetch tickets:", error);
      setTickets([]);
    } finally {
      setTicketLoading(false);
    }
  };

  // ==========================================
  // FETCH NOTIFICATIONS
  // ==========================================

  const fetchNotifications = async () => {
    try {
      const user = getLoggedInUser();

      if (!user?.id) {
        console.log("No logged-in user found");
        return;
      }

      setNotificationLoading(true);

      const response = await API.get(
        `/notifications?userId=${user.id}`
      );

      if (response.data.success) {
        setNotifications(response.data.notifications || []);
        setUnreadCount(response.data.unreadCount || 0);
      }
    } catch (error) {
      console.error(
        "Failed to fetch notifications:",
        error
      );
    } finally {
      setNotificationLoading(false);
    }
  };

  // ==========================================
  // LOAD DASHBOARD DATA
  // ==========================================

  useEffect(() => {
    fetchTickets();
    fetchNotifications();
  }, []);

  // ==========================================
  // CLOSE NOTIFICATION DROPDOWN
  // WHEN CLICKING OUTSIDE
  // ==========================================

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        notificationRef.current &&
        !notificationRef.current.contains(event.target)
      ) {
        setShowNotifications(false);
      }
    };

    document.addEventListener(
      "mousedown",
      handleClickOutside
    );

    return () => {
      document.removeEventListener(
        "mousedown",
        handleClickOutside
      );
    };
  }, []);

  // ==========================================
  // TOGGLE NOTIFICATIONS
  // ==========================================

  const handleNotificationClick = () => {
    setShowNotifications((previous) => !previous);

    if (!showNotifications) {
      fetchNotifications();
    }
  };

  // ==========================================
  // MARK ONE NOTIFICATION AS READ
  // ==========================================

  const markAsRead = async (notificationId) => {
    try {
      await API.put(
        `/notifications/${notificationId}/read`
      );

      setNotifications((previous) =>
        previous.map((notification) =>
          notification.id === notificationId
            ? {
                ...notification,
                isRead: true,
              }
            : notification
        )
      );

      setUnreadCount((previous) =>
        Math.max(previous - 1, 0)
      );
    } catch (error) {
      console.error(
        "Failed to mark notification as read:",
        error
      );
    }
  };

  // ==========================================
  // MARK ALL AS READ
  // ==========================================

  const markAllAsRead = async () => {
    try {
      const user = getLoggedInUser();

      if (!user?.id) {
        return;
      }

      await API.put("/notifications/read-all", {
        userId: user.id,
      });

      setNotifications((previous) =>
        previous.map((notification) => ({
          ...notification,
          isRead: true,
        }))
      );

      setUnreadCount(0);
    } catch (error) {
      console.error(
        "Failed to mark all notifications as read:",
        error
      );
    }
  };

  // ==========================================
  // NOTIFICATION ICON
  // ==========================================

  const getNotificationIcon = (type) => {
    switch (type) {
      case "TICKET_CREATED":
        return <FaTicketAlt />;

      case "TICKET_ASSIGNED":
        return <FaUserCheck />;

      case "COMMENT_ADDED":
        return <FaCommentAlt />;

      case "STATUS_CHANGED":
        return <FaInfoCircle />;

      case "SLA_WARNING":
      case "SLA_BREACHED":
        return <FaExclamationCircle />;

      case "TICKET_RESOLVED":
        return <FaCheckCircle />;

      default:
        return <FaBell />;
    }
  };

  // ==========================================
  // NOTIFICATION TIME
  // ==========================================

  const formatNotificationTime = (date) => {
    if (!date) {
      return "";
    }

    const notificationDate = new Date(date);
    const now = new Date();

    const difference = Math.floor(
      (now - notificationDate) / 1000
    );

    if (difference < 60) {
      return "Just now";
    }

    if (difference < 3600) {
      return `${Math.floor(difference / 60)} min ago`;
    }

    if (difference < 86400) {
      return `${Math.floor(difference / 3600)} hr ago`;
    }

    if (difference < 604800) {
      return `${Math.floor(difference / 86400)} day ago`;
    }

    return notificationDate.toLocaleDateString();
  };

  // ==========================================
  // DASHBOARD STATISTICS
  // ==========================================

  const totalTickets = tickets.length;

  const openTickets = tickets.filter(
    (ticket) =>
      ticket.status === "OPEN" ||
      ticket.status === "ASSIGNED" ||
      ticket.status === "IN_PROGRESS"
  ).length;

  const pendingTickets = tickets.filter(
    (ticket) =>
      ticket.status === "WAITING_FOR_CUSTOMER"
  ).length;

  const resolvedTickets = tickets.filter(
    (ticket) =>
      ticket.status === "RESOLVED" ||
      ticket.status === "CLOSED"
  ).length;

  // Show newest four tickets
  const recentTickets = tickets.slice(0, 4);

  return (
    <div className="dashboard">

      <Sidebar />

      {/* ==========================================
          MAIN CONTENT
      ========================================== */}

      <main className="main-content">

        {/* ==========================================
            TOP BAR
        ========================================== */}

        <header className="topbar">

          <div>
            <h1>Dashboard</h1>

            <p>
              Welcome back! Here's your support overview.
            </p>
          </div>

          <div className="topbar-right">
            <Navbar />

          <div className="legacy-dashboard-actions">

            {/* =====================================
                NOTIFICATION
            ===================================== */}

            <div
              className="notification-wrapper"
              ref={notificationRef}
            >

              <button
                className="notification-button"
                onClick={handleNotificationClick}
                aria-label="Notifications"
              >

                <FaBell />

                {unreadCount > 0 && (
                  <span className="notification-badge">
                    {unreadCount > 99
                      ? "99+"
                      : unreadCount}
                  </span>
                )}

              </button>

              {showNotifications && (

                <div className="notification-dropdown">

                  <div className="notification-header">

                    <div>
                      <h3>Notifications</h3>

                      <span>
                        {unreadCount > 0
                          ? `${unreadCount} unread`
                          : "All caught up"}
                      </span>
                    </div>

                    <button
                      className="notification-close"
                      onClick={() =>
                        setShowNotifications(false)
                      }
                      aria-label="Close notifications"
                    >
                      <FaTimes />
                    </button>

                  </div>

                  {notifications.length > 0 &&
                    unreadCount > 0 && (

                      <div className="notification-actions">

                        <button
                          onClick={markAllAsRead}
                        >
                          <FaCheck />
                          Mark all as read
                        </button>

                      </div>

                    )}

                  <div className="notification-list">

                    {notificationLoading ? (

                      <div className="notification-empty">

                        <p>
                          Loading notifications...
                        </p>

                      </div>

                    ) : notifications.length === 0 ? (

                      <div className="notification-empty">

                        <FaBell />

                        <h4>
                          No notifications
                        </h4>

                        <p>
                          You're all caught up!
                        </p>

                      </div>

                    ) : (

                      notifications.map(
                        (notification) => (

                          <div
                            key={notification.id}
                            className={`notification-item ${
                              notification.isRead
                                ? "read"
                                : "unread"
                            }`}
                            onClick={() => {
                              if (
                                !notification.isRead
                              ) {
                                markAsRead(
                                  notification.id
                                );
                              }
                            }}
                          >

                            <div className="notification-item-icon">

                              {getNotificationIcon(
                                notification.type
                              )}

                            </div>

                            <div className="notification-content">

                              <div className="notification-title-row">

                                <h4>
                                  {notification.title}
                                </h4>

                                {!notification.isRead && (
                                  <span className="unread-dot"></span>
                                )}

                              </div>

                              <p>
                                {notification.message}
                              </p>

                              {notification.ticket && (

                                <small>
                                  {notification.ticket.ticketNumber}
                                  {" — "}
                                  {notification.ticket.subject}
                                </small>

                              )}

                              <span className="notification-time">

                                {formatNotificationTime(
                                  notification.createdAt
                                )}

                              </span>

                            </div>

                          </div>

                        )
                      )

                    )}

                  </div>

                </div>

              )}

            </div>

            {/* =====================================
                PROFILE
            ===================================== */}

            <Link
              to="/settings"
              className="profile"
              aria-label="Open profile settings"
            >

              <div className="profile-avatar">
                {getLoggedInUser()?.name?.trim().charAt(0).toUpperCase() || "U"}
              </div>

              <div>

                <strong>
                  Customer Support
                </strong>

                <span>
                  Support Manager
                </span>

              </div>

            </Link>

          </div>

          </div>

        </header>

        {/* ==========================================
            QUICK ACTIONS
        ========================================== */}

        <section className="quick-actions">

          <Link
            to="/tickets"
            className="action-card"
          >

            <div className="action-icon ticket-icon">
              <FaTicketAlt />
            </div>

            <div>

              <h3>
                Ticket Management
              </h3>

              <p>
                View and manage support tickets
              </p>

            </div>

          </Link>

          <Link
            to="/ticket-assignment" 
            className="action-card"
          >

            <div className="action-icon assignment-icon">
              <FaClipboardList />
            </div>

            <div>

              <h3>
                Ticket Assignment
              </h3>

              <p>
                Assign tickets to support agents
              </p>

            </div>

          </Link>

          <button
            className="create-ticket"
            onClick={() =>
              setShowCreateTicket(true)
            }
          >

            <FaPlus />

            <span>
              Create Ticket
            </span>

          </button>

        </section>

        {/* ==========================================
            STATISTICS
        ========================================== */}

        <section className="stats-grid">

          <div className="stat-card">

            <div>

              <span>
                Total Tickets
              </span>

              <h2>
                {ticketLoading ? "..." : totalTickets}
              </h2>

              <small>
                All support tickets
              </small>

            </div>

            <div className="stat-icon blue">
              <FaTicketAlt />
            </div>

          </div>

          <div className="stat-card">

            <div>

              <span>
                Open Tickets
              </span>

              <h2>
                {ticketLoading ? "..." : openTickets}
              </h2>

              <small>
                Active support tickets
              </small>

            </div>

            <div className="stat-icon orange">
              <FaExclamationCircle />
            </div>

          </div>

          <div className="stat-card">

            <div>

              <span>
                Pending Tickets
              </span>

              <h2>
                {ticketLoading ? "..." : pendingTickets}
              </h2>

              <small>
                Waiting for customer response
              </small>

            </div>

            <div className="stat-icon yellow">
              <FaClock />
            </div>

          </div>

          <div className="stat-card">

            <div>

              <span>
                Resolved Tickets
              </span>

              <h2>
                {ticketLoading ? "..." : resolvedTickets}
              </h2>

              <small>
                Successfully resolved
              </small>

            </div>

            <div className="stat-icon green">
              <FaCheckCircle />
            </div>

          </div>

        </section>

        {/* ==========================================
            RECENT TICKETS
        ========================================== */}

        <section className="content-card">

          <div className="section-header">

            <div>

              <h2>
                Recent Tickets
              </h2>

              <p>
                Latest customer support requests
              </p>

            </div>

            <Link
              to="/tickets"
              className="view-all"
            >
              View All
            </Link>

          </div>

          <div className="table-container">

            <table>

              <thead>

                <tr>

                  <th>Ticket ID</th>
                  <th>Customer</th>
                  <th>Subject</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Assigned To</th>

                </tr>

              </thead>

              <tbody>

                {ticketLoading ? (

                  <tr>
                    <td
                      colSpan="6"
                      style={{
                        textAlign: "center",
                        padding: "30px",
                      }}
                    >
                      Loading tickets...
                    </td>
                  </tr>

                ) : recentTickets.length === 0 ? (

                  <tr>
                    <td
                      colSpan="6"
                      style={{
                        textAlign: "center",
                        padding: "30px",
                      }}
                    >
                      No tickets found
                    </td>
                  </tr>

                ) : (

                  recentTickets.map((ticket) => (

                    <tr key={ticket.id}>

                      <td>
                        #{ticket.ticketNumber}
                      </td>

                      <td>
                        {ticket.customer?.name || "Unknown"}
                      </td>

                      <td>
                        {ticket.subject}
                      </td>

                      <td>

                        <span
                          className={`priority ${getPriorityClass(
                            ticket.priority
                          )}`}
                        >
                          {formatPriority(ticket.priority)}
                        </span>

                      </td>

                      <td>

                        <span
                          className={`status ${getStatusClass(
                            ticket.status
                          )}`}
                        >
                          {formatStatus(ticket.status)}
                        </span>

                      </td>

                      <td>
                        {ticket.assignedAgent?.name ||
                          "Unassigned"}
                      </td>

                    </tr>

                  ))

                )}

              </tbody>

            </table>

          </div>

        </section>

      </main>

      {/* ==========================================
          CREATE TICKET MODAL
      ========================================== */}

      <CreateTicketModal
        isOpen={showCreateTicket}
        onClose={() =>
          setShowCreateTicket(false)
        }
        onCreate={() => {
          setShowCreateTicket(false);
          fetchTickets();
          fetchNotifications();
        }}
      />

    </div>
  );
}

export default Dashboard;
