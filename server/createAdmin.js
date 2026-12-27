const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const dotenv = require("dotenv");
const path = require("path");
const User = require("./models/User");

dotenv.config({ path: path.join(__dirname, ".env") });

async function createAdmin() {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    const name = process.env.ADMIN_NAME;
    const email = process.env.ADMIN_EMAIL?.toLowerCase();
    const password = process.env.ADMIN_PASSWORD;
    const phone = process.env.ADMIN_PHONE;

    if (!name || !email || !password || !phone) {
      throw new Error("Admin details are missing in server/.env");
    }

    if (password.length < 6) {
      throw new Error("Admin password must contain at least 6 characters.");
    }

    const existingAdmin = await User.findOne({ email });

    if (existingAdmin) {
      throw new Error(
        "This email is already registered. Choose another email.",
      );
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    await User.create({
      name,
      email,
      password: hashedPassword,
      phone,
      role: "admin",
      wholesaleApproved: false,
    });

    console.log("Admin account created successfully!");
  } catch (error) {
    console.error("Admin creation failed:", error.message);
  } finally {
    await mongoose.disconnect();
  }
}

createAdmin();
