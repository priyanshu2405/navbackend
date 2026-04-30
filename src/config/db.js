import mongoose from "mongoose";

const connectDB = async () => {
  console.log("Connecting to MongoDB with URI:", process.env.MONGO_URI.replace(/:\/\/.*@/, '://<credentials-hidden>@'));
  try {
    await mongoose.connect(process.env.MONGO_URI, {
      serverSelectionTimeoutMS: 30000, // Increase from 10s to 30s
      socketTimeoutMS: 45000, // Increase socket timeout
      connectTimeoutMS: 30000,
      bufferTimeoutMS: 30000,
      maxPoolSize: 1,
      minPoolSize: 1,
    });
    console.log("MongoDB Connected");
  } catch (err) {
    console.error("[DB Connection Error]:", err.message);
    process.exit(1);
  }
};

export default connectDB;
