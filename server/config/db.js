const mongoose = require("mongoose");

const connectDB = async () => {
  try {
    const mongoURI = process.env.MONGO_URI?.trim();

    if (!mongoURI) {
      throw new Error("MONGO_URI is missing from server/.env");
    }

    console.log("MongoDB URI exists:", !!mongoURI);
    console.log(
      "Correct protocol:",
      mongoURI.startsWith("mongodb+srv://") ||
        mongoURI.startsWith("mongodb://"),
    );
    console.log(
      "Correct Atlas host:",
      mongoURI.includes("cluster0.3solabl.mongodb.net"),
    );

    await mongoose.connect(mongoURI);

    console.log("MongoDB Connected Successfully!");
  } catch (error) {
    console.error("MongoDB Connection Failed:", error.message);
    throw error;
  }
};

module.exports = connectDB;
