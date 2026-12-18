import { useEffect, useMemo, useState } from "react";

import {
  FaSearch,
  FaUser,
  FaEnvelope,
  FaPhone,
  FaEye,
  FaTimes,
  FaCheckCircle,
} from "react-icons/fa";

import API from "../api/axios";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";

import "./Agents.css";

function Agents() {
  const [agents, setAgents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedAgent, setSelectedAgent] = useState(null);
  const [updatingAgentId, setUpdatingAgentId] = useState(null);

  // ==========================================
  // FETCH SUPPORT AGENTS
  // ==========================================

  const fetchAgents = async () => {
    try {
      setLoading(true);

      const response = await API.get("/agents");

      if (response.data.success) {
        setAgents(response.data.agents || []);
      } else {
        setAgents([]);
      }
    } catch (error) {
      console.error("Failed to fetch agents:", error);
      setAgents([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAgents();
  }, []);

  // ==========================================
  // SEARCH AGENTS
  // ==========================================

  const filteredAgents = useMemo(() => {
    const value = search.toLowerCase().trim();

    if (!value) {
      return agents;
    }

    return agents.filter(
      (agent) =>
        agent.name?.toLowerCase().includes(value) ||
        agent.email?.toLowerCase().includes(value) ||
        agent.phone?.toLowerCase().includes(value)
    );
  }, [agents, search]);

  // ==========================================
  // UPDATE AGENT STATUS
  // ==========================================

  const handleStatusChange = async (agent) => {
    const newStatus = !agent.isActive;

    const actionText = newStatus ? "activate" : "deactivate";

    const confirmed = window.confirm(
      `Are you sure you want to ${actionText} ${agent.name}?`
    );

    if (!confirmed) {
      return;
    }

    try {
      setUpdatingAgentId(agent.id);

      const response = await API.put(`/agents/${agent.id}/status`, {
        isActive: newStatus,
      });

      if (response.data.success) {
        setAgents((currentAgents) =>
          currentAgents.map((currentAgent) =>
            currentAgent.id === agent.id
              ? {
                  ...currentAgent,
                  isActive: newStatus,
                }
              : currentAgent
          )
        );

        if (selectedAgent?.id === agent.id) {
          setSelectedAgent((current) =>
            current
              ? {
                  ...current,
                  isActive: newStatus,
                }
              : current
          );
        }
      }
    } catch (error) {
      console.error("Update agent status error:", error);

      alert(
        error.response?.data?.message ||
          "Failed to update agent status."
      );
    } finally {
      setUpdatingAgentId(null);
    }
  };

  // ==========================================
  // STATISTICS
  // ==========================================

  const totalAgents = agents.length;

  const activeAgents = agents.filter(
    (agent) => agent.isActive
  ).length;

  const availableAgents = agents.filter(
    (agent) => agent.isActive
  ).length;

  // ==========================================
  // PAGE
  // ==========================================

  return (
    <div className="agents-page">
      <Sidebar />

      <main className="agents-main">

        {/* ==========================================
            HEADER
        ========================================== */}

        <header className="agents-header">
          <div>
            <h1>Agent Management</h1>

            <p>
              Manage and view your customer support agents.
            </p>
          </div>

          <Navbar />
        </header>

        {/* ==========================================
            STATISTICS
        ========================================== */}

        <section className="agent-stats">

          {/* TOTAL AGENTS */}

          <div className="agent-stat-card">
            <div>
              <span>Total Agents</span>
              <h2>{totalAgents}</h2>
            </div>

            <div className="agent-stat-icon">
              <FaUser />
            </div>
          </div>

          {/* ACTIVE AGENTS */}

          <div className="agent-stat-card">
            <div>
              <span>Active Agents</span>
              <h2>{activeAgents}</h2>
            </div>

            <div className="agent-stat-icon">
              <FaCheckCircle />
            </div>
          </div>

          {/* AVAILABLE SUPPORT */}

          <div className="agent-stat-card">
            <div>
              <span>Available Support</span>
              <h2>{availableAgents}</h2>
            </div>

            <div className="agent-stat-icon">
              <FaUser />
            </div>
          </div>

        </section>

        {/* ==========================================
            AGENT TABLE
        ========================================== */}

        <section className="agents-card">

          {/* TOOLBAR */}

          <div className="agents-toolbar">

            <div>
              <h2>Support Agents</h2>

              <p>
                View registered support agents
              </p>
            </div>

            {/* SEARCH */}

            <div className="agent-search">
              <FaSearch />

              <input
                type="text"
                placeholder="Search agents..."
                value={search}
                onChange={(event) =>
                  setSearch(event.target.value)
                }
              />
            </div>

          </div>

          {/* TABLE */}

          <div className="agents-table-wrapper">

            <table className="agents-table">

              <thead>
                <tr>
                  <th>Agent</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>

                {/* LOADING */}

                {loading ? (
                  <tr>
                    <td
                      colSpan="6"
                      className="agents-message"
                    >
                      Loading agents...
                    </td>
                  </tr>

                ) : filteredAgents.length === 0 ? (

                  /* NO AGENTS */

                  <tr>
                    <td
                      colSpan="6"
                      className="agents-message"
                    >
                      No agents found.
                    </td>
                  </tr>

                ) : (

                  /* AGENT LIST */

                  filteredAgents.map((agent) => (

                    <tr key={agent.id}>

                      {/* AGENT */}

                      <td>
                        <div className="agent-name">

                          <div className="agent-avatar">
                            {agent.name
                              ?.charAt(0)
                              .toUpperCase()}
                          </div>

                          <span>{agent.name}</span>

                        </div>
                      </td>

                      {/* EMAIL */}

                      <td>
                        <div className="agent-info">
                          <FaEnvelope />
                          {agent.email}
                        </div>
                      </td>

                      {/* PHONE */}

                      <td>
                        <div className="agent-info">
                          <FaPhone />

                          {agent.phone ||
                            "Not provided"}
                        </div>
                      </td>

                      {/* ROLE */}

                      <td>
                        <span className="agent-role">
                          Support Agent
                        </span>
                      </td>

                      {/* STATUS */}

                      <td>
                        <span
                          className={
                            agent.isActive
                              ? "agent-status active"
                              : "agent-status inactive"
                          }
                        >
                          {agent.isActive
                            ? "Active"
                            : "Inactive"}
                        </span>
                      </td>

                      {/* ACTION */}

                      <td>
                        <div className="agent-actions">

                          {/* VIEW */}

                          <button
                            className="view-agent-button"
                            onClick={() =>
                              setSelectedAgent(agent)
                            }
                          >
                            <FaEye />
                            View
                          </button>

                          {/* STATUS TOGGLE */}

                          <button
                            className={`agent-toggle ${
                              agent.isActive
                                ? "active"
                                : "inactive"
                            }`}
                            disabled={
                              updatingAgentId === agent.id
                            }
                            onClick={() =>
                              handleStatusChange(agent)
                            }
                            title={
                              agent.isActive
                                ? "Deactivate agent"
                                : "Activate agent"
                            }
                          >
                            <span className="toggle-track">
                              <span className="toggle-thumb"></span>
                            </span>

                            <span className="toggle-text">
                              {updatingAgentId === agent.id
                                ? "Updating..."
                                : agent.isActive
                                ? "Active"
                                : "Inactive"}
                            </span>
                          </button>

                        </div>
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
          AGENT DETAILS MODAL
      ========================================== */}

      {selectedAgent && (

        <div
          className="agent-modal-overlay"
          onClick={() =>
            setSelectedAgent(null)
          }
        >

          <div
            className="agent-modal"
            onClick={(event) =>
              event.stopPropagation()
            }
          >

            {/* MODAL HEADER */}

            <div className="agent-modal-header">

              <div>
                <h2>Agent Details</h2>

                <p>
                  Support agent information
                </p>
              </div>

              <button
                onClick={() =>
                  setSelectedAgent(null)
                }
                className="agent-close-button"
              >
                <FaTimes />
              </button>

            </div>

            {/* PROFILE */}

            <div className="agent-detail-profile">

              <div className="agent-large-avatar">
                {selectedAgent.name
                  ?.charAt(0)
                  .toUpperCase()}
              </div>

              <h3>{selectedAgent.name}</h3>

              <span className="agent-role">
                Support Agent
              </span>

            </div>

            {/* DETAILS */}

            <div className="agent-details">

              <div>
                <span>Email</span>

                <strong>
                  {selectedAgent.email}
                </strong>
              </div>

              <div>
                <span>Phone</span>

                <strong>
                  {selectedAgent.phone ||
                    "Not provided"}
                </strong>
              </div>

              <div>
                <span>Status</span>

                <strong
                  className={
                    selectedAgent.isActive
                      ? "modal-active-status"
                      : "modal-inactive-status"
                  }
                >
                  {selectedAgent.isActive
                    ? "Active"
                    : "Inactive"}
                </strong>
              </div>

              <div>
                <span>Agent ID</span>

                <strong>
                  #{selectedAgent.id}
                </strong>
              </div>

            </div>

            {/* MODAL STATUS */}

            <div className="modal-status-section">

              <span className="modal-status-title">
                Account Status
              </span>

              <button
                className={`agent-toggle modal-toggle ${
                  selectedAgent.isActive
                    ? "active"
                    : "inactive"
                }`}
                disabled={
                  updatingAgentId ===
                  selectedAgent.id
                }
                onClick={() =>
                  handleStatusChange(selectedAgent)
                }
              >

                <span className="toggle-track">
                  <span className="toggle-thumb"></span>
                </span>

                <span className="toggle-text">
                  {updatingAgentId ===
                  selectedAgent.id
                    ? "Updating..."
                    : selectedAgent.isActive
                    ? "Active"
                    : "Inactive"}
                </span>

              </button>

            </div>

          </div>

        </div>

      )}

    </div>
  );
}

export default Agents;