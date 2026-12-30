import mongoose from "mongoose";

/* Shared by every request on the same server instance */
let connection: Promise<typeof mongoose> | null = null;

async function connectDB() {
  if (mongoose.connection.readyState === 1) return;

  if (!process.env.MONGODB_URI) {
    throw new Error("MONGODB_URI is not set");
  }

  connection ??= mongoose
    .connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 10000 })
    .catch(function (err) {
      // forget the failed attempt, so the next request tries again
      connection = null;
      console.log("Connection Failed!", err);
      throw err;
    });

  await connection;
}

export default connectDB;
