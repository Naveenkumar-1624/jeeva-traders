const express = require("express");
const router = express.Router();

const {
  register,
  login,
  getAllCustomers,
  getPendingWholesaleRequests,
  approveWholesale,
} = require("../controllers/authController");

const { protect, adminOnly } = require("../middleware/authMiddleware");

// Customer registration
router.post("/register", register);

// Customer and admin login
router.post("/login", login);

// Admin: get all registered customers
router.get("/admin/customers", protect, adminOnly, getAllCustomers);

// Admin: get pending wholesale applications
router.get(
  "/admin/wholesale/pending",
  protect,
  adminOnly,
  getPendingWholesaleRequests,
);

// Admin: approve wholesale customer
router.patch("/wholesale/approve/:id", protect, adminOnly, approveWholesale);

module.exports = router;
