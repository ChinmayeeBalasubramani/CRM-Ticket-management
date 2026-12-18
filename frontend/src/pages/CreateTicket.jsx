import { useEffect, useState } from "react";

import {
  FaTimes,
  FaCloudUploadAlt,
  FaUser,
  FaTag,
  FaFlag,
  FaCheckCircle,
  FaCommentAlt,
  FaPaperclip,
  FaPlus,
} from "react-icons/fa";

import "./CreateTicket.css";
import API from "../api/axios";

function CreateTicketModal({ isOpen, onClose, onCreate }) {
  // =====================================================
  // STATES
  // =====================================================

  const [activeTab, setActiveTab] = useState("general");

  const [subject, setSubject] = useState("");
  const [description, setDescription] = useState("");
  const [customer, setCustomer] = useState("");

  const [category, setCategory] = useState("Technical");
  const [priority, setPriority] = useState("Medium");
  const [status, setStatus] = useState("Open");
  const [assignee, setAssignee] = useState("Automatic");

  const [labels, setLabels] = useState("");
  const [sprint, setSprint] = useState("");
  const [comment, setComment] = useState("");
  const [additionalInfo, setAdditionalInfo] = useState("");

  const [attachment, setAttachment] = useState(null);

  const [customers, setCustomers] = useState([]);
  const [loadingCustomers, setLoadingCustomers] = useState(false);
  const [creating, setCreating] = useState(false);

  // =====================================================
  // GET LOGGED-IN USER
  // =====================================================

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
      console.error("Failed to read logged-in user:", error);
      return null;
    }
  };

  // =====================================================
  // LOAD CUSTOMERS
  // =====================================================

  useEffect(() => {
    if (!isOpen) return;

    const fetchCustomers = async () => {
      try {
        setLoadingCustomers(true);

        const loggedInUser = getLoggedInUser();

        // CUSTOMER → get only their own customer profile
        if (loggedInUser?.role === "CUSTOMER") {
          const response = await API.get("/customers/me");

          if (response.data?.success) {
            setCustomers([response.data.customer]);
          } else {
            setCustomers([]);
          }
        } else {
          // ADMIN / MANAGER / AGENT → get all customers
          const response = await API.get("/customers");

          if (response.data?.success) {
            setCustomers(response.data.customers || []);
          } else {
            setCustomers([]);
          }
        }
      } catch (error) {
        console.error("Failed to load customers:", error);

        alert(
          error.response?.data?.message ||
            "Failed to load customer information."
        );

        setCustomers([]);
      } finally {
        setLoadingCustomers(false);
      }
    };

    fetchCustomers();
  }, [isOpen]);

  // =====================================================
  // CLOSE
  // =====================================================

  const handleClose = () => {
    setSubject("");
    setDescription("");
    setCustomer("");
    setCategory("Technical");
    setPriority("Medium");
    setStatus("Open");
    setAssignee("Automatic");
    setLabels("");
    setSprint("");
    setComment("");
    setAdditionalInfo("");
    setAttachment(null);
    setActiveTab("general");
    setCreating(false);

    onClose();
  };

  // =====================================================
  // FILE UPLOAD
  // =====================================================

  const handleFileChange = (event) => {
    const file = event.target.files[0];

    if (file) {
      setAttachment(file);
    }
  };

  // =====================================================
  // FIND CUSTOMER
  // =====================================================

  const findCustomer = () => {
  const loggedInUser = getLoggedInUser();

  // CUSTOMER → automatically use their own profile
  if (loggedInUser?.role === "CUSTOMER") {
    if (customers.length > 0) {
      return customers[0];
    }

    return null;
  }

  const searchValue = customer.trim().toLowerCase();

  if (!searchValue) {
    return null;
  }

  return customers.find((item) => {
    const customerName =
      item.name?.trim().toLowerCase() || "";

    const customerEmail =
      item.email?.trim().toLowerCase() || "";

    return (
      customerName.includes(searchValue) ||
      customerEmail.includes(searchValue)
    );
  });
};

  // =====================================================
  // CONVERT PRIORITY
  // =====================================================

  const convertPriority = (value) => {
    const priorityMap = {
      Low: "LOW",
      Medium: "MEDIUM",
      High: "HIGH",
      Critical: "URGENT",
    };

    return priorityMap[value] || "MEDIUM";
  };

  // =====================================================
  // CONVERT STATUS
  // =====================================================

  const convertStatus = (value) => {
    const statusMap = {
      Open: "OPEN",
      Assigned: "ASSIGNED",
      Pending: "WAITING_FOR_CUSTOMER",
      "In Progress": "IN_PROGRESS",
      Resolved: "RESOLVED",
      Closed: "CLOSED",
    };

    return statusMap[value] || "OPEN";
  };

  // =====================================================
  // CREATE TICKET
  // =====================================================

  const handleSubmit = async (event) => {
    event.preventDefault();

    // Basic validation
    if (!subject.trim()) {
      alert("Please enter the ticket subject.");
      return;
    }

    if (!description.trim()) {
      alert("Please enter the issue description.");
      return;
    }

    // Get logged-in user
    const loggedInUser = getLoggedInUser();

    if (!loggedInUser?.id) {
      alert(
        "Logged-in user information was not found. Please login again."
      );
      return;
    }

    // Non-customers must select/search a customer
    if (
      loggedInUser.role !== "CUSTOMER" &&
      !customer.trim()
    ) {
      alert("Please enter the customer name or email.");
      return;
    }

    // Find customer
    const selectedCustomer = findCustomer();

    if (!selectedCustomer) {
      alert(
  "Customer not found. Please enter a valid customer name or email."
);
      return;
    }

    // Prepare backend data
    const ticketData = {
      subject: subject.trim(),

      description: description.trim(),

      category: category || "General",

      priority: convertPriority(priority),

      status: convertStatus(status),

      customerId: Number(selectedCustomer.id),

      createdById: Number(loggedInUser.id),
    };

    try {
      setCreating(true);

      const response = await API.post(
        "/tickets",
        ticketData
      );

      if (!response.data?.success) {
        throw new Error(
          response.data?.message ||
            "Ticket creation failed."
        );
      }

      const createdTicket = response.data.ticket;

      if (onCreate) {
        onCreate(createdTicket);
      }

      alert("Ticket created successfully!");

      handleClose();
    } catch (error) {
      console.error("Create ticket error:", error);

      const message =
        error.response?.data?.message ||
        error.message ||
        "Failed to create ticket.";

      alert(message);
    } finally {
      setCreating(false);
    }
  };

  // =====================================================
  // IF CLOSED
  // =====================================================

  if (!isOpen) {
    return null;
  }

  // =====================================================
  // MODAL
  // =====================================================

  return (
    <div
      className="create-ticket-overlay"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          handleClose();
        }
      }}
    >
      <div
        className="create-ticket-dialog"
        onMouseDown={(event) =>
          event.stopPropagation()
        }
      >
        {/* HEADER */}

        <div className="create-dialog-header">
          <div className="dialog-title-area">
            <div className="ticket-dialog-icon">
              <FaPlus />
            </div>

            <div>
              <span className="dialog-overline">
                NEW SUPPORT REQUEST
              </span>

              <h2>Create New Ticket</h2>
            </div>
          </div>

          <button
            type="button"
            className="dialog-close-button"
            onClick={handleClose}
          >
            <FaTimes />
          </button>
        </div>

        {/* FORM */}

        <form
          className="create-ticket-form"
          onSubmit={handleSubmit}
        >
          {/* SUMMARY */}

          <div className="summary-section">
            <label>
              Summary
              <span className="required">*</span>
            </label>

            <input
              type="text"
              placeholder="Enter a short summary of the issue"
              value={subject}
              onChange={(event) =>
                setSubject(event.target.value)
              }
            />

            <small>
              Add a clear title that describes the
              customer's issue.
            </small>
          </div>

          {/* CUSTOMER */}

          <div className="customer-section">
            <label>
              Customer
              <span className="required">*</span>
            </label>

            {getLoggedInUser()?.role === "CUSTOMER" ? (
              <>
                <input
                  type="text"
                  value={
                    customers.find(
                      (item) =>
                        Number(item.userId) ===
                        Number(getLoggedInUser()?.id)
                    )?.name ||
                    (loadingCustomers
                      ? "Loading customer profile..."
                      : "Customer profile not found")
                  }
                  disabled
                />

                <small>
                  This ticket will be created for your
                  customer account.
                </small>
              </>
            ) : (
              <>
                <input
                  type="text"
                  placeholder={
                    loadingCustomers
                      ? "Loading customers..."
                      : "Enter customer name or email"
                  }
                  value={customer}
                  onChange={(event) =>
                    setCustomer(event.target.value)
                  }
                  disabled={loadingCustomers}
                />

                {customer.trim() &&
                  !loadingCustomers && (
                    <small>
                      {findCustomer()
                        ? `Customer found: ${
                            findCustomer().name
                          }`
                        : "Customer not found. Enter a valid customer name or email."}
                    </small>
                  )}
              </>
            )}
          </div>

          {/* DESCRIPTION */}

          <div className="description-section">
            <label>
              Description
              <span className="required">*</span>
            </label>

            <textarea
              rows="5"
              placeholder="Describe the customer's issue in detail..."
              value={description}
              onChange={(event) =>
                setDescription(event.target.value)
              }
            />
          </div>

          {/* STATUS */}

          <div className="field-section">
            <label>Status</label>

            <div className="status-select-wrapper">
              <FaCheckCircle />

              <select
                value={status}
                onChange={(event) =>
                  setStatus(event.target.value)
                }
              >
                <option value="Open">Open</option>
                <option value="Pending">Pending</option>
                <option value="In Progress">
                  In Progress
                </option>
                <option value="Resolved">
                  Resolved
                </option>
                <option value="Closed">Closed</option>
              </select>
            </div>
          </div>

          {/* TABS */}

          <div className="ticket-tabs">
            <button
              type="button"
              className={
                activeTab === "general"
                  ? "active"
                  : ""
              }
              onClick={() =>
                setActiveTab("general")
              }
            >
              General
            </button>

            <button
              type="button"
              className={
                activeTab === "additional"
                  ? "active"
                  : ""
              }
              onClick={() =>
                setActiveTab("additional")
              }
            >
              Additional Information
            </button>
          </div>

          {/* GENERAL TAB */}

          {activeTab === "general" && (
            <div className="general-tab">
              {/* PRIORITY */}

              <div className="field-section">
                <label>Priority</label>

                <div className="priority-wrapper">
                  <FaFlag />

                  <select
                    value={priority}
                    onChange={(event) =>
                      setPriority(
                        event.target.value
                      )
                    }
                  >
                    <option value="Low">
                      Priority 4 — Low
                    </option>

                    <option value="Medium">
                      Priority 3 — Medium
                    </option>

                    <option value="High">
                      Priority 2 — High
                    </option>

                    <option value="Critical">
                      Priority 1 — Critical
                    </option>
                  </select>
                </div>
              </div>

              {/* CATEGORY */}

              <div className="field-section">
                <label>Category</label>

                <select
                  value={category}
                  onChange={(event) =>
                    setCategory(
                      event.target.value
                    )
                  }
                >
                  <option value="Technical">
                    Technical
                  </option>

                  <option value="Billing">
                    Billing
                  </option>

                  <option value="Account">
                    Account
                  </option>

                  <option value="Subscription">
                    Subscription
                  </option>

                  <option value="Feature Request">
                    Feature Request
                  </option>

                  <option value="General">
                    General
                  </option>
                </select>
              </div>

              {/* PARENT */}

              <div className="field-section">
                <label>Parent</label>

                <div className="parent-field">
                  <span>No parent ticket</span>
                </div>
              </div>

              {/* ATTACHMENT */}

              <div className="field-section">
                <label>Attachment</label>

                <label className="attachment-box">
                  <input
                    type="file"
                    accept="image/*,.pdf,.doc,.docx"
                    onChange={handleFileChange}
                  />

                  <FaCloudUploadAlt />

                  <span>
                    {attachment
                      ? attachment.name
                      : "Drop files to attach or browse"}
                  </span>
                </label>

                <small>
                  Upload screenshots or documents
                  related to the issue.
                </small>
              </div>

              {/* ASSIGNEE */}

              <div className="field-section">
                <label>Assignee</label>

                <div className="assignee-wrapper">
                  <FaUser />

                  <select
                    value={assignee}
                    onChange={(event) =>
                      setAssignee(
                        event.target.value
                      )
                    }
                  >
                    <option value="Automatic">
                      Automatic
                    </option>

                    <option value="Sarah Wilson">
                      Sarah Wilson
                    </option>

                    <option value="Michael Brown">
                      Michael Brown
                    </option>

                    <option value="Emma Davis">
                      Emma Davis
                    </option>

                    <option value="John Carter">
                      John Carter
                    </option>
                  </select>
                </div>

                <small>
                  Assignment will be connected to
                  backend agent records in the next step.
                </small>
              </div>

              {/* LABELS */}

              <div className="field-section">
                <label>Labels</label>

                <div className="label-input">
                  <FaTag />

                  <input
                    type="text"
                    placeholder="Add labels"
                    value={labels}
                    onChange={(event) =>
                      setLabels(
                        event.target.value
                      )
                    }
                  />
                </div>
              </div>

              {/* SPRINT */}

              <div className="field-section">
                <label>Sprint</label>

                <input
                  type="text"
                  placeholder="Select sprint"
                  value={sprint}
                  onChange={(event) =>
                    setSprint(
                      event.target.value
                    )
                  }
                />
              </div>
            </div>
          )}

          {/* ADDITIONAL TAB */}

          {activeTab === "additional" && (
            <div className="additional-tab">
              {/* COMMENTS */}

              <div className="field-section">
                <label>Comments</label>

                <div className="comment-box">
                  <FaCommentAlt />

                  <textarea
                    rows="5"
                    placeholder="Add an initial comment or internal note..."
                    value={comment}
                    onChange={(event) =>
                      setComment(
                        event.target.value
                      )
                    }
                  />
                </div>
              </div>

              {/* ADDITIONAL INFORMATION */}

              <div className="field-section">
                <label>
                  Additional Information
                </label>

                <textarea
                  rows="6"
                  placeholder="Add any additional information about this ticket..."
                  value={additionalInfo}
                  onChange={(event) =>
                    setAdditionalInfo(
                      event.target.value
                    )
                  }
                />
              </div>

              <small>
                Note: comments and additional
                information are currently UI fields.
                They are not stored in the Ticket table
                by this create request.
              </small>
            </div>
          )}

          {/* FOOTER */}

          <div className="create-dialog-footer">
            <div className="footer-comment">
              <FaPaperclip />

              <span>
                Attachments supported
              </span>
            </div>

            <div className="footer-actions">
              <button
                type="button"
                className="cancel-button"
                onClick={handleClose}
                disabled={creating}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="create-button"
                disabled={creating}
              >
                <FaPlus />

                {creating
                  ? "Creating..."
                  : "Create"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

export default CreateTicketModal;