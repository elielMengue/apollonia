import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config();

const uri = process.env.MONGODB_URI ?? "mongodb://localhost:27017/apollonia";
if (!uri) {
  throw new Error("MONGODB_URI must be defined in environment variables");
}

export async function connectToDatabase(): Promise<void> {
  if (mongoose.connection.readyState === 1) {
    return;
  }

  await mongoose.connect(uri!);
}

