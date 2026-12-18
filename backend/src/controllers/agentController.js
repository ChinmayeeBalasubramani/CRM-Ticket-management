const prisma = require("../config/db");

// ==========================================
// GET ALL SUPPORT AGENTS
// ==========================================

const getAllAgents = async (req, res) => {
  try {
    const agents = await prisma.user.findMany({
      where: {
        role: "SUPPORT_AGENT",
      },

      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        role: true,
        isActive: true,
      },

      orderBy: {
        name: "asc",
      },
    });

    return res.status(200).json({
      success: true,
      count: agents.length,
      agents,
    });
  } catch (error) {
    console.error("Get agents error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch support agents",
    });
  }
};

// ==========================================
// UPDATE AGENT STATUS
// ==========================================

const updateAgentStatus = async (req, res) => {
  try {
    const agentId = Number(req.params.id);
    const { isActive } = req.body;

    if (!Number.isInteger(agentId) || agentId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid agent ID",
      });
    }

    if (typeof isActive !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "isActive must be true or false",
      });
    }

    const agent = await prisma.user.findFirst({
      where: {
        id: agentId,
        role: "SUPPORT_AGENT",
      },
    });

    if (!agent) {
      return res.status(404).json({
        success: false,
        message: "Support agent not found",
      });
    }

    const updatedAgent = await prisma.user.update({
      where: {
        id: agentId,
      },

      data: {
        isActive,
      },

      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        role: true,
        isActive: true,
      },
    });

    return res.status(200).json({
      success: true,
      message: isActive
        ? "Agent activated successfully"
        : "Agent deactivated successfully",
      agent: updatedAgent,
    });
  } catch (error) {
    console.error("Update agent status error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update agent status",
    });
  }
};

// ==========================================
// EXPORT CONTROLLERS
// ==========================================

module.exports = {
  getAllAgents,
  updateAgentStatus,
};