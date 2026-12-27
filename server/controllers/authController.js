const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// Generate JWT token
const createToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: "7d",
  });
};

// Register customer
const register = async (req, res) => {
  try {
    const { name, email, password, phone, role } = req.body;

    if (!name || !email || !password || !phone) {
      return res.status(400).json({
        message: "Please fill all required fields",
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        message: "Password must contain at least 6 characters",
      });
    }

    const existingUser = await User.findOne({
      email: email.toLowerCase(),
    });

    if (existingUser) {
      return res.status(409).json({
        message: "Email already registered",
      });
    }

    // Customers cannot register themselves as admins.
    const customerRole = role === "wholesale" ? "wholesale" : "retail";

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await User.create({
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
      phone,
      role: customerRole,
      wholesaleApproved: false,
    });

    res.status(201).json({
      message: "Registration successful",
      token: createToken(user._id),
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        wholesaleApproved: user.wholesaleApproved,
      },
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// Login customer or admin
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "Please enter email and password",
      });
    }

    const user = await User.findOne({
      email: email.toLowerCase(),
    }).select("+password");

    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    res.json({
      message: "Login successful",
      token: createToken(user._id),
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        wholesaleApproved: user.wholesaleApproved,
      },
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// Get all registered customers (admin only)
const getAllCustomers = async (req, res) => {
  try {
    const customers = await User.find({
      role: { $ne: "admin" },
    })
      .select("name email phone role wholesaleApproved createdAt")
      .sort({ createdAt: -1 });

    res.json({
      count: customers.length,
      customers,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// Get pending wholesale applications (admin only)
const getPendingWholesaleRequests = async (req, res) => {
  try {
    const customers = await User.find({
      role: "wholesale",
      wholesaleApproved: false,
    })
      .select("name email phone role wholesaleApproved createdAt")
      .sort({ createdAt: -1 });

    res.json({
      count: customers.length,
      customers,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// Approve wholesale customer (admin only)
const approveWholesale = async (req, res) => {
  try {
    const user = await User.findOneAndUpdate(
      {
        _id: req.params.id,
        role: "wholesale",
        wholesaleApproved: false,
      },
      {
        wholesaleApproved: true,
      },
      {
        new: true,
        runValidators: true,
      },
    ).select("-password");

    if (!user) {
      return res.status(404).json({
        message: "Pending wholesale customer not found",
      });
    }

    res.json({
      message: "Wholesale application approved",
      user,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

module.exports = {
  register,
  login,
  getAllCustomers,
  getPendingWholesaleRequests,
  approveWholesale,
};
