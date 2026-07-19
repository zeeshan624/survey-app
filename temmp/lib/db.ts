import mongoose from "mongoose";

const MONGODB_URI = process.env.MONGODB_URI as string;

if (!MONGODB_URI) {
  throw new Error("MONGODB_URI .env.local me set karein");
}

let cached = (global as any).mongoose;

if (!cached) {
  cached = (global as any).mongoose = { conn: null, promise: null };
}

export async function connectDB() {
  if (cached.conn) return cached.conn;

  if (!cached.promise) {
    cached.promise = mongoose
      .connect(MONGODB_URI, { bufferCommands: false })
      .then((m) => m);
  }

  cached.conn = await cached.promise;

  // Sab models yahan import karte hain taake hamesha register rahein
  await import("@/lib/models/MasterRecord");
  await import("@/lib/models/Folder");
  await import("@/lib/models/SurveyField");
  await import("@/lib/models/Survey");
  await import("@/lib/models/SurveyResponse");
  await import("@/lib/models/ImportJob");

  return cached.conn;
}