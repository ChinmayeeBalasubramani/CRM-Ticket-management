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
  FaUserCheck,
  FaClock,
  FaCheckCircle,
  FaExclamationCircle,
  FaUser,
} from "react-icons/fa";

import API from "../api/axios";
import Navbar from "../components/Navbar";
import "./TicketAssignment.css";
import Sidebar from "../components/Sidebar";

const TicketAssignment = () => {
  const [tickets, setTickets] = useState([]);
  const [agents, setAgents] = useState([]);

  const [loading, setLoading] = useState(true);
  const [assigningId, setAssigningId] = useState(null);

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("ALL");

  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  // ==========================================
  // FETCH DATA
  // ==========================================

  const fetchData = async () => {
    try {
      setLoading(true);

      const [ticketResponse, agentResponse] =
        await Promise.all([
          API.get("/tickets"),
          API.get("/agents"),
        ]);

      setTickets(ticketResponse.data.tickets || []);
      setAgents(agentResponse.data.agents || []);
    } catch (error) {
      console.error("Failed to load assignment data:", error);

      setErrorMessage(
        error.response?.data?.message ||
          "Failed to load assignment data."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // ==========================================
  // ASSIGN TICKET
  // ==========================================

  const handleAssign = async (ticketId, agentId) => {
  try {
    setAssigningId(ticketId);
    setSuccessMessage("");
    setErrorMessage("");

    // ==========================================
    // REMOVE ASSIGNMENT
    // ==========================================

    if (!agentId) {
      const response = await API.put(
        `/tickets/${ticketId}`,
        {
          assignedAgentId: null,
        }
      );

      const updatedTicket = response.data.ticket;

      setTickets((previousTickets) =>
        previousTickets.map((ticket) =>
          ticket.id === ticketId
            ? updatedTicket
            : ticket
        )
      );

      setSuccessMessage(
        "Ticket assignment removed successfully."
      );

      return;
    }

    // ==========================================
    // ASSIGN TICKET TO AGENT
    // ==========================================

    const response = await API.put(
      `/tickets/${ticketId}/assign`,
      {
        agentId: Number(agentId),
      }
    );

    const updatedTicket = response.data.ticket;

    setTickets((previousTickets) =>
      previousTickets.map((ticket) =>
        ticket.id === ticketId
          ? updatedTicket
          : ticket
      )
    );

    const selectedAgent = agents.find(
      (agent) => agent.id === Number(agentId)
    );

    setSuccessMessage(
      `Ticket assigned to ${
        selectedAgent?.name || "agent"
      } successfully.`
    );

    setTimeout(() => {
      setSuccessMessage("");
    }, 4000);

  } catch (error) {
    console.error(
      "Assignment error:",
      error
    );

    setErrorMessage(
      error.response?.data?.message ||
        "Failed to assign ticket."
    );

  } finally {
    setAssigningId(null);
  }
};

  // ==========================================
  // SEARCH + FILTER
  // ==========================================

  const filteredTickets = useMemo(() => {
    return tickets.filter((ticket) => {
      const searchText = search
        .toLowerCase()
        .trim();

      const matchesSearch =
        !searchText ||
        ticket.ticketNumber
          ?.toLowerCase()
          .includes(searchText) ||
        ticket.subject
          ?.toLowerCase()
          .includes(searchText) ||
        ticket.customer?.name
          ?.toLowerCase()
          .includes(searchText) ||
        ticket.assignedAgent?.name
          ?.toLowerCase()
          .includes(searchText);

      const matchesFilter =
        filter === "ALL" ||
        (filter === "UNASSIGNED" &&
          !ticket.assignedAgentId) ||
        (filter === "ASSIGNED" &&
          !!ticket.assignedAgentId);

      return matchesSearch && matchesFilter;
    });
  }, [tickets, search, filter]);

  // ==========================================
  // STATISTICS
  // ==========================================

  const totalTickets = tickets.length;

  const assignedTickets = tickets.filter(
    (ticket) => !!ticket.assignedAgentId
  ).length;

  const unassignedTickets = tickets.filter(
    (ticket) => !ticket.assignedAgentId
  ).length;

  const activeAgents = agents.length;

  // ==========================================
  // HELPERS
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
        return "critical";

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
        return "open";

      case "ASSIGNED":
        return "assigned";

      case "IN_PROGRESS":
        return "progress";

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
  // PAGE
  // ==========================================

  return (
    <div className="assignment-layout">

      <Sidebar />

      {/* ======================================
          MAIN CONTENT
      ====================================== */}

      <main className="assignment-main">

        {/* HEADER */}

        <header className="assignment-page-header">

          <div>
            <h1>Ticket Assignment</h1>

            <p>
              Assign and manage support tickets
              across your support team
            </p>
          </div>

          <Navbar />

        </header>

        {/* ======================================
            STATISTICS
        ====================================== */}

        <section className="assignment-stats">

          {/* TOTAL */}

          <div className="assignment-stat-card">

            <div className="assignment-stat-icon blue">
              <FaTicketAlt />
            </div>

            <div>
              <span>Total Tickets</span>

              <h2>
                {loading ? "..." : totalTickets}
              </h2>

              <small>
                All support requests
              </small>
            </div>

          </div>

          {/* ASSIGNED */}

          <div className="assignment-stat-card">

            <div className="assignment-stat-icon green">
              <FaUserCheck />
            </div>

            <div>
              <span>Assigned</span>

              <h2>
                {loading ? "..." : assignedTickets}
              </h2>

              <small>
                Tickets assigned
              </small>
            </div>

          </div>

          {/* UNASSIGNED */}

          <div className="assignment-stat-card">

            <div className="assignment-stat-icon orange">
              <FaClock />
            </div>

            <div>
              <span>Unassigned</span>

              <h2>
                {loading ? "..." : unassignedTickets}
              </h2>

              <small>
                Waiting for assignment
              </small>
            </div>

          </div>

          {/* AGENTS */}

          <div className="assignment-stat-card">

            <div className="assignment-stat-icon purple">
              <FaUsers />
            </div>

            <div>
              <span>Support Agents</span>

              <h2>
                {loading ? "..." : activeAgents}
              </h2>

              <small>
                Available agents
              </small>
            </div>

          </div>

        </section>

        {/* ======================================
            SECTION HEADER
        ====================================== */}

        <div className="assignment-section-heading">

          <div>
            <h2>All Assignments</h2>

            <p>
              {filteredTickets.length}{" "}
              {filteredTickets.length === 1
                ? "ticket"
                : "tickets"}{" "}
              found
            </p>
          </div>

        </div>

        {/* ======================================
            MAIN TABLE CARD
        ====================================== */}

        <section className="assignment-table-card">

          {/* SEARCH BAR */}

          <div className="assignment-search-row">

            <div className="assignment-search">

              <FaSearch />

              <input
                type="text"
                placeholder="Search by ticket ID, subject, customer or agent..."
                value={search}
                onChange={(e) =>
                  setSearch(e.target.value)
                }
              />

            </div>

            <div className="assignment-filter-buttons">

              <button
                className={
                  filter === "ALL"
                    ? "assignment-filter active"
                    : "assignment-filter"
                }
                onClick={() => setFilter("ALL")}
              >
                All
              </button>

              <button
                className={
                  filter === "UNASSIGNED"
                    ? "assignment-filter active"
                    : "assignment-filter"
                }
                onClick={() =>
                  setFilter("UNASSIGNED")
                }
              >
                Unassigned
              </button>

              <button
                className={
                  filter === "ASSIGNED"
                    ? "assignment-filter active"
                    : "assignment-filter"
                }
                onClick={() =>
                  setFilter("ASSIGNED")
                }
              >
                Assigned
              </button>

            </div>

          </div>

          {/* MESSAGES */}

          {successMessage && (
            <div className="assignment-success">
              <FaCheckCircle />
              {successMessage}
            </div>
          )}

          {errorMessage && (
            <div className="assignment-error">
              <FaExclamationCircle />
              {errorMessage}
            </div>
          )}

          {/* TABLE */}

          <div className="assignment-table-wrapper">

            {loading ? (

              <div className="assignment-loading">
                Loading assignments...
              </div>

            ) : filteredTickets.length === 0 ? (

              <div className="assignment-empty">

                <FaClipboardList />

                <h3>No assignments found</h3>

                <p>
                  No tickets match your current
                  search or filter.
                </p>

              </div>

            ) : (

              <table className="assignment-table">

                <thead>

                  <tr>

                    <th>TICKET</th>

                    <th>CUSTOMER</th>

                    <th>PRIORITY</th>

                    <th>STATUS</th>

                    <th>ASSIGNED AGENT</th>

                    <th>ACTION</th>

                  </tr>

                </thead>

                <tbody>

                  {filteredTickets.map((ticket) => (

                    <tr key={ticket.id}>

                      {/* TICKET */}

                      <td>

                        <div className="assignment-ticket">

                          <strong>
                            {ticket.ticketNumber}
                          </strong>

                          <span>
                            {ticket.subject}
                          </span>

                        </div>

                      </td>

                      {/* CUSTOMER */}

                      <td>

                        <div className="assignment-customer">

                          <div className="customer-avatar">
                            <FaUser />
                          </div>

                          <div>
                            <strong>
                              {ticket.customer?.name ||
                                "Unknown"}
                            </strong>

                            <span>
                              {ticket.customer?.email ||
                                ""}
                            </span>
                          </div>

                        </div>

                      </td>

                      {/* PRIORITY */}

                      <td>

                        <span
                          className={`assignment-priority ${getPriorityClass(
                            ticket.priority
                          )}`}
                        >
                          <span className="priority-dot"></span>

                          {formatPriority(
                            ticket.priority
                          )}
                        </span>

                      </td>

                      {/* STATUS */}

                      <td>

                        <span
                          className={`assignment-status ${getStatusClass(
                            ticket.status
                          )}`}
                        >
                          {formatStatus(
                            ticket.status
                          )}
                        </span>

                      </td>

                      {/* AGENT */}

                      <td>

                        <div className="agent-select">

                          <FaUserCheck />

                          <select
                            value={
                              ticket.assignedAgentId ||
                              ""
                            }
                            disabled={
                              assigningId === ticket.id
                            }
                            onChange={(e) =>
                              handleAssign(
                                ticket.id,
                                e.target.value
                              )
                            }
                          >

                            <option value="">
                              Unassigned
                            </option>

                            {agents.map((agent) => (

                              <option
                                key={agent.id}
                                value={agent.id}
                              >
                                {agent.name}
                              </option>

                            ))}

                          </select>

                        </div>

                      </td>

                      {/* ACTION */}

                      <td>

                        {assigningId === ticket.id ? (

                          <span className="assignment-saving">
                            Saving...
                          </span>

                        ) : ticket.assignedAgentId ? (

                          <span className="assignment-done">
                            <FaCheckCircle />
                            Assigned
                          </span>

                        ) : (

                          <span className="assignment-pending">
                            <FaClock />
                            Pending
                          </span>

                        )}

                      </td>

                    </tr>

                  ))}

                </tbody>

              </table>

            )}

          </div>

          {/* FOOTER */}

          {!loading &&
            filteredTickets.length > 0 && (

              <div className="assignment-table-footer">

                <span>
                  Showing 1 to{" "}
                  {filteredTickets.length} of{" "}
                  {filteredTickets.length} tickets
                </span>

                <div className="assignment-pagination">

                  <button disabled>
                    ‹
                  </button>

                  <button className="active">
                    1
                  </button>

                  <button disabled>
                    ›
                  </button>

                </div>

              </div>

            )}

        </section>

      </main>

    </div>
  );
};

export default TicketAssignment;