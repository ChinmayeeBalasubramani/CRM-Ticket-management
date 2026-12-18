const prisma = require("../config/db");

// ======================================================
// SUBMIT FEEDBACK
// ======================================================

const submitFeedback = async (req, res) => {
  try {
    if (req.user.role !== "CUSTOMER") {
      return res.status(403).json({
        success: false,
        message: "Only customers can submit feedback",
      });
    }

    const ticketIdentifier = String(req.params.ticketId).trim();
    const { rating, comment } = req.body;
    const userId = Number(req.user.id);

    if (!ticketIdentifier) {
      return res.status(400).json({
        success: false,
        message: "Ticket ID or ticket number is required",
      });
    }

    if (
      !Number.isInteger(Number(rating)) ||
      Number(rating) < 1 ||
      Number(rating) > 5
    ) {
      return res.status(400).json({
        success: false,
        message: "Rating must be between 1 and 5",
      });
    }

    // Find ticket by database ID OR ticket number
    let ticket;

    if (/^\d+$/.test(ticketIdentifier)) {
      ticket = await prisma.ticket.findUnique({
        where: {
          id: Number(ticketIdentifier),
        },
        include: {
          customer: true,
          feedback: true,
        },
      });
    } else {
      ticket = await prisma.ticket.findUnique({
        where: {
          ticketNumber: ticketIdentifier,
        },
        include: {
          customer: true,
          feedback: true,
        },
      });
    }

    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: "Ticket not found",
      });
    }

    // Only resolved or closed tickets can receive feedback
    if (
      ticket.status !== "RESOLVED" &&
      ticket.status !== "CLOSED"
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Feedback can only be submitted for resolved or closed tickets",
      });
    }

    // Prevent duplicate feedback
    if (ticket.feedback) {
      return res.status(400).json({
        success: false,
        message: "Feedback has already been submitted for this ticket",
      });
    }

    // Customers can only submit feedback for their own tickets
    if (req.user.role === "CUSTOMER") {
      if (ticket.customer.userId !== userId) {
        return res.status(403).json({
          success: false,
          message:
            "You can only submit feedback for your own tickets",
        });
      }
    }

    const feedback = await prisma.feedback.create({
      data: {
        rating: Number(rating),
        comment: comment?.trim() || null,
        ticketId: ticket.id,
        customerId: ticket.customerId,
        submittedById: userId,
      },
      include: {
        customer: true,
        ticket: true,
        submittedBy: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
          },
        },
      },
    });

    return res.status(201).json({
      success: true,
      message: "Feedback submitted successfully",
      feedback,
    });
  } catch (error) {
    console.error("Submit feedback error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to submit feedback",
    });
  }
};

// ======================================================
// GET FEEDBACK FOR A TICKET
// ======================================================

const getTicketFeedback = async (req, res) => {
  try {
    const ticketIdentifier = String(req.params.ticketId).trim();
    const userId = Number(req.user.id);

    if (!ticketIdentifier) {
      return res.status(400).json({
        success: false,
        message: "Ticket ID or ticket number is required",
      });
    }

    let ticket;

    // Find ticket by ID OR ticket number
    if (/^\d+$/.test(ticketIdentifier)) {
      ticket = await prisma.ticket.findUnique({
        where: {
          id: Number(ticketIdentifier),
        },
        include: {
          customer: true,
          feedback: {
            include: {
              customer: true,
              submittedBy: {
                select: {
                  id: true,
                  name: true,
                  email: true,
                  role: true,
                },
              },
            },
          },
        },
      });
    } else {
      ticket = await prisma.ticket.findUnique({
        where: {
          ticketNumber: ticketIdentifier,
        },
        include: {
          customer: true,
          feedback: {
            include: {
              customer: true,
              submittedBy: {
                select: {
                  id: true,
                  name: true,
                  email: true,
                  role: true,
                },
              },
            },
          },
        },
      });
    }

    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: "Ticket not found",
      });
    }

    // Customers can only view feedback for their own tickets
    if (req.user.role === "CUSTOMER") {
      if (ticket.customer.userId !== userId) {
        return res.status(403).json({
          success: false,
          message:
            "You can only view feedback for your own tickets",
        });
      }
    }

    // No feedback available
    if (!ticket.feedback) {
      return res.status(404).json({
        success: false,
        message: "Feedback not found",
      });
    }

    return res.status(200).json({
      success: true,
      feedback: ticket.feedback,
    });
  } catch (error) {
    console.error("Get ticket feedback error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch feedback",
    });
  }
};

// ======================================================
// GET ALL FEEDBACK
// ======================================================

const getAllFeedback = async (req, res) => {
  try {
    const feedback = await prisma.feedback.findMany({
      include: {
        customer: true,
        ticket: true,
        submittedBy: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return res.status(200).json({
      success: true,
      count: feedback.length,
      feedback,
    });
  } catch (error) {
    console.error("Get all feedback error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch feedback",
    });
  }
};

// ======================================================
// EXPORT CONTROLLERS
// ======================================================

module.exports = {
  submitFeedback,
  getTicketFeedback,
  getAllFeedback,
};