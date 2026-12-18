import { useEffect, useMemo, useState } from "react";
import {
  FaSearch,
  FaPlus,
  FaUser,
  FaEnvelope,
  FaPhone,
  FaBuilding,
  FaEdit,
  FaTrash,
  FaEye,
  FaTimes,
  FaUsers,
  FaTicketAlt,
  FaHeadset,
} from "react-icons/fa";

import API from "../api/axios";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import "./Customers.css";

function Customers() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");

  const [showModal, setShowModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);

  const [selectedCustomer, setSelectedCustomer] =
    useState(null);

  const [editingCustomer, setEditingCustomer] =
    useState(null);

  const [formLoading, setFormLoading] = useState(false);

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    company: "",
    address: "",
  });

  // ==========================================
  // FETCH CUSTOMERS
  // ==========================================

  const fetchCustomers = async () => {
    try {
      setLoading(true);

      const response = await API.get("/customers");

      if (response.data.success) {
        setCustomers(response.data.customers || []);
      } else {
        setCustomers([]);
      }
    } catch (error) {
      console.error(
        "Failed to fetch customers:",
        error
      );

      alert(
        error.response?.data?.message ||
          "Failed to fetch customers."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  // ==========================================
  // SEARCH
  // ==========================================

  const filteredCustomers = useMemo(() => {
    const searchText = search
      .toLowerCase()
      .trim();

    if (!searchText) {
      return customers;
    }

    return customers.filter((customer) =>
      [
        customer.name,
        customer.email,
        customer.phone,
        customer.company,
      ]
        .filter(Boolean)
        .some((value) =>
          value
            .toLowerCase()
            .includes(searchText)
        )
    );
  }, [customers, search]);

  // ==========================================
  // FORM CHANGE
  // ==========================================

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // ==========================================
  // OPEN ADD MODAL
  // ==========================================

  const openAddModal = () => {
    setEditingCustomer(null);

    setForm({
      name: "",
      email: "",
      phone: "",
      company: "",
      address: "",
    });

    setShowModal(true);
  };

  // ==========================================
  // OPEN EDIT MODAL
  // ==========================================

  const openEditModal = (customer) => {
    setEditingCustomer(customer);

    setForm({
      name: customer.name || "",
      email: customer.email || "",
      phone: customer.phone || "",
      company: customer.company || "",
      address: customer.address || "",
    });

    setShowModal(true);
  };

  // ==========================================
  // CREATE / UPDATE CUSTOMER
  // ==========================================

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!form.name.trim() || !form.email.trim()) {
      alert("Name and email are required.");
      return;
    }

    try {
      setFormLoading(true);

      if (editingCustomer) {
        await API.put(
          `/customers/${editingCustomer.id}`,
          form
        );
      } else {
        await API.post("/customers", form);
      }

      setShowModal(false);

      setEditingCustomer(null);

      setForm({
        name: "",
        email: "",
        phone: "",
        company: "",
        address: "",
      });

      await fetchCustomers();
    } catch (error) {
      console.error(
        "Customer save error:",
        error
      );

      alert(
        error.response?.data?.message ||
          "Failed to save customer."
      );
    } finally {
      setFormLoading(false);
    }
  };

  // ==========================================
  // DELETE CUSTOMER
  // ==========================================

  const handleDelete = async (customerId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this customer?"
    );

    if (!confirmed) {
      return;
    }

    try {
      await API.delete(
        `/customers/${customerId}`
      );

      await fetchCustomers();
    } catch (error) {
      console.error(
        "Delete customer error:",
        error
      );

      alert(
        error.response?.data?.message ||
          "Failed to delete customer."
      );
    }
  };

  // ==========================================
  // VIEW CUSTOMER
  // ==========================================

  const openViewModal = (customer) => {
    setSelectedCustomer(customer);
    setShowViewModal(true);
  };

  // ==========================================
  // STATISTICS
  // ==========================================

  const totalCustomers = customers.length;

  const customersWithTickets =
    customers.filter(
      (customer) =>
        customer.tickets &&
        customer.tickets.length > 0
    ).length;

  const totalCustomerTickets =
    customers.reduce(
      (total, customer) =>
        total +
        (customer.tickets?.length || 0),
      0
    );

  return (
    <div className="customers-page">

      {/* ======================================
          SIDEBAR
      ====================================== */}

      {/* ======================================
    SIDEBAR
====================================== */}

<Sidebar />

      {/* ======================================
          MAIN CONTENT
      ====================================== */}

      <main className="customers-main">

        {/* HEADER */}

        <header className="customers-header">

          <div>
            <h1>Customers</h1>

            <p>
              Manage and view your customer
              information
            </p>
          </div>

          <Navbar />

        </header>


        {/* ====================================
            STATISTICS
        ==================================== */}

        <section className="customers-stats">

          <div className="customer-stat-card">

            <div className="customer-stat-icon blue">
              <FaUsers />
            </div>

            <div>
              <span>Total Customers</span>

              <h2>
                {loading
                  ? "..."
                  : totalCustomers}
              </h2>

              <small>
                Registered customers
              </small>
            </div>

          </div>


          <div className="customer-stat-card">

            <div className="customer-stat-icon green">
              <FaUser />
            </div>

            <div>
              <span>Active Customers</span>

              <h2>
                {loading
                  ? "..."
                  : customersWithTickets}
              </h2>

              <small>
                Customers with tickets
              </small>
            </div>

          </div>


          <div className="customer-stat-card">

            <div className="customer-stat-icon orange">
              <FaTicketAlt />
            </div>

            <div>
              <span>Total Tickets</span>

              <h2>
                {loading
                  ? "..."
                  : totalCustomerTickets}
              </h2>

              <small>
                Customer support requests
              </small>
            </div>

          </div>

        </section>


        {/* ====================================
            CUSTOMER TABLE
        ==================================== */}

        <section className="customers-card">

          <div className="customers-card-header">

            <div>
              <h2>Customer Management</h2>

              <p>
                {filteredCustomers.length}{" "}
                {filteredCustomers.length === 1
                  ? "customer"
                  : "customers"}{" "}
                found
              </p>
            </div>

            <button
              className="add-customer-button"
              onClick={openAddModal}
            >
              <FaPlus />
              Add Customer
            </button>

          </div>


          {/* SEARCH */}

          <div className="customers-search-row">

            <div className="customers-search">

              <FaSearch />

              <input
                type="text"
                placeholder="Search by name, email, phone or company..."
                value={search}
                onChange={(event) =>
                  setSearch(event.target.value)
                }
              />

            </div>

          </div>


          {/* TABLE */}

          <div className="customers-table-wrapper">

            {loading ? (

              <div className="customers-loading">
                Loading customers...
              </div>

            ) : filteredCustomers.length === 0 ? (

              <div className="customers-empty">

                <FaUsers />

                <h3>
                  No customers found
                </h3>

                <p>
                  Add a customer to get started.
                </p>

              </div>

            ) : (

              <table className="customers-table">

                <thead>

                  <tr>

                    <th>CUSTOMER</th>
                    <th>CONTACT</th>
                    <th>COMPANY</th>
                    <th>TICKETS</th>
                    <th>JOINED</th>
                    <th>ACTION</th>

                  </tr>

                </thead>

                <tbody>

                  {filteredCustomers.map(
                    (customer) => (

                      <tr key={customer.id}>

                        {/* CUSTOMER */}

                        <td>

                          <div className="customer-info">

                            <div className="customer-avatar">
                              <FaUser />
                            </div>

                            <div>

                              <strong>
                                {customer.name}
                              </strong>

                              <span>
                                Customer #{customer.id}
                              </span>

                            </div>

                          </div>

                        </td>


                        {/* CONTACT */}

                        <td>

                          <div className="customer-contact">

                            <span>
                              <FaEnvelope />
                              {customer.email}
                            </span>

                            {customer.phone && (
                              <span>
                                <FaPhone />
                                {customer.phone}
                              </span>
                            )}

                          </div>

                        </td>


                        {/* COMPANY */}

                        <td>

                          <span className="company-name">

                            <FaBuilding />

                            {customer.company ||
                              "—"}

                          </span>

                        </td>


                        {/* TICKETS */}

                        <td>

                          <span className="ticket-count">

                            {customer.tickets?.length ||
                              0}

                          </span>

                        </td>


                        {/* JOINED */}

                        <td>

                          {customer.createdAt
                            ? new Date(
                                customer.createdAt
                              ).toLocaleDateString()
                            : "—"}

                        </td>


                        {/* ACTION */}

                        <td>

                          <div className="customer-actions">

                            <button
                              title="View customer"
                              onClick={() =>
                                openViewModal(
                                  customer
                                )
                              }
                            >
                              <FaEye />
                            </button>

                            <button
                              title="Edit customer"
                              onClick={() =>
                                openEditModal(
                                  customer
                                )
                              }
                            >
                              <FaEdit />
                            </button>

                            <button
                              className="delete"
                              title="Delete customer"
                              onClick={() =>
                                handleDelete(
                                  customer.id
                                )
                              }
                            >
                              <FaTrash />
                            </button>

                          </div>

                        </td>

                      </tr>

                    )
                  )}

                </tbody>

              </table>

            )}

          </div>

        </section>

      </main>


      {/* ======================================
          ADD / EDIT CUSTOMER MODAL
      ====================================== */}

      {showModal && (

        <div className="customer-modal-overlay">

          <div className="customer-modal">

            <div className="customer-modal-header">

              <div>

                <h2>
                  {editingCustomer
                    ? "Edit Customer"
                    : "Add Customer"}
                </h2>

                <p>
                  {editingCustomer
                    ? "Update customer information"
                    : "Create a new customer record"}
                </p>

              </div>

              <button
                onClick={() =>
                  setShowModal(false)
                }
              >
                <FaTimes />
              </button>

            </div>


            <form
              onSubmit={handleSubmit}
              className="customer-form"
            >

              <div className="form-group">

                <label>
                  Customer Name *
                </label>

                <input
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Enter customer name"
                  required
                />

              </div>


              <div className="form-group">

                <label>
                  Email Address *
                </label>

                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="Enter email address"
                  required
                />

              </div>


              <div className="form-row">

                <div className="form-group">

                  <label>
                    Phone
                  </label>

                  <input
                    name="phone"
                    value={form.phone}
                    onChange={handleChange}
                    placeholder="Enter phone number"
                  />

                </div>


                <div className="form-group">

                  <label>
                    Company
                  </label>

                  <input
                    name="company"
                    value={form.company}
                    onChange={handleChange}
                    placeholder="Enter company"
                  />

                </div>

              </div>


              <div className="form-group">

                <label>
                  Address
                </label>

                <textarea
                  name="address"
                  value={form.address}
                  onChange={handleChange}
                  placeholder="Enter address"
                  rows="3"
                />

              </div>


              <div className="customer-form-actions">

                <button
                  type="button"
                  className="cancel-button"
                  onClick={() =>
                    setShowModal(false)
                  }
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="save-customer-button"
                  disabled={formLoading}
                >
                  {formLoading
                    ? "Saving..."
                    : editingCustomer
                    ? "Update Customer"
                    : "Add Customer"}
                </button>

              </div>

            </form>

          </div>

        </div>

      )}


      {/* ======================================
          VIEW CUSTOMER MODAL
      ====================================== */}

      {showViewModal &&
        selectedCustomer && (

          <div className="customer-modal-overlay">

            <div className="customer-view-modal">

              <div className="customer-modal-header">

                <div>

                  <h2>
                    Customer Details
                  </h2>

                  <p>
                    Complete customer information
                  </p>

                </div>

                <button
                  onClick={() =>
                    setShowViewModal(false)
                  }
                >
                  <FaTimes />
                </button>

              </div>


              <div className="customer-detail-profile">

                <div className="customer-detail-avatar">
                  <FaUser />
                </div>

                <div>

                  <h3>
                    {selectedCustomer.name}
                  </h3>

                  <span>
                    Customer #{selectedCustomer.id}
                  </span>

                </div>

              </div>


              <div className="customer-details-grid">

                <div>

                  <span>
                    <FaEnvelope />
                    Email
                  </span>

                  <strong>
                    {selectedCustomer.email}
                  </strong>

                </div>


                <div>

                  <span>
                    <FaPhone />
                    Phone
                  </span>

                  <strong>
                    {selectedCustomer.phone ||
                      "Not provided"}
                  </strong>

                </div>


                <div>

                  <span>
                    <FaBuilding />
                    Company
                  </span>

                  <strong>
                    {selectedCustomer.company ||
                      "Not provided"}
                  </strong>

                </div>


                <div>

                  <span>
                    <FaTicketAlt />
                    Total Tickets
                  </span>

                  <strong>
                    {selectedCustomer.tickets
                      ?.length || 0}
                  </strong>

                </div>

              </div>


              <div className="customer-address">

                <span>
                  Address
                </span>

                <p>
                  {selectedCustomer.address ||
                    "No address provided"}
                </p>

              </div>


              <button
                className="close-view-button"
                onClick={() =>
                  setShowViewModal(false)
                }
              >
                Close
              </button>

            </div>

          </div>

        )}

    </div>
  );
}

export default Customers;