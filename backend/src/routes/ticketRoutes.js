const express = require("express");

const {
  getAllTickets,
  getTicketById,
  createTicket,
  updateTicket,
  deleteTicket,
  assignTicket,
} = require("../controllers/ticketController");

const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

// ==========================================
// GET ALL TICKETS
// ==========================================

router.get(
  "/",
  authMiddleware,
  roleMiddleware(
    "SUPER_ADMIN",
    "SUPPORT_MANAGER",
    "SUPPORT_AGENT",
    "CUSTOMER"
  ),
  getAllTickets
);

// ==========================================
// GET SINGLE TICKET
// ==========================================

router.get(
  "/:id",
  authMiddleware,
  roleMiddleware(
    "SUPER_ADMIN",
    "SUPPORT_MANAGER",
    "SUPPORT_AGENT",
    "CUSTOMER"
  ),
  getTicketById
);

// ==========================================
// CREATE NEW TICKET
// ==========================================

router.post(
  "/",
  authMiddleware,
  roleMiddleware(
    "SUPER_ADMIN",
    "SUPPORT_MANAGER",
    "SUPPORT_AGENT",
    "CUSTOMER"
  ),
  createTicket
);

// ==========================================
// ASSIGN TICKET
// Only Super Admin and Support Manager
// ==========================================

router.put(
  "/:id/assign",
  authMiddleware,
  roleMiddleware(
    "SUPER_ADMIN",
    "SUPPORT_MANAGER"
  ),
  assignTicket
);

// ==========================================
// UPDATE TICKET
// Only Super Admin and Support Manager
// ==========================================

router.put(
  "/:id",
  authMiddleware,
  roleMiddleware(
    "SUPER_ADMIN",
    "SUPPORT_MANAGER"
  ),
  updateTicket
);

// ==========================================
// DELETE TICKET
// Only Super Admin and Support Manager
// ==========================================

router.delete(
  "/:id",
  authMiddleware,
  roleMiddleware(
    "SUPER_ADMIN",
    "SUPPORT_MANAGER"
  ),
  deleteTicket
);

module.exports = router;
