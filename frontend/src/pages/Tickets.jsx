import { useEffect, useState } from "react";
import { FaTicketAlt, FaSyncAlt } from "react-icons/fa";
import API from "../api/axios";

function Tickets() {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchTickets = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("/tickets");

      console.log("Tickets response:", response.data);

      setTickets(response.data.tickets || []);
    } catch (error) {
      console.error("Failed to load tickets:", error);

      setError(
        error.response?.data?.message ||
          "Failed to load tickets"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTickets();
  }, []);

  return (
    <div style={styles.page}>

      {/* HEADER */}
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>
            <FaTicketAlt />
            Ticket Management
          </h1>

          <p style={styles.subtitle}>
            View and manage customer support tickets
          </p>
        </div>

        <button
          onClick={fetchTickets}
          style={styles.refreshButton}
        >
          <FaSyncAlt />
          Refresh
        </button>
      </div>

      {/* ERROR */}
      {error && (
        <div style={styles.error}>
          {error}
        </div>
      )}

      {/* LOADING */}
      {loading ? (
        <div style={styles.message}>
          Loading tickets...
        </div>
      ) : tickets.length === 0 ? (
        <div style={styles.empty}>
          <FaTicketAlt size={40} />

          <h2>No tickets found</h2>

          <p>
            Create a ticket to see it here.
          </p>
        </div>
      ) : (
        <div style={styles.tableContainer}>

          <table style={styles.table}>

            <thead>
              <tr>
                <th style={styles.th}>Ticket</th>
                <th style={styles.th}>Subject</th>
                <th style={styles.th}>Customer</th>
                <th style={styles.th}>Priority</th>
                <th style={styles.th}>Status</th>
              </tr>
            </thead>

            <tbody>
              {tickets.map((ticket) => (
                <tr key={ticket.id}>

                  <td style={styles.td}>
                    <strong>
                      {ticket.ticketNumber}
                    </strong>
                  </td>

                  <td style={styles.td}>
                    {ticket.subject}
                  </td>

                  <td style={styles.td}>
                    {ticket.customer?.name || "N/A"}
                  </td>

                  <td style={styles.td}>
                    <span
                      style={{
                        ...styles.badge,
                        ...getPriorityStyle(
                          ticket.priority
                        ),
                      }}
                    >
                      {ticket.priority}
                    </span>
                  </td>

                  <td style={styles.td}>
                    <span
                      style={{
                        ...styles.badge,
                        ...getStatusStyle(
                          ticket.status
                        ),
                      }}
                    >
                      {ticket.status}
                    </span>
                  </td>

                </tr>
              ))}
            </tbody>

          </table>

        </div>
      )}

    </div>
  );
}

/* ================================
   PRIORITY STYLE
================================ */

const getPriorityStyle = (priority) => {
  switch (priority) {
    case "URGENT":
      return {
        background: "#fee2e2",
        color: "#b91c1c",
      };

    case "HIGH":
      return {
        background: "#ffedd5",
        color: "#c2410c",
      };

    case "MEDIUM":
      return {
        background: "#fef3c7",
        color: "#92400e",
      };

    default:
      return {
        background: "#dcfce7",
        color: "#166534",
      };
  }
};

/* ================================
   STATUS STYLE
================================ */

const getStatusStyle = (status) => {
  switch (status) {
    case "OPEN":
      return {
        background: "#dbeafe",
        color: "#1d4ed8",
      };

    case "ASSIGNED":
      return {
        background: "#ede9fe",
        color: "#6d28d9",
      };

    case "IN_PROGRESS":
      return {
        background: "#fef3c7",
        color: "#92400e",
      };

    case "RESOLVED":
      return {
        background: "#dcfce7",
        color: "#166534",
      };

    case "CLOSED":
      return {
        background: "#e5e7eb",
        color: "#374151",
      };

    default:
      return {
        background: "#f3f4f6",
        color: "#374151",
      };
  }
};

/* ================================
   PAGE STYLES
================================ */

const styles = {
  page: {
    padding: "30px",
    minHeight: "100vh",
    background: "#f5f7fb",
  },

  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "30px",
  },

  title: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    margin: 0,
    fontSize: "28px",
    color: "#172033",
  },

  subtitle: {
    marginTop: "8px",
    color: "#6b7280",
  },

  refreshButton: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    padding: "11px 18px",
    border: "none",
    borderRadius: "8px",
    background: "#2563eb",
    color: "#ffffff",
    cursor: "pointer",
    fontWeight: "600",
  },

  tableContainer: {
    background: "#ffffff",
    borderRadius: "12px",
    overflow: "hidden",
    boxShadow: "0 2px 10px rgba(0,0,0,0.06)",
  },

  table: {
    width: "100%",
    borderCollapse: "collapse",
  },

  th: {
    textAlign: "left",
    padding: "16px",
    background: "#f8fafc",
    color: "#475569",
    fontSize: "14px",
    borderBottom: "1px solid #e5e7eb",
  },

  td: {
    padding: "16px",
    borderBottom: "1px solid #eef0f4",
    color: "#374151",
  },

  badge: {
    display: "inline-block",
    padding: "5px 10px",
    borderRadius: "20px",
    fontSize: "12px",
    fontWeight: "600",
  },

  error: {
    padding: "14px",
    marginBottom: "20px",
    borderRadius: "8px",
    background: "#fee2e2",
    color: "#b91c1c",
  },

  message: {
    textAlign: "center",
    padding: "60px",
    color: "#6b7280",
  },

  empty: {
    textAlign: "center",
    padding: "70px",
    background: "#ffffff",
    borderRadius: "12px",
    color: "#6b7280",
  },
};

export default Tickets;