const prisma = require("../config/db");

// ==========================================
// ADD COMMENT
// ==========================================

const addComment = async (req, res) => {
  try {
    const ticketId = Number(req.params.ticketId);
    const { message, type } = req.body;
    const userId = Number(req.user.id);

    if (!Number.isInteger(ticketId) || ticketId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid ticket ID",
      });
    }

    if (!message || !message.trim()) {
      return res.status(400).json({
        success: false,
        message: "Comment message is required",
      });
    }

    const ticket = await prisma.ticket.findUnique({
      where: {
        id: ticketId,
      },
      include: {
        customer: true,
      },
    });

    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: "Ticket not found",
      });
    }

    // ==========================================
    // CUSTOMER ACCESS CHECK
    // ==========================================

    if (req.user.role === "CUSTOMER") {
      if (
        !ticket.customer ||
        ticket.customer.userId !== Number(req.user.id)
      ) {
        return res.status(403).json({
          success: false,
          message: "You can only comment on your own tickets",
        });
      }
    }

    // ==========================================
    // SUPPORT AGENT ACCESS CHECK
    // ==========================================

    if (req.user.role === "SUPPORT_AGENT") {
      if (ticket.assignedAgentId !== Number(req.user.id)) {
        return res.status(403).json({
          success: false,
          message: "You can only comment on tickets assigned to you",
        });
      }
    }

    // ==========================================
    // COMMENT TYPE AUTHORIZATION
    // ==========================================

    let commentType;

    if (req.user.role === "CUSTOMER") {
      if (type && type !== "CUSTOMER") {
        return res.status(403).json({
          success: false,
          message: "Customers can only add customer comments",
        });
      }

      commentType = "CUSTOMER";
    } else if (req.user.role === "SUPPORT_AGENT") {
      if (type && type !== "AGENT") {
        return res.status(403).json({
          success: false,
          message: "Agents can only add agent comments",
        });
      }

      commentType = "AGENT";
    } else {
      commentType = type || "INTERNAL";

      if (!["AGENT", "INTERNAL"].includes(commentType)) {
        return res.status(400).json({
          success: false,
          message: "Invalid comment type",
        });
      }
    }

    const comment = await prisma.ticketComment.create({
      data: {
        message: message.trim(),
        type: commentType,
        ticketId,
        userId,
      },
      include: {
        user: {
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
      message: "Comment added successfully",
      comment,
    });
  } catch (error) {
    console.error("Add comment error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to add comment",
    });
  }
};

// ==========================================
// GET COMMENTS
// ==========================================

const getComments = async (req, res) => {
  try {
    const ticketId = Number(req.params.ticketId);

    if (!Number.isInteger(ticketId) || ticketId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid ticket ID",
      });
    }

    const ticket = await prisma.ticket.findUnique({
      where: {
        id: ticketId,
      },
      include: {
        customer: true,
      },
    });

    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: "Ticket not found",
      });
    }

    // ==========================================
    // CUSTOMER OWNERSHIP CHECK
    // ==========================================

    if (req.user.role === "CUSTOMER") {
      if (
        !ticket.customer ||
        ticket.customer.userId !== Number(req.user.id)
      ) {
        return res.status(403).json({
          success: false,
          message: "You can only view comments for your own tickets",
        });
      }
    }

    // ==========================================
    // SUPPORT AGENT ACCESS CHECK
    // ==========================================

    if (req.user.role === "SUPPORT_AGENT") {
      if (ticket.assignedAgentId !== Number(req.user.id)) {
        return res.status(403).json({
          success: false,
          message:
            "You can only view comments for tickets assigned to you",
        });
      }
    }

    const comments = await prisma.ticketComment.findMany({
      where: {
        ticketId,
        ...(req.user.role === "CUSTOMER"
          ? { type: { not: "INTERNAL" } }
          : {}),
      },
      orderBy: {
        createdAt: "asc",
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
          },
        },
      },
    });

    return res.status(200).json({
      success: true,
      count: comments.length,
      comments,
    });
  } catch (error) {
    console.error("Get comments error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch comments",
    });
  }
};

// ==========================================
// DELETE COMMENT
// ==========================================

const deleteComment = async (req, res) => {
  try {
    if (
      req.user.role !== "SUPER_ADMIN" &&
      req.user.role !== "SUPPORT_MANAGER"
    ) {
      return res.status(403).json({
        success: false,
        message: "You do not have permission to delete comments",
      });
    }

    const commentId = Number(req.params.id);

    if (!Number.isInteger(commentId) || commentId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid comment ID",
      });
    }

    const comment = await prisma.ticketComment.findUnique({
      where: {
        id: commentId,
      },
    });

    if (!comment) {
      return res.status(404).json({
        success: false,
        message: "Comment not found",
      });
    }

    await prisma.ticketComment.delete({
      where: {
        id: commentId,
      },
    });

    return res.status(200).json({
      success: true,
      message: "Comment deleted successfully",
    });
  } catch (error) {
    console.error("Delete comment error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete comment",
    });
  }
};

// ==========================================
// EXPORT CONTROLLERS
// ==========================================

module.exports = {
  addComment,
  getComments,
  deleteComment,
};