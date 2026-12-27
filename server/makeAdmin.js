const mongoose = require("mongoose");
const dotenv = require("dotenv");
const path = require("path");
const bcrypt = require("bcryptjs");
const User = require("./models/User");

dotenv.config({ path: path.join(__dirname, ".env") });

async function makeAdmin() {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    const name = process.env.ADMIN_NAME;
    const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    const password = process.env.ADMIN_PASSWORD;
    const phone = process.env.ADMIN_PHONE;

    if (!name || !email || !password || !phone) {
      throw new Error(
        "Please check ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD and ADMIN_PHONE in server/.env",
      );
    }

    if (password.length < 6) {
      throw new Error("Admin password must contain at least 6 characters.");
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    let user = await User.findOne({ email });

    if (user) {
      user.name = name;
      user.password = hashedPassword;
      user.phone = phone;
      user.role = "admin";
      user.wholesaleApproved = false;

      await user.save();

      console.log("Existing account updated as admin!");
    } else {
      user = await User.create({
        name,
        email,
        password: hashedPassword,
        phone,
        role: "admin",
        wholesaleApproved: false,
      });

      console.log("New admin account created successfully!");
    }

    console.log("Email:", user.email);
    console.log("Role:", user.role);
  } catch (error) {
    console.error("Error:", error.message);
  } finally {
    await mongoose.disconnect();
  }
}

makeAdmin();
