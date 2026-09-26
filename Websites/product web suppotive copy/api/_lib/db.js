import mongoose from "mongoose";

const MONGODB_URI = process.env.MONGODB_URI;

// Serverless functions can be invoked many times against the same warm
// container, so we cache the connection on `global` instead of reconnecting
// to MongoDB on every request.
let cached = global._mongoose;
if (!cached) {
  cached = global._mongoose = { conn: null, promise: null };
}

export async function connectDB() {
  if (cached.conn) return cached.conn;

  if (!MONGODB_URI) {
    throw new Error(
      "MONGODB_URI is not set. Add it in your .env (local) or Vercel Project Settings > Environment Variables."
    );
  }

  if (!cached.promise) {
    cached.promise = mongoose
      .connect(MONGODB_URI, { bufferCommands: false })
      .then((m) => m);
  }

  cached.conn = await cached.promise;
  return cached.conn;
}
