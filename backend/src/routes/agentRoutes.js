const express = require("express");

const router = express.Router();

const {
  getAllAgents,
  updateAgentStatus,
} = require("../controllers/agentController");

const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

// ==========================================
// GET ALL SUPPORT AGENTS
// ==========================================

router.get(
  "/",
  authMiddleware,
  roleMiddleware("SUPER_ADMIN", "SUPPORT_MANAGER"),
  getAllAgents
);

// ==========================================
// UPDATE AGENT STATUS
// ==========================================

router.put(
  "/:id/status",
  authMiddleware,
  roleMiddleware("SUPER_ADMIN", "SUPPORT_MANAGER"),
  updateAgentStatus
);

module.exports = router;