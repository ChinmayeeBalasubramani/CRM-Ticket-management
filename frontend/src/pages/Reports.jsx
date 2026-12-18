import { useEffect, useMemo, useState } from "react";
import {
  FaTicketAlt,
  FaClock,
  FaCheckCircle,
  FaExclamationCircle,
  FaUsers,
} from "react-icons/fa";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

import API from "../api/axios";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import "./Reports.css";

const statusColors = ["#2563eb", "#f59e0b", "#16a34a"];
const priorityColors = ["#22c55e", "#3b82f6", "#f97316", "#ef4444"];
const workloadColors = ["#8b5cf6", "#06b6d4", "#ec4899", "#14b8a6"];

function Reports() {
  const [tickets, setTickets] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [agents, setAgents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reportRole, setReportRole] = useState(null);

  const fetchReportData = async () => {
    try {
      setLoading(true);

      const storedUser =
        localStorage.getItem("user") ||
        sessionStorage.getItem("user");
      const role = storedUser ? JSON.parse(storedUser)?.role : null;
      const canLoadTickets = [
        "SUPER_ADMIN",
        "SUPPORT_MANAGER",
        "SUPPORT_AGENT",
        "CUSTOMER",
      ].includes(role);
      const canLoadCustomers = [
        "SUPER_ADMIN",
        "SUPPORT_MANAGER",
        "SUPPORT_AGENT",
      ].includes(role);
      const canLoadAgents = [
        "SUPER_ADMIN",
        "SUPPORT_MANAGER",
      ].includes(role);

      setReportRole(role);

      if (!canLoadTickets) {
        setTickets([]);
        setCustomers([]);
        setAgents([]);
        return;
      }

      const [ticketResponse, customerResponse, agentResponse] =
        await Promise.all([
          API.get("/tickets"),
          canLoadCustomers ? API.get("/customers") : Promise.resolve(null),
          canLoadAgents ? API.get("/agents") : Promise.resolve(null),
        ]);

      setTickets(ticketResponse.data.tickets || []);
      setCustomers(customerResponse?.data.customers || []);
      setAgents(agentResponse?.data.agents || []);
    } catch (error) {
      console.error("Failed to fetch report data:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReportData();
  }, []);

  const statistics = useMemo(() => {
    const open = tickets.filter(
      (ticket) =>
        ticket.status === "OPEN" ||
        ticket.status === "ASSIGNED" ||
        ticket.status === "IN_PROGRESS"
    ).length;

    const pending = tickets.filter(
      (ticket) => ticket.status === "WAITING_FOR_CUSTOMER"
    ).length;

    const resolved = tickets.filter(
      (ticket) =>
        ticket.status === "RESOLVED" ||
        ticket.status === "CLOSED"
    ).length;

    const urgent = tickets.filter(
      (ticket) => ticket.priority === "URGENT"
    ).length;

    return {
      total: tickets.length,
      open,
      pending,
      resolved,
      urgent,
    };
  }, [tickets]);

  const statusData = [
    {
      name: "Open",
      value: tickets.filter(
        (ticket) =>
          ticket.status === "OPEN" ||
          ticket.status === "ASSIGNED" ||
          ticket.status === "IN_PROGRESS"
      ).length,
    },
    {
      name: "Pending",
      value: tickets.filter(
        (ticket) => ticket.status === "WAITING_FOR_CUSTOMER"
      ).length,
    },
    {
      name: "Resolved",
      value: tickets.filter(
        (ticket) =>
          ticket.status === "RESOLVED" ||
          ticket.status === "CLOSED"
      ).length,
    },
  ];

  const priorityData = [
    {
      name: "Low",
      tickets: tickets.filter(
        (ticket) => ticket.priority === "LOW"
      ).length,
    },
    {
      name: "Medium",
      tickets: tickets.filter(
        (ticket) => ticket.priority === "MEDIUM"
      ).length,
    },
    {
      name: "High",
      tickets: tickets.filter(
        (ticket) => ticket.priority === "HIGH"
      ).length,
    },
    {
  name: "Critical",
  tickets: tickets.filter(
    (ticket) => ticket.priority === "URGENT"
  ).length,
},
  ];

  const agentWorkload = agents.map((agent) => ({
    name: agent.name,
    tickets: tickets.filter(
      (ticket) => ticket.assignedAgentId === agent.id
    ).length,
  }));

  const canViewCustomers = [
    "SUPER_ADMIN",
    "SUPPORT_MANAGER",
    "SUPPORT_AGENT",
  ].includes(reportRole);
  const canViewAgents = [
    "SUPER_ADMIN",
    "SUPPORT_MANAGER",
  ].includes(reportRole);

  return (
    <div className="reports-page">
      <Sidebar />

      <main className="reports-main">
        <header className="reports-header">
          <div>
            <h1>Reports & Analytics</h1>
            <p>Overview of your customer support performance.</p>
          </div>

          <button
            className="refresh-report"
            onClick={fetchReportData}
          >
            Refresh Data
          </button>

          <Navbar />
        </header>

        <section className="report-stats">
          <div className="report-stat-card">
            <div>
              <span>Total Tickets</span>
              <h2>{loading ? "..." : statistics.total}</h2>
            </div>
            <div className="report-icon blue">
              <FaTicketAlt />
            </div>
          </div>

          <div className="report-stat-card">
            <div>
              <span>Open Tickets</span>
              <h2>{loading ? "..." : statistics.open}</h2>
            </div>
            <div className="report-icon orange">
              <FaClock />
            </div>
          </div>

          <div className="report-stat-card">
            <div>
              <span>Resolved Tickets</span>
              <h2>{loading ? "..." : statistics.resolved}</h2>
            </div>
            <div className="report-icon green">
              <FaCheckCircle />
            </div>
          </div>

          <div className="report-stat-card">
            <div>
              <span>Critical Tickets</span>
              <h2>{loading ? "..." : statistics.urgent}</h2>
            </div>
            <div className="report-icon red">
              <FaExclamationCircle />
            </div>
          </div>
        </section>

        <section className="report-summary">
          <div className="summary-item">
            <FaUsers />
            <div>
              <span>Customers</span>
              <strong>
                {loading ? "..." : canViewCustomers ? customers.length : "—"}
              </strong>
            </div>
          </div>

          <div className="summary-item">
            <FaUsers />
            <div>
              <span>Support Agents</span>
              <strong>{loading ? "..." : agents.length}</strong>
            </div>
          </div>

          <div className="summary-item">
            <FaClock />
            <div>
              <span>Pending Tickets</span>
              <strong>{loading ? "..." : statistics.pending}</strong>
            </div>
          </div>
        </section>

        <section className="charts-grid">
          <div className="chart-card">
            <div className="chart-header">
              <h2>Tickets by Status</h2>
              <p>Current ticket distribution</p>
            </div>

            <div className="chart-container">
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={statusData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={95}
                    label
                  >
                    {statusData.map((entry, index) => (
                      <Cell
                        key={entry.name}
                        fill={statusColors[index % statusColors.length]}
                      />
                    ))}
                  </Pie>

                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="chart-card">
            <div className="chart-header">
              <h2>Tickets by Priority</h2>
              <p>Priority distribution</p>
            </div>

            <div className="chart-container">
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={priorityData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis allowDecimals={false} />
                  <Tooltip />

                  <Bar
                    dataKey="tickets"
                    name="Tickets"
                    radius={[6, 6, 0, 0]}
                  >
                    {priorityData.map((entry, index) => (
                      <Cell
                        key={entry.name}
                        fill={priorityColors[index % priorityColors.length]}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </section>

        <section className="chart-card workload-card">
          <div className="chart-header">
            <h2>Agent Workload</h2>
            <p>Tickets currently assigned to each support agent</p>
          </div>

          <div className="chart-container">
            {!canViewAgents ? (
              <div className="empty-report">
                Agent workload is unavailable for your role.
              </div>
            ) : agentWorkload.length === 0 ? (
              <div className="empty-report">
                No support agents found.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={agentWorkload}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis allowDecimals={false} />
                  <Tooltip />

                  <Bar
                    dataKey="tickets"
                    name="Assigned Tickets"
                    radius={[6, 6, 0, 0]}
                  >
                    {agentWorkload.map((entry, index) => (
                      <Cell
                        key={entry.name}
                        fill={workloadColors[index % workloadColors.length]}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}

export default Reports;