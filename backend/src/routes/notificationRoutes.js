const express = require("express");

const notificationController = require("../controllers/notificationController");

const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

const router = express.Router();

// Get notifications
router.get(
  "/",
  authMiddleware,
  roleMiddleware(
    "SUPER_ADMIN",
    "SUPPORT_MANAGER",
    "SUPPORT_AGENT",
    "CUSTOMER"
  ),
  notificationController.getNotifications
);

// Mark all notifications as read
router.put(
  "/read-all",
  authMiddleware,
  roleMiddleware(
    "SUPER_ADMIN",
    "SUPPORT_MANAGER",
    "SUPPORT_AGENT",
    "CUSTOMER"
  ),
  notificationController.markAllNotificationsAsRead
);

// Mark one notification as read
router.put(
  "/:id/read",
  authMiddleware,
  roleMiddleware(
    "SUPER_ADMIN",
    "SUPPORT_MANAGER",
    "SUPPORT_AGENT",
    "CUSTOMER"
  ),
  notificationController.markNotificationAsRead
);

module.exports = router;