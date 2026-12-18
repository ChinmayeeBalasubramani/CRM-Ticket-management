const express = require("express");

const {
  addComment,
  getComments,
  deleteComment,
} = require("../controllers/commentController");

const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

// Get all comments for a ticket
router.get(
  "/ticket/:ticketId",
  authMiddleware,
  getComments
);

// Add a comment to a ticket
router.post(
  "/ticket/:ticketId",
  authMiddleware,
  addComment
);

// Delete a comment
router.delete(
  "/:id",
  authMiddleware,
  deleteComment
);

module.exports = router;