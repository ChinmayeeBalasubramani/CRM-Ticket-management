import React, { useEffect, useState } from "react";
import {
  FaStar,
  FaRegStar,
  FaCommentDots,
} from "react-icons/fa";
import {
  MdRateReview,
  MdOutlineReviews,
} from "react-icons/md";
import {
  FiMessageSquare,
  FiTrendingUp,
  FiSend,
} from "react-icons/fi";

import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import API from "../api/axios";

const Feedback = () => {
  const [feedback, setFeedback] = useState([]);
  const [loading, setLoading] = useState(true);

  const [ticketId, setTicketId] = useState("");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitMessage, setSubmitMessage] = useState("");

  // ==========================================
  // GET FEEDBACK
  // ==========================================

  const fetchFeedback = async () => {
    try {
      const response = await API.get("/feedback");

      if (response.data.success) {
        setFeedback(response.data.feedback || []);
      }
    } catch (error) {
      console.error("Failed to fetch feedback:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFeedback();
  }, []);

  // ==========================================
  // SUBMIT FEEDBACK
  // ==========================================

  const handleSubmitFeedback = async (e) => {
    e.preventDefault();

    if (!ticketId) {
      setSubmitMessage("Please enter a ticket ID.");
      return;
    }

    try {
      setSubmitting(true);
      setSubmitMessage("");

      const response = await API.post(
        `/feedback/ticket/${ticketId}`,
        {
          rating,
          comment,
        }
      );

      if (response.data.success) {
        setSubmitMessage("Feedback submitted successfully.");

        setTicketId("");
        setRating(5);
        setComment("");

        fetchFeedback();
      }
    } catch (error) {
      setSubmitMessage(
        error.response?.data?.message ||
          "Failed to submit feedback."
      );
    } finally {
      setSubmitting(false);
    }
  };

  // ==========================================
  // STATISTICS
  // ==========================================

  const totalFeedback = feedback.length;

  const averageRating =
    totalFeedback > 0
      ? (
          feedback.reduce(
            (total, item) =>
              total + Number(item.rating),
            0
          ) / totalFeedback
        ).toFixed(1)
      : "0.0";

  const fiveStarCount = feedback.filter(
    (item) => Number(item.rating) === 5
  ).length;

  const fiveStarPercentage =
    totalFeedback > 0
      ? Math.round(
          (fiveStarCount / totalFeedback) * 100
        )
      : 0;

  // ==========================================
  // STYLES
  // ==========================================

  const pageStyle = {
    minHeight: "100vh",
    background: "#f5f7fb",
    display: "flex",
  };

  const mainStyle = {
    flex: 1,
    minWidth: 0,
    minHeight: "100vh",
  };

  const topBarStyle = {
    height: "72px",
    display: "flex",
    alignItems: "center",
    justifyContent: "flex-end",
    padding: "0 32px",
    background: "#ffffff",
    borderBottom: "1px solid #e8ebf0",
    boxSizing: "border-box",
  };

  const contentStyle = {
    padding: "28px 32px 40px",
  };

  const headerStyle = {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: "22px",
  };

  const titleWrapperStyle = {
    display: "flex",
    alignItems: "center",
    gap: "13px",
  };

  const titleIconStyle = {
    width: "46px",
    height: "46px",
    borderRadius: "11px",
    background: "#eaf1ff",
    color: "#2864dc",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "22px",
  };

  const titleStyle = {
    margin: 0,
    fontSize: "25px",
    fontWeight: "700",
    color: "#172033",
  };

  const subtitleStyle = {
    margin: "4px 0 0",
    fontSize: "13px",
    color: "#7d8798",
  };

  // ==========================================
  // STATISTICS
  // ==========================================

  const statsStyle = {
    display: "grid",
    gridTemplateColumns: "repeat(3, 1fr)",
    gap: "16px",
    marginBottom: "20px",
  };

  const statCardStyle = {
    background: "#ffffff",
    border: "1px solid #e4e9f0",
    borderRadius: "12px",
    padding: "18px",
    display: "flex",
    alignItems: "center",
    gap: "14px",
    boxShadow: "0 2px 8px rgba(20, 35, 60, 0.03)",
  };

  const statIconStyle = (background, color) => ({
    width: "44px",
    height: "44px",
    borderRadius: "10px",
    background,
    color,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "18px",
    flexShrink: 0,
  });

  const statLabelStyle = {
    display: "block",
    fontSize: "12px",
    color: "#7d8798",
    marginBottom: "4px",
  };

  const statValueStyle = {
    display: "block",
    fontSize: "23px",
    fontWeight: "700",
    color: "#172033",
  };

  const statDescriptionStyle = {
    display: "block",
    fontSize: "10px",
    color: "#9aa2af",
    marginTop: "2px",
  };

  // ==========================================
  // SUBMIT CARD
  // ==========================================

  const submitCardStyle = {
    background: "#ffffff",
    border: "1px solid #e4e9f0",
    borderRadius: "12px",
    padding: "20px",
    marginBottom: "20px",
    boxShadow: "0 2px 8px rgba(20, 35, 60, 0.03)",
  };

  const submitHeaderStyle = {
    display: "flex",
    alignItems: "center",
    gap: "11px",
    marginBottom: "17px",
  };

  const submitIconStyle = {
    width: "38px",
    height: "38px",
    borderRadius: "9px",
    background: "#edf3ff",
    color: "#2864dc",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "17px",
  };

  const inputStyle = {
    width: "100%",
    height: "40px",
    padding: "0 11px",
    border: "1px solid #dfe4eb",
    borderRadius: "7px",
    boxSizing: "border-box",
    outline: "none",
    fontSize: "12px",
    color: "#263044",
    background: "#ffffff",
  };

  const labelStyle = {
    display: "block",
    marginBottom: "6px",
    fontSize: "11px",
    fontWeight: "600",
    color: "#4b5563",
  };

  const submitButtonStyle = {
    height: "40px",
    padding: "0 18px",
    border: "none",
    borderRadius: "7px",
    background: "#2864dc",
    color: "#ffffff",
    fontSize: "12px",
    fontWeight: "600",
    display: "flex",
    alignItems: "center",
    gap: "7px",
    cursor: submitting ? "not-allowed" : "pointer",
    opacity: submitting ? 0.7 : 1,
  };

  // ==========================================
  // FEEDBACK SECTION
  // ==========================================

  const sectionStyle = {
    background: "#ffffff",
    border: "1px solid #e4e9f0",
    borderRadius: "12px",
    overflow: "hidden",
    boxShadow: "0 2px 8px rgba(20, 35, 60, 0.03)",
  };

  const sectionHeaderStyle = {
    padding: "18px 20px",
    borderBottom: "1px solid #edf0f4",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  };

  const sectionTitleStyle = {
    margin: 0,
    fontSize: "16px",
    fontWeight: "650",
    color: "#202a3a",
  };

  const sectionDescriptionStyle = {
    margin: "4px 0 0",
    fontSize: "11px",
    color: "#8b95a5",
  };

  const responseBadgeStyle = {
    background: "#f2f5f9",
    border: "1px solid #e2e7ee",
    borderRadius: "7px",
    padding: "6px 10px",
    fontSize: "11px",
    fontWeight: "600",
    color: "#667184",
  };

  const emptyStyle = {
    minHeight: "250px",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    textAlign: "center",
    padding: "30px 20px",
  };

  const emptyIconStyle = {
    width: "56px",
    height: "56px",
    borderRadius: "15px",
    background: "#edf3ff",
    color: "#4171d4",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "23px",
    marginBottom: "13px",
  };

  const feedbackGridStyle = {
    padding: "18px",
    display: "grid",
    gridTemplateColumns: "repeat(2, 1fr)",
    gap: "15px",
  };

  const feedbackCardStyle = {
    border: "1px solid #e5e9ef",
    borderRadius: "10px",
    padding: "16px",
    background: "#ffffff",
  };

  // ==========================================
  // UI
  // ==========================================

  return (
    <div style={pageStyle}>

      <Sidebar />

      <main style={mainStyle}>

        {/* TOP BAR */}

        <div style={topBarStyle}>
          <Navbar />
        </div>

        <div style={contentStyle}>

          {/* HEADER */}

          <div style={headerStyle}>

            <div style={titleWrapperStyle}>

              <div style={titleIconStyle}>
                <MdRateReview />
              </div>

              <div>
                <h1 style={titleStyle}>
                  Customer Feedback
                </h1>

                <p style={subtitleStyle}>
                  Monitor customer satisfaction and support experience.
                </p>
              </div>

            </div>

          </div>

          {/* ==========================================
              STATISTICS
          ========================================== */}

          <div style={statsStyle}>

            <div style={statCardStyle}>

              <div
                style={statIconStyle(
                  "#eaf1ff",
                  "#2864dc"
                )}
              >
                <FiMessageSquare />
              </div>

              <div>

                <span style={statLabelStyle}>
                  Total Feedback
                </span>

                <strong style={statValueStyle}>
                  {totalFeedback}
                </strong>

                <small style={statDescriptionStyle}>
                  Customer responses
                </small>

              </div>

            </div>

            <div style={statCardStyle}>

              <div
                style={statIconStyle(
                  "#fff7df",
                  "#e3a600"
                )}
              >
                <FaStar />
              </div>

              <div>

                <span style={statLabelStyle}>
                  Average Rating
                </span>

                <strong style={statValueStyle}>
                  {averageRating}
                  <span
                    style={{
                      fontSize: "12px",
                      color: "#8d96a5",
                      marginLeft: "3px",
                    }}
                  >
                    / 5
                  </span>
                </strong>

                <small style={statDescriptionStyle}>
                  Overall satisfaction
                </small>

              </div>

            </div>

            <div style={statCardStyle}>

              <div
                style={statIconStyle(
                  "#e8f8ef",
                  "#16a05d"
                )}
              >
                <FiTrendingUp />
              </div>

              <div>

                <span style={statLabelStyle}>
                  5-Star Feedback
                </span>

                <strong style={statValueStyle}>
                  {fiveStarPercentage}%
                </strong>

                <small style={statDescriptionStyle}>
                  Excellent ratings
                </small>

              </div>

            </div>

          </div>

          {/* ==========================================
              SUBMIT FEEDBACK
          ========================================== */}

          <div style={submitCardStyle}>

            <div style={submitHeaderStyle}>

              <div style={submitIconStyle}>
                <MdRateReview />
              </div>

              <div>
                <h2
                  style={{
                    margin: 0,
                    fontSize: "15px",
                    color: "#202a3a",
                  }}
                >
                  Submit Customer Feedback
                </h2>

                <p
                  style={{
                    margin: "3px 0 0",
                    fontSize: "11px",
                    color: "#8b95a5",
                  }}
                >
                  Share your experience for a resolved or closed ticket.
                </p>
              </div>

            </div>

            <form onSubmit={handleSubmitFeedback}>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "180px 1fr auto",
                  gap: "14px",
                  alignItems: "end",
                }}
              >

                {/* TICKET */}

                <div>

                  <label style={labelStyle}>
                    Ticket ID / Number
                  </label>

                  <input
  type="text"
  value={ticketId}
  onChange={(e) =>
    setTicketId(e.target.value)
  }
  placeholder="TKT-XXXXXXXXXXXX"
  style={inputStyle}
/>

                </div>

                {/* RATING */}

                <div>

                  <label style={labelStyle}>
                    Rating
                  </label>

                  <div
                    style={{
                      height: "40px",
                      display: "flex",
                      alignItems: "center",
                      gap: "5px",
                    }}
                  >

                    {[1, 2, 3, 4, 5].map(
                      (star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() =>
                            setRating(star)
                          }
                          aria-label={`${star} star rating`}
                          style={{
                            border: "none",
                            background: "transparent",
                            padding: "2px",
                            cursor: "pointer",
                            fontSize: "21px",
                            color:
                              star <= rating
                                ? "#f3b52c"
                                : "#d9dee7",
                          }}
                        >
                          {star <= rating ? (
                            <FaStar />
                          ) : (
                            <FaRegStar />
                          )}
                        </button>
                      )
                    )}

                    <span
                      style={{
                        marginLeft: "5px",
                        fontSize: "11px",
                        color: "#7d8798",
                      }}
                    >
                      {rating}/5
                    </span>

                  </div>

                </div>

                {/* BUTTON */}

                <button
                  type="submit"
                  disabled={submitting}
                  style={submitButtonStyle}
                >
                  <FiSend />

                  {submitting
                    ? "Submitting..."
                    : "Submit Feedback"}
                </button>

              </div>

              {/* COMMENT */}

              <div style={{ marginTop: "14px" }}>

                <label style={labelStyle}>
                  Comment
                </label>

                <textarea
                  value={comment}
                  onChange={(e) =>
                    setComment(e.target.value)
                  }
                  placeholder="Write your feedback..."
                  rows="2"
                  style={{
                    width: "100%",
                    padding: "10px 11px",
                    border: "1px solid #dfe4eb",
                    borderRadius: "7px",
                    boxSizing: "border-box",
                    resize: "vertical",
                    fontFamily: "inherit",
                    fontSize: "12px",
                    outline: "none",
                  }}
                />

              </div>

              {submitMessage && (
                <div
                  style={{
                    marginTop: "10px",
                    padding: "8px 10px",
                    borderRadius: "6px",
                    background:
                      submitMessage.includes("success")
                        ? "#edf9f2"
                        : "#fff1f1",
                    color:
                      submitMessage.includes("success")
                        ? "#16844f"
                        : "#d13c3c",
                    fontSize: "11px",
                  }}
                >
                  {submitMessage}
                </div>
              )}

            </form>

          </div>

          {/* ==========================================
              RECENT FEEDBACK
          ========================================== */}

          <section style={sectionStyle}>

            <div style={sectionHeaderStyle}>

              <div>

                <h2 style={sectionTitleStyle}>
                  Recent Customer Feedback
                </h2>

                <p style={sectionDescriptionStyle}>
                  Ratings and comments from completed tickets.
                </p>

              </div>

              <div style={responseBadgeStyle}>
                {totalFeedback} Responses
              </div>

            </div>

            {/* LOADING */}

            {loading && (
              <div style={emptyStyle}>

                <div style={emptyIconStyle}>
                  <MdOutlineReviews />
                </div>

                <h3
                  style={{
                    margin: 0,
                    fontSize: "16px",
                    color: "#273246",
                  }}
                >
                  Loading feedback...
                </h3>

                <p
                  style={{
                    margin: "7px 0 0",
                    fontSize: "12px",
                    color: "#8a94a4",
                  }}
                >
                  Please wait while feedback is being loaded.
                </p>

              </div>
            )}

            {/* EMPTY */}

            {!loading && feedback.length === 0 && (
              <div style={emptyStyle}>

                <div style={emptyIconStyle}>
                  <FaCommentDots />
                </div>

                <h3
                  style={{
                    margin: 0,
                    fontSize: "16px",
                    color: "#273246",
                  }}
                >
                  No customer feedback yet
                </h3>

                <p
                  style={{
                    margin: "7px 0 0",
                    maxWidth: "400px",
                    fontSize: "12px",
                    lineHeight: "1.6",
                    color: "#8a94a4",
                  }}
                >
                  Feedback submitted for resolved or closed
                  tickets will appear here.
                </p>

              </div>
            )}

            {/* FEEDBACK CARDS */}

            {!loading && feedback.length > 0 && (
              <div style={feedbackGridStyle}>

                {feedback.map((item) => (

                  <div
                    key={item.id}
                    style={feedbackCardStyle}
                  >

                    {/* CUSTOMER */}

                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        marginBottom: "13px",
                      }}
                    >

                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "10px",
                        }}
                      >

                        <div
                          style={{
                            width: "38px",
                            height: "38px",
                            borderRadius: "9px",
                            background: "#eaf1ff",
                            color: "#3167d8",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            fontWeight: "700",
                            fontSize: "13px",
                          }}
                        >
                          {(
                            item.customer?.name ||
                            "C"
                          )
                            .charAt(0)
                            .toUpperCase()}
                        </div>

                        <div>

                          <h3
                            style={{
                              margin: 0,
                              fontSize: "13px",
                              fontWeight: "650",
                              color: "#263044",
                            }}
                          >
                            {item.customer?.name ||
                              "Customer"}
                          </h3>

                          <p
                            style={{
                              margin: "3px 0 0",
                              fontSize: "10px",
                              color: "#929bab",
                            }}
                          >
                            {item.customer?.email ||
                              "No email available"}
                          </p>

                        </div>

                      </div>

                      {/* RATING */}

                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "2px",
                        }}
                      >

                        {[1, 2, 3, 4, 5].map(
                          (star) =>
                            star <=
                            Number(item.rating) ? (
                              <FaStar
                                key={star}
                                style={{
                                  color: "#f3b52c",
                                  fontSize: "12px",
                                }}
                              />
                            ) : (
                              <FaRegStar
                                key={star}
                                style={{
                                  color: "#d7dce5",
                                  fontSize: "12px",
                                }}
                              />
                            )
                        )}

                      </div>

                    </div>

                    {/* TICKET */}

                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        background: "#f7f9fc",
                        borderRadius: "7px",
                        padding: "8px 10px",
                        marginBottom: "11px",
                      }}
                    >

                      <span
                        style={{
                          fontSize: "10px",
                          color: "#8993a4",
                        }}
                      >
                        Ticket
                      </span>

                      <strong
                        style={{
                          fontSize: "11px",
                          color: "#3869c8",
                        }}
                      >
                        {item.ticket?.ticketNumber ||
                          `#${item.ticketId}`}
                      </strong>

                    </div>

                    {/* COMMENT */}

                    {item.comment ? (
                      <div
                        style={{
                          display: "flex",
                          gap: "8px",
                          background: "#f7f9ff",
                          borderLeft: "3px solid #4778df",
                          borderRadius: "6px",
                          padding: "10px",
                          marginBottom: "10px",
                        }}
                      >

                        <FaCommentDots
                          style={{
                            color: "#4778df",
                            fontSize: "12px",
                            marginTop: "2px",
                            flexShrink: 0,
                          }}
                        />

                        <p
                          style={{
                            margin: 0,
                            fontSize: "11px",
                            lineHeight: "1.55",
                            color: "#596477",
                          }}
                        >
                          "{item.comment}"
                        </p>

                      </div>
                    ) : (
                      <div
                        style={{
                          background: "#fafbfc",
                          borderRadius: "6px",
                          padding: "9px 10px",
                          marginBottom: "10px",
                          fontSize: "10px",
                          color: "#9aa2af",
                        }}
                      >
                        No written comment provided.
                      </div>
                    )}

                    {/* DATE */}

                    <div
                      style={{
                        fontSize: "9px",
                        color: "#9da5b2",
                      }}
                    >
                      Submitted on{" "}
                      {new Date(
                        item.createdAt
                      ).toLocaleString()}
                    </div>

                  </div>

                ))}

              </div>
            )}

          </section>

        </div>

      </main>

    </div>
  );
};

export default Feedback;