const prisma = require("../config/db");

// ==========================================
// NOTIFICATION HELPER
// ==========================================

const createNotification = async ({
  userId,
  ticketId,
  type,
  title,
  message,
}) => {
  try {
    if (!userId) {
      return;
    }

    await prisma.notification.create({
      data: {
        userId: Number(userId),
        ticketId: ticketId ? Number(ticketId) : null,
        type,
        title,
        message,
      },
    });
  } catch (error) {
    // Notification failure should not break ticket operations
    console.error("Notification creation error:", error);
  }
};

// ==========================================
// GET ALL TICKETS
// ==========================================

const getAllTickets = async (req, res) => {
  try {
    const { id, role } = req.user;

    let where = {};

    // CUSTOMER → only their own tickets
    if (role === "CUSTOMER") {
      const customer = await prisma.customer.findUnique({
        where: {
          userId: Number(id),
        },
      });

      if (!customer) {
        return res.status(200).json({
          success: true,
          count: 0,
          tickets: [],
        });
      }

      where.customerId = customer.id;
    }

    // SUPPORT_AGENT → only tickets assigned to them
    if (role === "SUPPORT_AGENT") {
      where.assignedAgentId = Number(id);
    }

    const tickets = await prisma.ticket.findMany({
      where,

      orderBy: {
        createdAt: "desc",
      },

      include: {
        customer: true,

        createdBy: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
          },
        },

        assignedAgent: {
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
      count: tickets.length,
      tickets,
    });
  } catch (error) {
    console.error("Get tickets error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch tickets",
    });
  }
};

// ==========================================
// GET SINGLE TICKET
// ==========================================

const getTicketById = async (req, res) => {
  try {
    const ticketId = Number(req.params.id);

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

        createdBy: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
          },
        },

        assignedAgent: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
          },
        },

        comments: {
          where:
            req.user.role === "CUSTOMER"
              ? { type: { not: "INTERNAL" } }
              : {},
          include: {
            user: {
              select: {
                id: true,
                name: true,
                role: true,
              },
            },
          },

          orderBy: {
            createdAt: "asc",
          },
        },
      },
    });

    // ==========================================
    // CHECK TICKET EXISTS
    // ==========================================

    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: "Ticket not found",
      });
    }

    // ==========================================
    // CUSTOMER OWNERSHIP CHECK
    // ==========================================

    // A customer can only view their own tickets.
    if (req.user.role === "CUSTOMER") {
      if (
        !ticket.customer ||
        ticket.customer.userId !== Number(req.user.id)
      ) {
        return res.status(403).json({
          success: false,
          message: "You can only view your own tickets",
        });
      }
    }

    // ==========================================
    // SUPPORT AGENT ACCESS CHECK
    // ==========================================

    // A support agent can only view tickets
    // assigned to that agent.
    if (req.user.role === "SUPPORT_AGENT") {
      if (ticket.assignedAgentId !== Number(req.user.id)) {
        return res.status(403).json({
          success: false,
          message: "You can only view tickets assigned to you",
        });
      }
    }

    return res.status(200).json({
      success: true,
      ticket,
    });
  } catch (error) {
    console.error("Get ticket error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch ticket",
    });
  }
};

// ==========================================
// CREATE TICKET
// ==========================================

const createTicket = async (req, res) => {
  try {
    const {
      subject,
      description,
      category,
      priority,
    } = req.body;

    // Basic validation
    if (!subject || !description) {
      return res.status(400).json({
        success: false,
        message: "Subject and description are required",
      });
    }

    // Get logged-in user from JWT
    const userId = Number(req.user.id);
    const role = req.user.role;

    let customerId;
    const createdById = userId;

    // ==========================================
    // CUSTOMER
    // ==========================================

    if (role === "CUSTOMER") {
      const customer = await prisma.customer.findUnique({
        where: {
          userId: userId,
        },
      });

      if (!customer) {
        return res.status(404).json({
          success: false,
          message: "Customer profile not found for this account",
        });
      }

      customerId = customer.id;
    }

    // ==========================================
    // STAFF USER
    // ==========================================

    else {
      customerId = Number(req.body.customerId);

      if (!customerId || isNaN(customerId)) {
        return res.status(400).json({
          success: false,
          message: "Valid customer ID is required",
        });
      }
    }

    // ==========================================
    // CHECK CUSTOMER
    // ==========================================

    const customer = await prisma.customer.findUnique({
      where: {
        id: customerId,
      },
    });

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: "Customer not found",
      });
    }

    // ==========================================
    // CHECK CREATING USER
    // ==========================================

    const creator = await prisma.user.findUnique({
      where: {
        id: createdById,
      },
    });

    if (!creator) {
      return res.status(404).json({
        success: false,
        message: "Creating user not found",
      });
    }

    // ==========================================
    // GENERATE TICKET NUMBER
    // ==========================================

    const ticketNumber = `TKT-${Date.now()}`;

    // ==========================================
    // CALCULATE SLA
    // ==========================================

    const slaHours = {
      LOW: {
        response: 8,
        resolution: 48,
      },

      MEDIUM: {
        response: 4,
        resolution: 24,
      },

      HIGH: {
        response: 2,
        resolution: 12,
      },

      URGENT: {
        response: 1,
        resolution: 4,
      },
    };

    const selectedPriority = priority || "MEDIUM";
    const sla = slaHours[selectedPriority] || slaHours.MEDIUM;

    const now = new Date();

    const slaResponseAt = new Date(
      now.getTime() + sla.response * 60 * 60 * 1000
    );

    const slaResolutionAt = new Date(
      now.getTime() + sla.resolution * 60 * 60 * 1000
    );

    // ==========================================
    // CREATE TICKET
    // ==========================================

    const ticket = await prisma.ticket.create({
      data: {
        ticketNumber,

        subject: subject.trim(),

        description: description.trim(),

        category: category || "General",

        priority: selectedPriority,

        status: "OPEN",

        slaResponseAt,

        slaResolutionAt,

        customerId: customerId,

        createdById: createdById,
      },

      include: {
        customer: true,

        createdBy: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
          },
        },
      },
    });

    // ==========================================
    // CREATE TICKET CREATED NOTIFICATION
    // ==========================================

    if (customer.userId) {
      await createNotification({
        userId: customer.userId,
        ticketId: ticket.id,
        type: "TICKET_CREATED",
        title: "Ticket Created",
        message: `Your ticket ${ticket.ticketNumber} has been created successfully.`,
      });
    }

    // ==========================================
    // CREATOR NOTIFICATION
    // ==========================================

    await createNotification({
      userId: createdById,
      ticketId: ticket.id,
      type: "TICKET_CREATED",
      title: "Ticket Created",
      message: `Ticket ${ticket.ticketNumber} was created successfully.`,
    });

    return res.status(201).json({
      success: true,
      message: "Ticket created successfully",
      ticket,
    });
  } catch (error) {
    console.error("Create ticket error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create ticket",
    });
  }
};

// ==========================================
// UPDATE TICKET
// ==========================================

const updateTicket = async (req, res) => {
  try {
    const ticketId = Number(req.params.id);

    if (!Number.isInteger(ticketId) || ticketId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid ticket ID",
      });
    }

    const {
      subject,
      description,
      category,
      status,
      priority,
      assignedAgentId,
    } = req.body;

    // ==========================================
    // CHECK TICKET
    // ==========================================

    const existingTicket = await prisma.ticket.findUnique({
      where: {
        id: ticketId,
      },

      include: {
        customer: true,
      },
    });

    if (!existingTicket) {
      return res.status(404).json({
        success: false,
        message: "Ticket not found",
      });
    }

    // ==========================================
    // PREPARE UPDATE DATA
    // ==========================================

    const updateData = {};

    if (subject !== undefined) {
      updateData.subject = subject;
    }

    if (description !== undefined) {
      updateData.description = description;
    }

    if (category !== undefined) {
      updateData.category = category;
    }

    if (status !== undefined) {
      updateData.status = status;
    }

    if (priority !== undefined) {
      updateData.priority = priority;
    }

    if (assignedAgentId !== undefined) {
      updateData.assignedAgentId =
        assignedAgentId === null
          ? null
          : Number(assignedAgentId);
    }

    // ==========================================
    // RECORD RESOLVED TIME
    // ==========================================

    if (
      status === "RESOLVED" &&
      existingTicket.status !== "RESOLVED"
    ) {
      updateData.resolvedAt = new Date();
    }

    // ==========================================
    // RECORD CLOSED TIME
    // ==========================================

    if (
      status === "CLOSED" &&
      existingTicket.status !== "CLOSED"
    ) {
      updateData.closedAt = new Date();
    }

    // ==========================================
    // UPDATE TICKET
    // ==========================================

    const updatedTicket = await prisma.ticket.update({
      where: {
        id: ticketId,
      },

      data: updateData,

      include: {
        customer: true,

        assignedAgent: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
          },
        },
      },
    });

    // ==========================================
    // STATUS CHANGE NOTIFICATION
    // ==========================================

    if (
      status !== undefined &&
      status !== existingTicket.status &&
      existingTicket.customer?.userId
    ) {
      await createNotification({
        userId: existingTicket.customer.userId,
        ticketId: ticketId,
        type: "STATUS_CHANGED",
        title: "Ticket Status Updated",
        message: `Your ticket ${existingTicket.ticketNumber} status changed to ${status}.`,
      });
    }

    // ==========================================
    // RESOLVED NOTIFICATION
    // ==========================================

    if (
      status === "RESOLVED" &&
      existingTicket.status !== "RESOLVED" &&
      existingTicket.customer?.userId
    ) {
      await createNotification({
        userId: existingTicket.customer.userId,
        ticketId: ticketId,
        type: "TICKET_RESOLVED",
        title: "Ticket Resolved",
        message: `Your ticket ${existingTicket.ticketNumber} has been resolved.`,
      });
    }

    return res.status(200).json({
      success: true,
      message: "Ticket updated successfully",
      ticket: updatedTicket,
    });
  } catch (error) {
    console.error("Update ticket error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update ticket",
    });
  }
};

// ==========================================
// DELETE TICKET
// ==========================================

const deleteTicket = async (req, res) => {
  try {
    const ticketId = Number(req.params.id);

    if (!Number.isInteger(ticketId) || ticketId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid ticket ID",
      });
    }

    // Check ticket
    const existingTicket = await prisma.ticket.findUnique({
      where: {
        id: ticketId,
      },
    });

    if (!existingTicket) {
      return res.status(404).json({
        success: false,
        message: "Ticket not found",
      });
    }

    // Delete ticket
    await prisma.ticket.delete({
      where: {
        id: ticketId,
      },
    });

    return res.status(200).json({
      success: true,
      message: "Ticket deleted successfully",
    });
  } catch (error) {
    console.error("Delete ticket error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete ticket",
    });
  }
};

// ==========================================
// ASSIGN TICKET TO AGENT
// ==========================================

const assignTicket = async (req, res) => {
  try {
    const ticketId = Number(req.params.id);
    const { agentId } = req.body;

    // ==========================================
    // CHECK TICKET ID
    // ==========================================

    if (!Number.isInteger(ticketId) || ticketId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid ticket ID",
      });
    }

    // ==========================================
    // CHECK AGENT ID
    // ==========================================

    const assignedAgentId = Number(agentId);

    if (
      !Number.isInteger(assignedAgentId) ||
      assignedAgentId <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid agent ID is required",
      });
    }

    // ==========================================
    // CHECK TICKET
    // ==========================================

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
    // CHECK AGENT
    // ==========================================

    const agent = await prisma.user.findUnique({
      where: {
        id: assignedAgentId,
      },
    });

    if (!agent) {
      return res.status(404).json({
        success: false,
        message: "Agent not found",
      });
    }

    if (agent.role !== "SUPPORT_AGENT") {
      return res.status(400).json({
        success: false,
        message: "Selected user is not a support agent",
      });
    }

    if (!agent.isActive) {
      return res.status(400).json({
        success: false,
        message: "Selected agent is inactive",
      });
    }

    // ==========================================
    // ASSIGN TICKET
    // ==========================================

    const updatedTicket = await prisma.ticket.update({
      where: {
        id: ticketId,
      },

      data: {
        assignedAgentId: assignedAgentId,

        status:
          ticket.status === "OPEN"
            ? "ASSIGNED"
            : ticket.status,
      },

      include: {
        customer: true,

        assignedAgent: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
          },
        },

        createdBy: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
          },
        },
      },
    });

    // ==========================================
    // AGENT NOTIFICATION
    // ==========================================

    await createNotification({
      userId: assignedAgentId,
      ticketId: ticketId,
      type: "TICKET_ASSIGNED",
      title: "Ticket Assigned",
      message: `Ticket ${ticket.ticketNumber} has been assigned to you.`,
    });

    // ==========================================
    // CUSTOMER NOTIFICATION
    // ==========================================

    if (ticket.customer?.userId) {
      await createNotification({
        userId: ticket.customer.userId,
        ticketId: ticketId,
        type: "TICKET_ASSIGNED",
        title: "Ticket Assigned",
        message: `Your ticket ${ticket.ticketNumber} has been assigned to a support agent.`,
      });
    }

    return res.status(200).json({
      success: true,
      message: "Ticket assigned successfully",
      ticket: updatedTicket,
    });
  } catch (error) {
    console.error("Assign ticket error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to assign ticket",
    });
  }
};

// ==========================================
// EXPORT
// ==========================================

module.exports = {
  getAllTickets,
  getTicketById,
  createTicket,
  updateTicket,
  deleteTicket,
  assignTicket,
};
