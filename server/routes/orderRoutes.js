const express = require("express");
const router = express.Router();

const {
  createOrder,
  verifyPayment,
  getMyOrders,
  getAllOrders,
  updateOrderStatus,
} = require("../controllers/orderController");

const { protect, adminOnly } = require("../middleware/authMiddleware");

// Create COD, WhatsApp or Online order
router.post("/", protect, createOrder);

// Verify Razorpay payment
router.post("/verify-payment", protect, verifyPayment);

// Customer orders
router.get("/my-orders", protect, getMyOrders);

// Admin orders
router.get("/admin/all", protect, adminOnly, getAllOrders);

router.patch("/admin/:id/status", protect, adminOnly, updateOrderStatus);

module.exports = router;
