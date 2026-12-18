const express = require("express");

const router = express.Router();

const {
  getMyProfile,
  updateMyProfile,
  changePassword,
} = require("../controllers/userController");

const authMiddleware = require("../middleware/authMiddleware");

// ==========================================
// GET MY PROFILE
// ==========================================

router.get(
  "/me",
  authMiddleware,
  getMyProfile
);

// ==========================================
// UPDATE MY PROFILE
// ==========================================

router.put(
  "/me",
  authMiddleware,
  updateMyProfile
);

// ==========================================
// CHANGE PASSWORD
// ==========================================

router.put(
  "/change-password",
  authMiddleware,
  changePassword
);

module.exports = router;