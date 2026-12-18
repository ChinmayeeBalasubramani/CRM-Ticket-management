import {
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import {
  FaBell,
  FaChartLine,
  FaCheckCircle,
  FaChevronLeft,
  FaChevronRight,
  FaClock,
  FaCog,
  FaEdit,
  FaExclamationCircle,
  FaFilter,
  FaHeadset,
  FaPlus,
  FaSearch,
  FaSignOutAlt,
  FaTicketAlt,
  FaTimes,
  FaTrash,
  FaUserFriends,
  FaUsers,
  FaEye,
  FaInbox,
} from "react-icons/fa";

import { Link, useNavigate } from "react-router-dom";

import "./TicketManagement.css";
import CreateTicketModal from "./CreateTicket";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";

import API from "../api/axios";


// ======================================================
// HELPER FUNCTIONS
// ======================================================

const convertStatus = (status) => {
  const statusMap = {
    OPEN: "Open",
    ASSIGNED: "Assigned",
    IN_PROGRESS: "In Progress",
    WAITING_FOR_CUSTOMER: "Pending",
    RESOLVED: "Resolved",
    CLOSED: "Closed",
  };

  return statusMap[status] || status || "Open";
};


const convertPriority = (priority) => {
  const priorityMap = {
    LOW: "Low",
    MEDIUM: "Medium",
    HIGH: "High",
    URGENT: "Critical",
  };

  return priorityMap[priority] || priority || "Medium";
};


// ======================================================
// FORMAT DATE
// ======================================================

const formatDate = (date) => {
  if (!date) {
    return "—";
  }

  const value = new Date(date);

  if (Number.isNaN(value.getTime())) {
    return "—";
  }

  return value.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};


// ======================================================
// FORMAT UPDATED TIME
// ======================================================

const formatUpdatedTime = (date) => {
  if (!date) {
    return "—";
  }

  const created = new Date(date);

  if (Number.isNaN(created.getTime())) {
    return "—";
  }

  const now = new Date();

  const difference = Math.floor(
    (now.getTime() - created.getTime()) / 1000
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
    return `${Math.floor(difference / 86400)} days ago`;
  }

  return formatDate(date);
};


// ======================================================
// SLA DISPLAY
// ======================================================

const getSlaInformation = (ticket) => {
  if (ticket.status === "RESOLVED") {
    return {
      sla: "Completed",
      slaStatus: "success",
    };
  }

  if (ticket.status === "CLOSED") {
    return {
      sla: "Closed",
      slaStatus: "success",
    };
  }

  const priority = ticket.priority;

  if (priority === "URGENT") {
    return {
      sla: "1 hour",
      slaStatus: "danger",
    };
  }

  if (priority === "HIGH") {
    return {
      sla: "4 hours",
      slaStatus: "warning",
    };
  }

  if (priority === "MEDIUM") {
    return {
      sla: "8 hours",
      slaStatus: "normal",
    };
  }

  return {
    sla: "2 business days",
    slaStatus: "normal",
  };
};


// ======================================================
// CONVERT BACKEND TICKET TO FRONTEND FORMAT
// ======================================================

const normalizeTicket = (ticket) => {
  const slaInformation = getSlaInformation(ticket);

  const customerName =
    ticket.customer?.name ||
    "Unknown Customer";

  const customerEmail =
    ticket.customer?.email ||
    "Not provided";

  const agentName =
    ticket.assignedAgent?.name ||
    "Unassigned";

  const priority =
    convertPriority(ticket.priority);

  const status =
    convertStatus(ticket.status);

  return {
    // IMPORTANT:
    // Real database ID
    backendId: ticket.id,

    // Display ticket number
    id:
      ticket.ticketNumber ||
      `TKT-${ticket.id}`,

    subject:
      ticket.subject || "",

    description:
      ticket.description || "",

    customer:
      customerName,

    email:
      customerEmail,

    category:
      ticket.category || "General",

    priority,

    status,

    agent:
      agentName,

    sla:
      slaInformation.sla,

    slaStatus:
      slaInformation.slaStatus,

    created:
      formatDate(ticket.createdAt),

    updated:
      formatUpdatedTime(ticket.updatedAt),

    createdAt:
      ticket.createdAt,

    updatedAt:
      ticket.updatedAt,

    projectDetails:
      ticket.category
        ? `Category: ${ticket.category}`
        : "No additional project details provided.",

    // Keep the original backend ticket
    // in case we need it later.
    backendTicket: ticket,
  };
};


// ======================================================
// COMPONENT
// ======================================================

function TicketManagement() {
  const navigate = useNavigate();


  // ====================================================
  // TICKET STATES
  // ====================================================

  const [tickets, setTickets] =
    useState([]);

  const [ticketLoading, setTicketLoading] =
    useState(true);

  const [ticketError, setTicketError] =
    useState("");


  const [searchTerm, setSearchTerm] =
    useState("");

  const [statusFilter, setStatusFilter] =
    useState("All Status");

  const [priorityFilter, setPriorityFilter] =
    useState("All Priority");

  const [categoryFilter, setCategoryFilter] =
    useState("All Categories");


  const [selectedTicket, setSelectedTicket] =
    useState(null);

    // ====================================================
// COMMENT STATES
// ====================================================

const [comments, setComments] = useState([]);
const [commentMessage, setCommentMessage] = useState("");
const [commentLoading, setCommentLoading] = useState(false);
const [commentSubmitting, setCommentSubmitting] = useState(false);

    const [editTicket, setEditTicket] = useState(null);

const [editForm, setEditForm] = useState({
  subject: "",
  description: "",
  category: "",
  status: "OPEN",
  priority: "MEDIUM",
});

const [editLoading, setEditLoading] = useState(false);


  const [showDeleteModal, setShowDeleteModal] =
    useState(false);

  const [ticketToDelete, setTicketToDelete] =
    useState(null);


  const [currentPage, setCurrentPage] =
    useState(1);


  const [showCreateTicket, setShowCreateTicket] =
    useState(false);


  const [successMessage, setSuccessMessage] =
    useState("");


  const [deleteLoading, setDeleteLoading] =
    useState(false);


  // ====================================================
  // NOTIFICATION STATES
  // ====================================================

  const [showNotifications, setShowNotifications] =
    useState(false);

  const [notifications, setNotifications] =
    useState([]);

  const [unreadCount, setUnreadCount] =
    useState(0);

  const [notificationLoading, setNotificationLoading] =
    useState(false);


  // ====================================================
  // PROFILE STATE
  // ====================================================

  const [showProfileMenu, setShowProfileMenu] =
    useState(false);


  // ====================================================
  // REFS
  // ====================================================

  const notificationRef =
    useRef(null);

  const profileRef =
    useRef(null);


  // ====================================================
  // PAGINATION
  // ====================================================

  const ticketsPerPage = 6;


  // ====================================================
  // GET LOGGED-IN USER
  // ====================================================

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
      console.error(
        "User data error:",
        error
      );

      return null;
    }
  };


  // ====================================================
  // FETCH TICKETS FROM BACKEND
  // ====================================================

  const fetchTickets = async () => {
    try {
      setTicketLoading(true);
      setTicketError("");

      const response =
        await API.get("/tickets");

      const backendTickets =
        response.data?.tickets || [];

      const formattedTickets =
        backendTickets.map(
          normalizeTicket
        );

      setTickets(formattedTickets);

    } catch (error) {
      console.error(
        "Failed to fetch tickets:",
        error
      );

      setTicketError(
        error.response?.data?.message ||
          "Failed to load tickets from the backend."
      );

      setTickets([]);

    } finally {
      setTicketLoading(false);
    }
  };

// ====================================================
// FETCH COMMENTS
// ====================================================

const fetchComments = async (ticketId) => {
  if (!ticketId) {
    return;
  }

  try {
    setCommentLoading(true);

    const response = await API.get(
      `/comments/ticket/${ticketId}`
    );

    setComments(response.data?.comments || []);
  } catch (error) {
    console.error("Failed to fetch comments:", error);
    setComments([]);
  } finally {
    setCommentLoading(false);
  }
};


// ====================================================
// ADD COMMENT
// ====================================================

const handleAddComment = async (event) => {
  event.preventDefault();

  if (!selectedTicket || !commentMessage.trim()) {
    return;
  }

  try {
    setCommentSubmitting(true);

    const response = await API.post(
      `/comments/ticket/${selectedTicket.backendId}`,
      {
        message: commentMessage.trim(),
      }
    );

    const newComment = response.data?.comment;

    if (newComment) {
      setComments((previous) => [
        ...previous,
        newComment,
      ]);
    }

    setCommentMessage("");

  } catch (error) {
    console.error("Add comment error:", error);

    alert(
      error.response?.data?.message ||
        "Failed to add comment."
    );
  } finally {
    setCommentSubmitting(false);
  }
};


  // ====================================================
  // LOAD TICKETS WHEN PAGE OPENS
  // ====================================================

  useEffect(() => {
    fetchTickets();
  }, []);


  // ====================================================
  // FETCH NOTIFICATIONS
  // ====================================================

  const fetchNotifications = async () => {
    const user =
      getLoggedInUser();

    if (!user) {
      return;
    }

    try {
      setNotificationLoading(true);

      const response =
        await API.get(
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

    } finally {
      setNotificationLoading(false);
    }
  };


  // ====================================================
  // LOAD NOTIFICATIONS
  // ====================================================

  useEffect(() => {
    fetchNotifications();
  }, []);


  // ====================================================
  // CLOSE DROPDOWNS
  // ====================================================

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (
        notificationRef.current &&
        !notificationRef.current.contains(
          event.target
        )
      ) {
        setShowNotifications(false);
      }

      if (
        profileRef.current &&
        !profileRef.current.contains(
          event.target
        )
      ) {
        setShowProfileMenu(false);
      }
    };

    document.addEventListener(
      "mousedown",
      handleOutsideClick
    );

    return () => {
      document.removeEventListener(
        "mousedown",
        handleOutsideClick
      );
    };
  }, []);


  // ====================================================
  // NOTIFICATION BUTTON
  // ====================================================

  const handleNotificationClick = () => {
    setShowProfileMenu(false);

    setShowNotifications(
      (previous) => !previous
    );

    fetchNotifications();
  };


  // ====================================================
  // MARK ONE NOTIFICATION AS READ
  // ====================================================

  const markNotificationAsRead =
    async (notificationId) => {
      try {
        await API.put(
          `/notifications/${notificationId}/read`
        );

        setNotifications(
          (previous) =>
            previous.map(
              (notification) => {
                if (
                  notification.id ===
                  notificationId
                ) {
                  return {
                    ...notification,
                    isRead: true,
                  };
                }

                return notification;
              }
            )
        );

        setUnreadCount(
          (previous) =>
            Math.max(previous - 1, 0)
        );

      } catch (error) {
        console.error(
          "Failed to mark notification:",
          error
        );
      }
    };


  // ====================================================
  // MARK ALL NOTIFICATIONS AS READ
  // ====================================================

  const markAllNotificationsAsRead =
    async () => {
      const user =
        getLoggedInUser();

      if (!user) {
        return;
      }

      try {
        await API.put(
          "/notifications/read-all",
          {
            userId: user.id,
          }
        );

        setNotifications(
          (previous) =>
            previous.map(
              (notification) => ({
                ...notification,
                isRead: true,
              })
            )
        );

        setUnreadCount(0);

      } catch (error) {
        console.error(
          "Failed to mark all notifications:",
          error
        );
      }
    };


  // ====================================================
  // NOTIFICATION TIME
  // ====================================================

  const formatNotificationTime =
    (date) => {
      const created =
        new Date(date);

      const now =
        new Date();

      const difference =
        Math.floor(
          (
            now.getTime() -
            created.getTime()
          ) / 1000
        );

      if (difference < 60) {
        return "Just now";
      }

      if (difference < 3600) {
        return `${Math.floor(
          difference / 60
        )} min ago`;
      }

      if (difference < 86400) {
        return `${Math.floor(
          difference / 3600
        )} hr ago`;
      }

      return created.toLocaleDateString();
    };


  // ====================================================
  // FILTER TICKETS
  // ====================================================

  const filteredTickets =
    useMemo(() => {
      return tickets.filter(
        (ticket) => {
          const search =
            searchTerm
              .toLowerCase()
              .trim();

          const matchesSearch =
            ticket.id
              .toLowerCase()
              .includes(search) ||

            ticket.subject
              .toLowerCase()
              .includes(search) ||

            ticket.customer
              .toLowerCase()
              .includes(search) ||

            ticket.email
              .toLowerCase()
              .includes(search) ||

            ticket.agent
              .toLowerCase()
              .includes(search);

          const matchesStatus =
            statusFilter ===
              "All Status" ||
            ticket.status ===
              statusFilter;

          const matchesPriority =
            priorityFilter ===
              "All Priority" ||
            ticket.priority ===
              priorityFilter;

          const matchesCategory =
            categoryFilter ===
              "All Categories" ||
            ticket.category ===
              categoryFilter;

          return (
            matchesSearch &&
            matchesStatus &&
            matchesPriority &&
            matchesCategory
          );
        }
      );
    }, [
      tickets,
      searchTerm,
      statusFilter,
      priorityFilter,
      categoryFilter,
    ]);


  // ====================================================
  // PAGINATION
  // ====================================================

  const totalPages =
    Math.ceil(
      filteredTickets.length /
        ticketsPerPage
    );

  const startIndex =
    (currentPage - 1) *
    ticketsPerPage;

  const displayedTickets =
    filteredTickets.slice(
      startIndex,
      startIndex +
        ticketsPerPage
    );


  // ====================================================
  // RESET FILTERS
  // ====================================================

  const resetFilters = () => {
    setSearchTerm("");

    setStatusFilter(
      "All Status"
    );

    setPriorityFilter(
      "All Priority"
    );

    setCategoryFilter(
      "All Categories"
    );

    setCurrentPage(1);
  };


  // ====================================================
  // CREATE TICKET
  // ====================================================

  const handleTicketCreated =
    (createdBackendTicket) => {

      // The backend already returned
      // the complete ticket.

      const formattedTicket =
        normalizeTicket(
          createdBackendTicket
        );

      setTickets(
        (previousTickets) => [
          formattedTicket,
          ...previousTickets,
        ]
      );

      resetFilters();

      setSuccessMessage(
        `${formattedTicket.id} was created successfully.`
      );

      window.setTimeout(() => {
        setSuccessMessage("");
      }, 5000);
    };


  // ====================================================
  // OPEN EDIT MODAL
  // ====================================================

  const openEditModal = (ticket) => {
    const backendTicket = ticket.backendTicket;

    setEditTicket(ticket);

    setEditForm({
      subject: backendTicket?.subject || "",
      description: backendTicket?.description || "",
      category: backendTicket?.category || "General",
      status: backendTicket?.status || "OPEN",
      priority: backendTicket?.priority || "MEDIUM",
    });
  };


  // ====================================================
  // EDIT FORM CHANGE
  // ====================================================

  const handleEditChange = (event) => {
    const { name, value } = event.target;

    setEditForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };


  // ====================================================
  // UPDATE TICKET
  // ====================================================

  const handleUpdateTicket = async (event) => {
    event.preventDefault();

    if (!editTicket) {
      return;
    }

    try {
      setEditLoading(true);

      const response = await API.put(
        `/tickets/${editTicket.backendId}`,
        editForm
      );

      const updatedBackendTicket =
        response.data?.ticket;

      if (!updatedBackendTicket) {
        throw new Error("Updated ticket was not returned by the server.");
      }

      const updatedFrontendTicket =
        normalizeTicket(updatedBackendTicket);

      setTickets((previousTickets) =>
        previousTickets.map((ticket) =>
          ticket.backendId === editTicket.backendId
            ? updatedFrontendTicket
            : ticket
        )
      );

      if (selectedTicket?.backendId === editTicket.backendId) {
        setSelectedTicket(updatedFrontendTicket);
      }

      setEditTicket(null);

      setSuccessMessage(
        `${updatedFrontendTicket.id} updated successfully.`
      );

      window.setTimeout(() => {
        setSuccessMessage("");
      }, 5000);

    } catch (error) {
      console.error(
        "Update ticket error:",
        error
      );

      alert(
        error.response?.data?.message ||
          error.message ||
          "Failed to update ticket."
      );

    } finally {
      setEditLoading(false);
    }
  };


  // ====================================================
  // OPEN DELETE MODAL
  // ====================================================

  const openDeleteModal =
    (ticket) => {
      setTicketToDelete(ticket);
      setShowDeleteModal(true);
    };


  // ====================================================
  // DELETE TICKET FROM BACKEND
  // ====================================================

  const handleDelete =
    async () => {

      if (!ticketToDelete) {
        return;
      }

      try {
        setDeleteLoading(true);

        await API.delete(
          `/tickets/${ticketToDelete.backendId}`
        );

        setTickets(
          (previousTickets) =>
            previousTickets.filter(
              (ticket) =>
                ticket.backendId !==
                ticketToDelete.backendId
            )
        );

        if (
          selectedTicket?.backendId ===
          ticketToDelete.backendId
        ) {
          setSelectedTicket(null);
        }

        setShowDeleteModal(false);
        setTicketToDelete(null);

        setSuccessMessage(
          `${ticketToDelete.id} was deleted successfully.`
        );

        window.setTimeout(() => {
          setSuccessMessage("");
        }, 5000);

      } catch (error) {
        console.error(
          "Delete ticket error:",
          error
        );

        alert(
          error.response?.data?.message ||
            "Failed to delete ticket."
        );

      } finally {
        setDeleteLoading(false);
      }
    };


  // ====================================================
  // LOGOUT
  // ====================================================

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    sessionStorage.removeItem("token");
    sessionStorage.removeItem("user");

    setShowProfileMenu(false);

    window.location.replace("/login");
  };


  // ====================================================
  // RETURN
  // ====================================================

  return (
    <div className="ticket-page">

      <Sidebar />


      {/* =================================================
          MAIN
      ================================================= */}

      <main className="ticket-main">

        {/* SUCCESS MESSAGE */}

        {successMessage && (
          <div
            className="ticket-success-message"
            role="status"
          >
            <FaCheckCircle />

            <span>
              {successMessage}
            </span>

            <button
              type="button"
              onClick={() =>
                setSuccessMessage("")
              }
              aria-label="Dismiss success message"
            >
              <FaTimes />
            </button>
          </div>
        )}


        {/* =================================================
            TOP BAR
        ================================================= */}

        <header className="ticket-topbar">

          <div>
            <h1>
              Ticket Management
            </h1>

            <p>
              Manage, track and resolve customer support
              requests
            </p>
          </div>


          <div className="topbar-actions">
            <Navbar />

          <div className="legacy-ticket-actions">

            {/* NOTIFICATIONS */}

            <div
              className="ticket-notification-wrapper"
              ref={notificationRef}
            >

              <button
                type="button"
                className="notification-button"
                onClick={
                  handleNotificationClick
                }
                title="Notifications"
              >
                <FaBell />

                {unreadCount > 0 && (
                  <span className="notification-count">
                    {unreadCount > 99
                      ? "99+"
                      : unreadCount}
                  </span>
                )}
              </button>


              {showNotifications && (
                <div
                  className="ticket-notification-overlay"
                  onClick={() =>
                    setShowNotifications(false)
                  }
                >

                  <div
                    className="ticket-notification-dialog"
                    onClick={(event) =>
                      event.stopPropagation()
                    }
                  >

                    <div className="ticket-notification-header">

                      <div>
                        <h3>
                          Notifications
                        </h3>

                        <span>
                          {unreadCount > 0
                            ? `${unreadCount} unread notification${
                                unreadCount > 1
                                  ? "s"
                                  : ""
                              }`
                            : "You're all caught up"}
                        </span>
                      </div>


                      <button
                        type="button"
                        onClick={() =>
                          setShowNotifications(
                            false
                          )
                        }
                        title="Close"
                      >
                        <FaTimes />
                      </button>

                    </div>


                    {unreadCount > 0 && (
                      <div className="ticket-notification-actions">

                        <button
                          type="button"
                          onClick={
                            markAllNotificationsAsRead
                          }
                        >
                          Mark all as read
                        </button>

                      </div>
                    )}


                    <div className="ticket-notification-list">

                      {notificationLoading ? (

                        <div className="notification-message">
                          Loading notifications...
                        </div>

                      ) : notifications.length === 0 ? (

                        <div className="notification-message">

                          <FaBell />

                          <h4>
                            No notifications
                          </h4>

                          <p>
                            You don't have any
                            notifications yet.
                          </p>

                        </div>

                      ) : (

                        notifications.map(
                          (notification) => (

                            <div
                              key={
                                notification.id
                              }
                              className={`ticket-notification-item ${
                                notification.isRead
                                  ? "read"
                                  : "unread"
                              }`}
                              onClick={() => {

                                if (
                                  !notification.isRead
                                ) {
                                  markNotificationAsRead(
                                    notification.id
                                  );
                                }

                              }}
                            >

                              <div className="notification-item-icon">

                                {notification.type ===
                                "TICKET_ASSIGNED" ? (
                                  <FaUsers />
                                ) : notification.type ===
                                  "COMMENT_ADDED" ? (
                                  <FaBell />
                                ) : notification.type ===
                                  "TICKET_RESOLVED" ? (
                                  <FaCheckCircle />
                                ) : notification.type ===
                                  "STATUS_CHANGED" ? (
                                  <FaClock />
                                ) : notification.type ===
                                  "SLA_WARNING" ? (
                                  <FaExclamationCircle />
                                ) : (
                                  <FaTicketAlt />
                                )}

                              </div>


                              <div className="notification-item-content">

                                <div className="notification-item-title">

                                  <strong>
                                    {
                                      notification.title
                                    }
                                  </strong>

                                  {!notification.isRead && (
                                    <span className="notification-unread-dot"></span>
                                  )}

                                </div>


                                <p>
                                  {
                                    notification.message
                                  }
                                </p>


                                {notification.ticket && (
                                  <small>
                                    {
                                      notification
                                        .ticket
                                        .ticketNumber
                                    }

                                    {" • "}

                                    {
                                      notification
                                        .ticket
                                        .subject
                                    }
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

                </div>
              )}

            </div>


            {/* PROFILE */}

            <div
              className="ticket-profile-wrapper"
              ref={profileRef}
            >

              <button
                type="button"
                className="ticket-profile-button"
                onClick={() => {

                  setShowProfileMenu(
                    (previous) =>
                      !previous
                  );

                  setShowNotifications(
                    false
                  );

                }}
                title="Open profile menu"
              >

                <div className="user-avatar">
                  {getLoggedInUser()?.name?.trim().charAt(0).toUpperCase() || "U"}
                </div>

              </button>


              {showProfileMenu && (

                <div className="ticket-profile-dropdown">

                  <div className="profile-dropdown-header">

                    <div className="profile-large-avatar">
                      {getLoggedInUser()?.name?.trim().charAt(0).toUpperCase() || "U"}
                    </div>

                    <div>

                      <strong>
                        Admin User
                      </strong>

                      <span>
                        Support Manager
                      </span>

                    </div>

                  </div>


                  <div className="profile-dropdown-divider"></div>


                  <Link
                    to="/settings"
                    onClick={() =>
                      setShowProfileMenu(
                        false
                      )
                    }
                  >
                    <FaCog />

                    <span>
                      Settings
                    </span>
                  </Link>


                  <button
                    type="button"
                    onClick={
                      handleLogout
                    }
                  >
                    <FaSignOutAlt />

                    <span>
                      Logout
                    </span>
                  </button>

                </div>

              )}

            </div>

          </div>

          </div>

        </header>


        {/* =================================================
            STATISTICS
        ================================================= */}

        <section className="ticket-statistics">

          <div className="ticket-stat-card">

            <div className="stat-icon total">
              <FaInbox />
            </div>

            <div>
              <span>
                Total Tickets
              </span>

              <h2>
                {tickets.length}
              </h2>

              <small>
                All support requests
              </small>
            </div>

          </div>


          <div className="ticket-stat-card">

            <div className="stat-icon open">
              <FaExclamationCircle />
            </div>

            <div>

              <span>
                Open Tickets
              </span>

              <h2>
                {
                  tickets.filter(
                    (ticket) =>
                      ticket.status ===
                      "Open"
                  ).length
                }
              </h2>

              <small>
                Requires attention
              </small>

            </div>

          </div>


          <div className="ticket-stat-card">

            <div className="stat-icon pending">
              <FaClock />
            </div>

            <div>

              <span>
                Pending
              </span>

              <h2>
                {
                  tickets.filter(
                    (ticket) =>
                      ticket.status ===
                        "Pending" ||
                      ticket.status ===
                        "Assigned"
                  ).length
                }
              </h2>

              <small>
                Waiting for action
              </small>

            </div>

          </div>


          <div className="ticket-stat-card">

            <div className="stat-icon resolved">
              <FaCheckCircle />
            </div>

            <div>

              <span>
                Resolved
              </span>

              <h2>
                {
                  tickets.filter(
                    (ticket) =>
                      ticket.status ===
                      "Resolved"
                  ).length
                }
              </h2>

              <small>
                Successfully completed
              </small>

            </div>

          </div>

        </section>


        {/* =================================================
            TOOLBAR
        ================================================= */}

        <section className="ticket-toolbar">

          <div className="toolbar-title">

            <div>

              <h2>
                All Tickets
              </h2>

              <span>
                {filteredTickets.length} tickets found
              </span>

            </div>

          </div>


          <button
            type="button"
            className="create-ticket-button"
            onClick={() =>
              setShowCreateTicket(true)
            }
          >
            <FaPlus />

            Create New Ticket
          </button>

        </section>


        {/* =================================================
            FILTERS
        ================================================= */}

        <section className="ticket-filters">

          <div className="search-container">

            <FaSearch />

            <input
              type="text"
              placeholder="Search by ticket ID, subject, customer or agent..."
              value={searchTerm}
              onChange={(event) => {

                setSearchTerm(
                  event.target.value
                );

                setCurrentPage(1);

              }}
            />

          </div>


          <select
            value={statusFilter}
            onChange={(event) => {

              setStatusFilter(
                event.target.value
              );

              setCurrentPage(1);

            }}
          >

            <option>
              All Status
            </option>

            <option>
              Open
            </option>

            <option>
              Assigned
            </option>

            <option>
              In Progress
            </option>

            <option>
              Pending
            </option>

            <option>
              Resolved
            </option>

            <option>
              Closed
            </option>

          </select>


          <select
            value={priorityFilter}
            onChange={(event) => {

              setPriorityFilter(
                event.target.value
              );

              setCurrentPage(1);

            }}
          >

            <option>
              All Priority
            </option>

            <option>
              Critical
            </option>

            <option>
              High
            </option>

            <option>
              Medium
            </option>

            <option>
              Low
            </option>

          </select>


          <select
            value={categoryFilter}
            onChange={(event) => {

              setCategoryFilter(
                event.target.value
              );

              setCurrentPage(1);

            }}
          >

            <option>
              All Categories
            </option>

            <option>
              Technical
            </option>

            <option>
              Billing
            </option>

            <option>
              Account
            </option>

            <option>
              Subscription
            </option>

            <option>
              Feature Request
            </option>

            <option>
              General
            </option>

          </select>


          <button
            type="button"
            className="reset-filter-button"
            onClick={
              resetFilters
            }
            title="Reset filters"
          >
            <FaFilter />
          </button>

        </section>


        {/* =================================================
            ERROR
        ================================================= */}

        {ticketError && (
          <div
            className="ticket-success-message"
            role="alert"
          >
            <FaExclamationCircle />

            <span>
              {ticketError}
            </span>

            <button
              type="button"
              onClick={() =>
                setTicketError("")
              }
            >
              <FaTimes />
            </button>
          </div>
        )}


        {/* =================================================
            TICKET TABLE
        ================================================= */}

        <section className="ticket-table-card">

          <div className="table-wrapper">

            <table className="ticket-table">

              <thead>

                <tr>

                  <th>
                    Ticket
                  </th>

                  <th>
                    Customer
                  </th>

                  <th>
                    Category
                  </th>

                  <th>
                    Priority
                  </th>

                  <th>
                    Status
                  </th>

                  <th>
                    Assigned Agent
                  </th>

                  <th>
                    SLA
                  </th>

                  <th>
                    Updated
                  </th>

                  <th>
                    Actions
                  </th>

                </tr>

              </thead>


              <tbody>

                {ticketLoading ? (

                  <tr>

                    <td
                      colSpan="9"
                      className="no-tickets"
                    >

                      <FaClock />

                      <h3>
                        Loading tickets...
                      </h3>

                      <p>
                        Fetching tickets from the backend.
                      </p>

                    </td>

                  </tr>

                ) : displayedTickets.length > 0 ? (

                  displayedTickets.map(
                    (ticket) => (

                      <tr
                        key={
                          ticket.backendId
                        }
                      >

                        {/* TICKET */}

                        <td>

                          <div className="ticket-id">

                            <strong>
                              {ticket.id}
                            </strong>

                            <span>
                              {ticket.subject}
                            </span>

                          </div>

                        </td>


                        {/* CUSTOMER */}

                        <td>

                          <div className="customer-info">

                            <div className="customer-avatar">

                              {ticket.customer
                                .split(" ")
                                .map(
                                  (word) =>
                                    word[0]
                                )
                                .join("")
                                .substring(
                                  0,
                                  2
                                )}

                            </div>


                            <div>

                              <strong>
                                {ticket.customer}
                              </strong>

                              <span>
                                {ticket.email}
                              </span>

                            </div>

                          </div>

                        </td>


                        {/* CATEGORY */}

                        <td>

                          <span className="category-badge">
                            {ticket.category}
                          </span>

                        </td>


                        {/* PRIORITY */}

                        <td>

                          <span
                            className={`priority-badge ${ticket.priority.toLowerCase()}`}
                          >

                            <span></span>

                            {ticket.priority}

                          </span>

                        </td>


                        {/* STATUS */}

                        <td>

                          <span
                            className={`status-badge ${ticket.status
                              .toLowerCase()
                              .replace(
                                /\s+/g,
                                "-"
                              )}`}
                          >
                            {ticket.status}
                          </span>

                        </td>


                        {/* AGENT */}

                        <td>

                          <div className="agent-info">

                            <div className="agent-avatar">

                              {ticket.agent
                                .split(" ")
                                .map(
                                  (word) =>
                                    word[0]
                                )
                                .join("")
                                .substring(
                                  0,
                                  2
                                )}

                            </div>

                            <span>
                              {ticket.agent}
                            </span>

                          </div>

                        </td>


                        {/* SLA */}

                        <td>

                          <span
                            className={`sla-badge ${ticket.slaStatus}`}
                          >
                            {ticket.sla}
                          </span>

                        </td>


                        {/* UPDATED */}

                        <td>

                          <span className="updated-time">
                            {ticket.updated}
                          </span>

                        </td>


                        {/* ACTIONS */}

                        <td>

                          <div className="action-buttons">

                            {/* VIEW */}

                            <button
  type="button"
  className="view-action"
  title="View Ticket"
  onClick={() => {
    setSelectedTicket(ticket);
    setComments([]);
    setCommentMessage("");
    fetchComments(ticket.backendId);
  }}
>
  <FaEye />
</button>

                            {/* EDIT */}

                            <button
                              type="button"
                              className="edit-action"
                              title="Edit Ticket"
                              onClick={() =>
                                openEditModal(ticket)
                              }
                            >
                              <FaEdit />
                            </button>


                            {/* DELETE */}

                            <button
                              type="button"
                              className="delete-action"
                              title="Delete Ticket"
                              onClick={() =>
                                openDeleteModal(
                                  ticket
                                )
                              }
                            >
                              <FaTrash />
                            </button>

                          </div>

                        </td>

                      </tr>

                    )
                  )

                ) : (

                  <tr>

                    <td
                      colSpan="9"
                      className="no-tickets"
                    >

                      <FaInbox />

                      <h3>
                        No tickets found
                      </h3>

                      <p>
                        Try changing your
                        search or filters.
                      </p>

                    </td>

                  </tr>

                )}

              </tbody>

            </table>

          </div>


          {/* =================================================
              PAGINATION
          ================================================= */}

          <div className="pagination">

            <span>

              Showing{" "}

              <strong>
                {filteredTickets.length === 0
                  ? 0
                  : startIndex + 1}
              </strong>

              {" "}to{" "}

              <strong>
                {Math.min(
                  startIndex +
                    ticketsPerPage,
                  filteredTickets.length
                )}
              </strong>

              {" "}of{" "}

              <strong>
                {filteredTickets.length}
              </strong>

              {" "}tickets

            </span>


            <div className="pagination-buttons">

              <button
                type="button"
                disabled={
                  currentPage === 1
                }
                onClick={() =>
                  setCurrentPage(
                    (page) =>
                      Math.max(
                        page - 1,
                        1
                      )
                  )
                }
              >
                <FaChevronLeft />
              </button>


              {Array.from(
                {
                  length: totalPages,
                },
                (_, index) =>
                  index + 1
              ).map(
                (page) => (

                  <button
                    type="button"
                    key={page}
                    className={
                      currentPage === page
                        ? "current-page"
                        : ""
                    }
                    onClick={() =>
                      setCurrentPage(
                        page
                      )
                    }
                  >
                    {page}
                  </button>

                )
              )}


              <button
                type="button"
                disabled={
                  currentPage ===
                    totalPages ||
                  totalPages === 0
                }
                onClick={() =>
                  setCurrentPage(
                    (page) =>
                      Math.min(
                        page + 1,
                        totalPages
                      )
                  )
                }
              >
                <FaChevronRight />
              </button>

            </div>

          </div>

        </section>

      </main>


      {/* =================================================
          VIEW TICKET MODAL
      ================================================= */}

      {selectedTicket && (

        <div className="modal-overlay">

          <div className="ticket-details-modal">

            <div className="modal-header">

              <div>

                <span className="modal-ticket-id">
                  {selectedTicket.id}
                </span>

                <h2>
                  {selectedTicket.subject}
                </h2>

              </div>


              <button
                type="button"
                onClick={() =>
                  setSelectedTicket(
                    null
                  )
                }
              >
                <FaTimes />
              </button>

            </div>


            <div className="ticket-detail-grid">

              <div className="detail-item">

                <span>
                  Customer
                </span>

                <strong>
                  {selectedTicket.customer}
                </strong>

              </div>


              <div className="detail-item">

                <span>
                  Email
                </span>

                <strong>
                  {selectedTicket.email}
                </strong>

              </div>


              <div className="detail-item">

                <span>
                  Category
                </span>

                <strong>
                  {selectedTicket.category}
                </strong>

              </div>


              <div className="detail-item">

                <span>
                  Priority
                </span>

                <strong>
                  {selectedTicket.priority}
                </strong>

              </div>


              <div className="detail-item">

                <span>
                  Status
                </span>

                <strong>
                  {selectedTicket.status}
                </strong>

              </div>


              <div className="detail-item">

                <span>
                  Assigned Agent
                </span>

                <strong>
                  {selectedTicket.agent}
                </strong>

              </div>


              <div className="detail-item">

                <span>
                  SLA
                </span>

                <strong>
                  {selectedTicket.sla}
                </strong>

              </div>


              <div className="detail-item">

                <span>
                  Created
                </span>

                <strong>
                  {selectedTicket.created}
                </strong>

              </div>

            </div>


            <div className="description-section">

              <span>
                Description
              </span>

              <p>
                {selectedTicket.description}
              </p>

            </div>


            <div className="description-section project-details-section">

              <span>
                Project Details
              </span>

              <p>
                {selectedTicket.projectDetails ||
                  "No additional project details provided."}
              </p>

            </div>

            <div className="description-section">

  <span>
    Comments & Conversation
  </span>

  <div
    style={{
      marginTop: "15px",
      maxHeight: "250px",
      overflowY: "auto",
      padding: "10px",
      border: "1px solid #e5e7eb",
      borderRadius: "10px",
    }}
  >

    {commentLoading ? (

      <p>
        Loading comments...
      </p>

    ) : comments.length === 0 ? (

      <p>
        No comments yet.
      </p>

    ) : (

      comments.map((comment) => (

        <div
          key={comment.id}
          style={{
            padding: "12px",
            marginBottom: "10px",
            background: "#f8fafc",
            borderRadius: "8px",
          }}
        >

          <strong>
            {comment.user?.name || "User"}
          </strong>

          <span
            style={{
              marginLeft: "8px",
              fontSize: "12px",
              color: "#64748b",
            }}
          >
            {comment.user?.role || ""}
          </span>

          <p
            style={{
              margin: "6px 0",
            }}
          >
            {comment.message}
          </p>

          <small
            style={{
              color: "#94a3b8",
            }}
          >
            {formatUpdatedTime(
              comment.createdAt
            )}
          </small>

        </div>

      ))

    )}

  </div>


  <form
    onSubmit={handleAddComment}
    style={{
      marginTop: "15px",
      display: "flex",
      gap: "10px",
    }}
  >

    <input
      type="text"
      value={commentMessage}
      onChange={(event) =>
        setCommentMessage(
          event.target.value
        )
      }
      placeholder="Write a comment..."
      style={{
        flex: 1,
        padding: "10px",
        border: "1px solid #d1d5db",
        borderRadius: "8px",
      }}
    />

    <button
      type="submit"
      className="primary-button"
      disabled={
        commentSubmitting ||
        !commentMessage.trim()
      }
    >
      {commentSubmitting
        ? "Sending..."
        : "Send"}
    </button>

  </form>

</div>


            <div className="modal-footer">

              <button
                type="button"
                className="secondary-button"
                onClick={() =>
                  setSelectedTicket(
                    null
                  )
                }
              >
                Close
              </button>


              <button
                type="button"
                className="primary-button"
                onClick={() => {
                  setSelectedTicket(null);
                  openEditModal(selectedTicket);
                }}
              >
                <FaEdit />
                Edit Ticket
              </button>

            </div>

          </div>

        </div>

      )}


      {/* =================================================
          EDIT TICKET MODAL
      ================================================= */}

      {editTicket && (

        <div className="modal-overlay">

          <div className="ticket-details-modal edit-ticket-modal">

            <div className="modal-header">

              <div>

                <span className="modal-ticket-id">
                  {editTicket.id}
                </span>

                <h2>
                  Edit Ticket
                </h2>

              </div>

              <button
                type="button"
                onClick={() =>
                  setEditTicket(null)
                }
                disabled={editLoading}
              >
                <FaTimes />
              </button>

            </div>


            <form
              onSubmit={handleUpdateTicket}
              className="edit-ticket-form"
            >

              <div className="ticket-detail-grid">

                <div className="detail-item">
                  <span>Subject</span>

                  <input
                    type="text"
                    name="subject"
                    value={editForm.subject}
                    onChange={handleEditChange}
                    required
                  />
                </div>


                <div className="detail-item">
                  <span>Category</span>

                  <select
                    name="category"
                    value={editForm.category}
                    onChange={handleEditChange}
                  >
                    <option value="General">General</option>
                    <option value="Technical">Technical</option>
                    <option value="Billing">Billing</option>
                    <option value="Account">Account</option>
                    <option value="Subscription">Subscription</option>
                    <option value="Feature Request">Feature Request</option>
                  </select>
                </div>


                <div className="detail-item">
                  <span>Priority</span>

                  <select
                    name="priority"
                    value={editForm.priority}
                    onChange={handleEditChange}
                  >
                    <option value="LOW">Low</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="HIGH">High</option>
                    <option value="URGENT">Critical</option>
                  </select>
                </div>


                <div className="detail-item">
                  <span>Status</span>

                  <select
                    name="status"
                    value={editForm.status}
                    onChange={handleEditChange}
                  >
                    <option value="OPEN">Open</option>
                    <option value="ASSIGNED">Assigned</option>
                    <option value="IN_PROGRESS">In Progress</option>
                    <option value="WAITING_FOR_CUSTOMER">Pending</option>
                    <option value="RESOLVED">Resolved</option>
                    <option value="CLOSED">Closed</option>
                  </select>
                </div>

              </div>


              <div className="description-section">
                <span>Description</span>

                <textarea
                  name="description"
                  value={editForm.description}
                  onChange={handleEditChange}
                  rows="5"
                  required
                />
              </div>


              <div className="modal-footer">

                <button
                  type="button"
                  className="secondary-button"
                  onClick={() =>
                    setEditTicket(null)
                  }
                  disabled={editLoading}
                >
                  Cancel
                </button>


                <button
                  type="submit"
                  className="primary-button"
                  disabled={editLoading}
                >
                  <FaCheckCircle />

                  {editLoading
                    ? "Saving..."
                    : "Save Changes"}
                </button>

              </div>

            </form>

          </div>

        </div>

      )}


      {/* =================================================
          DELETE MODAL
      ================================================= */}

      {showDeleteModal &&
        ticketToDelete && (

          <div className="modal-overlay">

            <div className="delete-modal">

              <div className="delete-icon">
                <FaTrash />
              </div>


              <h2>
                Delete Ticket?
              </h2>


              <p>

                Are you sure you want
                to delete{" "}

                <strong>
                  {ticketToDelete.id}
                </strong>

                ?

                <br />

                This action cannot be undone.

              </p>


              <div className="delete-actions">

                <button
                  type="button"
                  className="secondary-button"
                  onClick={() => {

                    setShowDeleteModal(
                      false
                    );

                    setTicketToDelete(
                      null
                    );

                  }}
                  disabled={deleteLoading}
                >
                  Cancel
                </button>


                <button
                  type="button"
                  className="danger-button"
                  onClick={
                    handleDelete
                  }
                  disabled={deleteLoading}
                >

                  <FaTrash />

                  {deleteLoading
                    ? "Deleting..."
                    : "Delete Ticket"}

                </button>

              </div>

            </div>

          </div>

        )}


      {/* =================================================
          CREATE TICKET MODAL
      ================================================= */}

      <CreateTicketModal
        isOpen={
          showCreateTicket
        }
        onClose={() =>
          setShowCreateTicket(
            false
          )
        }
        onCreate={
          handleTicketCreated
        }
      />

    </div>
  );
}


export default TicketManagement;