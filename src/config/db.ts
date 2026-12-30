import mongoose from "mongoose";

declare global {
  var _mongoosePromise: Promise<typeof mongoose> | undefined;
}

function connectDB() {
  if (!process.env.MONGODB_URI) {
    throw new Error("MONGODB_URI is not set");
  }

  globalThis._mongoosePromise ??= mongoose.connect(process.env.MONGODB_URI);
  return globalThis._mongoosePromise;
}

export default connectDB;
