const express = require("express");

const router = express.Router();

const {
  getAllCustomers,
  getCustomerById,
  createCustomer,
  updateCustomer,
  deleteCustomer,
  getMyCustomer,
} = require("../controllers/customerController");

const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

// ==========================================
// GET ALL CUSTOMERS
// SUPER_ADMIN, SUPPORT_MANAGER, SUPPORT_AGENT
// ==========================================

router.get(
  "/",
  authMiddleware,
  roleMiddleware(
    "SUPER_ADMIN",
    "SUPPORT_MANAGER",
    "SUPPORT_AGENT"
  ),
  getAllCustomers
);


// ==========================================
// GET LOGGED-IN CUSTOMER PROFILE
// CUSTOMER ONLY
// ==========================================

router.get(
  "/me",
  authMiddleware,
  roleMiddleware("CUSTOMER"),
  getMyCustomer
);


// ==========================================
// GET SINGLE CUSTOMER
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
  getCustomerById
);


// ==========================================
// CREATE CUSTOMER
// SUPER_ADMIN, SUPPORT_MANAGER
// ==========================================

router.post(
  "/",
  authMiddleware,
  roleMiddleware(
    "SUPER_ADMIN",
    "SUPPORT_MANAGER"
  ),
  createCustomer
);


// ==========================================
// UPDATE CUSTOMER
// SUPER_ADMIN, SUPPORT_MANAGER
// ==========================================

router.put(
  "/:id",
  authMiddleware,
  roleMiddleware(
    "SUPER_ADMIN",
    "SUPPORT_MANAGER"
  ),
  updateCustomer
);


// ==========================================
// DELETE CUSTOMER
// SUPER_ADMIN, SUPPORT_MANAGER
// ==========================================

router.delete(
  "/:id",
  authMiddleware,
  roleMiddleware(
    "SUPER_ADMIN",
    "SUPPORT_MANAGER"
  ),
  deleteCustomer
);


module.exports = router;