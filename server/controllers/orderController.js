const Order = require("../models/Order");
const Product = require("../models/Product");
const mongoose = require("mongoose");
const crypto = require("crypto");
const razorpay = require("../config/razorpay");

// CREATE NEW ORDER
const createOrder = async (req, res) => {
  try {
    const { items, paymentMethod, deliveryMethod, address } = req.body;

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        message: "Your cart is empty",
      });
    }

    if (!["COD", "ONLINE", "WHATSAPP"].includes(paymentMethod)) {
      return res.status(400).json({
        message: "Invalid payment method",
      });
    }

    if (!["HOME_DELIVERY", "SHOP_PICKUP"].includes(deliveryMethod)) {
      return res.status(400).json({
        message: "Invalid delivery method",
      });
    }

    if (deliveryMethod === "HOME_DELIVERY" && !address?.trim()) {
      return res.status(400).json({
        message: "Delivery address is required",
      });
    }

    // Validate and combine duplicate products
    const quantities = new Map();

    for (const item of items) {
      if (
        !mongoose.isValidObjectId(item.product) ||
        !Number.isInteger(item.quantity) ||
        item.quantity < 1
      ) {
        return res.status(400).json({
          message: "Invalid product or quantity",
        });
      }

      const id = String(item.product);
      quantities.set(id, (quantities.get(id) || 0) + item.quantity);
    }

    const productIds = [...quantities.keys()];

    const products = await Product.find({
      _id: { $in: productIds },
      isActive: true,
    });

    if (products.length !== productIds.length) {
      return res.status(400).json({
        message: "One or more products are unavailable",
      });
    }

    // Calculate actual prices from database
    const orderItems = [];
    let totalAmount = 0;

    for (const product of products) {
      const quantity = quantities.get(String(product._id));

      if (product.stock < quantity) {
        return res.status(400).json({
          message: `Insufficient stock for ${product.name}`,
        });
      }

      const useWholesalePrice =
        req.user.role === "wholesale" && req.user.wholesaleApproved;

      const price = useWholesalePrice ? product.wholesalePrice : product.price;

      totalAmount += price * quantity;

      orderItems.push({
        product: product._id,
        name: product.name,
        quantity,
        price,
      });
    }

    totalAmount = Number(totalAmount.toFixed(2));

    // Create Razorpay order for ONLINE payments
    let razorpayOrder = null;

    if (paymentMethod === "ONLINE") {
      const amountInPaise = Math.round(totalAmount * 100);

      if (amountInPaise < 100) {
        return res.status(400).json({
          message: "Minimum online payment amount is ₹1",
        });
      }

      razorpayOrder = await razorpay.orders.create({
        amount: amountInPaise,
        currency: "INR",
        receipt: `jt_${Date.now()}_${crypto.randomBytes(4).toString("hex")}`,
      });
    }

    // Save order and reduce stock in one transaction
    const session = await mongoose.startSession();
    let savedOrder;

    try {
      await session.withTransaction(async () => {
        for (const product of products) {
          const quantity = quantities.get(String(product._id));

          const updated = await Product.updateOne(
            {
              _id: product._id,
              stock: { $gte: quantity },
            },
            {
              $inc: { stock: -quantity },
            },
            { session },
          );

          if (updated.modifiedCount !== 1) {
            throw new Error(
              `Stock changed for ${product.name}. Please try again.`,
            );
          }
        }

        const createdOrders = await Order.create(
          [
            {
              user: req.user._id,
              items: orderItems,
              totalAmount,
              paymentMethod,
              paymentStatus: "PENDING",
              razorpayOrderId: razorpayOrder?.id || null,
              deliveryMethod,
              address: deliveryMethod === "HOME_DELIVERY" ? address.trim() : "",
            },
          ],
          { session },
        );

        savedOrder = createdOrders[0];
      });
    } finally {
      await session.endSession();
    }

    // Response for ONLINE payment
    if (paymentMethod === "ONLINE") {
      return res.status(201).json({
        message: "Online payment order created",
        orderId: savedOrder._id,
        totalAmount,
        razorpayOrderId: razorpayOrder.id,
        amount: razorpayOrder.amount,
        currency: razorpayOrder.currency,
        keyId: process.env.RAZORPAY_KEY_ID,
      });
    }

    // Response for COD and WhatsApp
    return res.status(201).json({
      message: "Order placed successfully",
      orderId: savedOrder._id,
      totalAmount,
    });
  } catch (error) {
    console.error("Create order error:", error);

    return res.status(400).json({
      message: error.message,
    });
  }
};

// VERIFY RAZORPAY PAYMENT
const verifyPayment = async (req, res) => {
  try {
    const {
      orderId,
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    } = req.body;

    if (
      !orderId ||
      !razorpay_order_id ||
      !razorpay_payment_id ||
      !razorpay_signature
    ) {
      return res.status(400).json({
        message: "Missing payment verification details",
      });
    }

    if (!mongoose.isValidObjectId(orderId)) {
      return res.status(400).json({
        message: "Invalid order ID",
      });
    }

    // Find only the logged-in user's online order
    const order = await Order.findOne({
      _id: orderId,
      user: req.user._id,
      paymentMethod: "ONLINE",
    });

    if (!order) {
      return res.status(404).json({
        message: "Online order not found",
      });
    }

    if (order.razorpayOrderId !== razorpay_order_id) {
      return res.status(400).json({
        message: "Razorpay order ID mismatch",
      });
    }

    if (order.paymentStatus === "PAID") {
      return res.json({
        message: "Payment already verified",
        paymentStatus: "PAID",
      });
    }

    if (order.orderStatus === "CANCELLED") {
      return res.status(400).json({
        message: "This order has been cancelled",
      });
    }

    // Generate expected HMAC signature
    const generatedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    const expectedBuffer = Buffer.from(generatedSignature, "hex");
    const receivedBuffer = Buffer.from(razorpay_signature, "hex");

    if (
      expectedBuffer.length !== receivedBuffer.length ||
      !crypto.timingSafeEqual(expectedBuffer, receivedBuffer)
    ) {
      return res.status(400).json({
        message: "Payment signature verification failed",
      });
    }

    // Confirm payment details directly with Razorpay
    const payment = await razorpay.payments.fetch(razorpay_payment_id);

    const expectedAmount = Math.round(order.totalAmount * 100);

    if (
      payment.order_id !== razorpay_order_id ||
      payment.amount !== expectedAmount ||
      payment.currency !== "INR" ||
      payment.status !== "captured"
    ) {
      return res.status(400).json({
        message: "Payment is not captured or payment details do not match",
      });
    }

    // Update MongoDB only after successful verification
    const updatedOrder = await Order.findOneAndUpdate(
      {
        _id: orderId,
        user: req.user._id,
        paymentMethod: "ONLINE",
        paymentStatus: "PENDING",
        razorpayOrderId: razorpay_order_id,
      },
      {
        $set: {
          paymentStatus: "PAID",
          razorpayPaymentId: razorpay_payment_id,
          razorpaySignature: razorpay_signature,
        },
      },
      {
        new: true,
      },
    );

    if (!updatedOrder) {
      return res.status(409).json({
        message: "Order payment status changed. Please refresh your orders.",
      });
    }

    return res.json({
      message: "Payment verified successfully",
      paymentStatus: "PAID",
      orderId: updatedOrder._id,
    });
  } catch (error) {
    console.error("Payment verification error:", error);

    return res.status(500).json({
      message: "Unable to verify payment",
    });
  }
};

// GET CUSTOMER ORDERS
const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({
      user: req.user._id,
    }).sort({ createdAt: -1 });

    return res.json(orders);
  } catch (error) {
    return res.status(500).json({
      message: error.message,
    });
  }
};

// GET ALL ORDERS FOR ADMIN
const getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find()
      .populate("user", "name email phone")
      .sort({ createdAt: -1 });

    return res.json(orders);
  } catch (error) {
    return res.status(500).json({
      message: error.message,
    });
  }
};

// UPDATE ORDER STATUS (ADMIN)
const updateOrderStatus = async (req, res) => {
  try {
    const allowedStatuses = [
      "PLACED",
      "CONFIRMED",
      "SHIPPED",
      "DELIVERED",
      "CANCELLED",
    ];

    if (!allowedStatuses.includes(req.body.orderStatus)) {
      return res.status(400).json({
        message: "Invalid order status",
      });
    }

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      {
        orderStatus: req.body.orderStatus,
      },
      {
        new: true,
        runValidators: true,
      },
    ).populate("user", "name email phone");

    if (!order) {
      return res.status(404).json({
        message: "Order not found",
      });
    }

    return res.json(order);
  } catch (error) {
    return res.status(400).json({
      message: error.message,
    });
  }
};

module.exports = {
  createOrder,
  verifyPayment,
  getMyOrders,
  getAllOrders,
  updateOrderStatus,
};
