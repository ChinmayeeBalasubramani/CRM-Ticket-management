const express = require("express");

const {
  submitFeedback,
  getTicketFeedback,
  getAllFeedback,
} = require("../controllers/feedbackController");

const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

const router = express.Router();


// ======================================================
// SUBMIT FEEDBACK
// ======================================================

router.post(
  "/ticket/:ticketId",
  authMiddleware,
  roleMiddleware("CUSTOMER"),
  submitFeedback
);


// ======================================================
// GET FEEDBACK FOR ONE TICKET
// ======================================================

router.get(
  "/ticket/:ticketId",
  authMiddleware,
  roleMiddleware(
    "CUSTOMER",
    "SUPER_ADMIN",
    "SUPPORT_MANAGER",
    "SUPPORT_AGENT"
  ),
  getTicketFeedback
);


// ======================================================
// GET ALL FEEDBACK
// ======================================================

router.get(
  "/",
  authMiddleware,
  roleMiddleware(
    "SUPER_ADMIN",
    "SUPPORT_MANAGER",
    "SUPPORT_AGENT"
  ),
  getAllFeedback
);


module.exports = router;