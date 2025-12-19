import mongoose from "mongoose";

export async function connectDB() {
  try {
    await mongoose.connect("mongodb+srv://rajnimase163:rajkkc@cluster0.8jh0kpq.mongodb.net/Chat_app?appName=Cluster0", {
      autoIndex: true,
    });
    console.log("✅ MongoDB connected");
  } catch (err) {
    console.error("❌ MongoDB error", err);
    process.exit(1);
  }
}
