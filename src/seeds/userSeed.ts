import "dotenv/config";
import mongoose from "mongoose";

import connectDB from "../config/db.js";
import runSeed from "./runSeed.js";

try {
  await connectDB();
  const result = await runSeed(process.argv.includes("--reset"));
  console.log(result.message);
  if (!result.seeded) {
    console.log(
      "Run `pnpm seed --reset` to DELETE all crops, batches, orders and payments and seed again.",
    );
  }
} catch (err) {
  console.error(err);
  process.exitCode = 1;
} finally {
  await mongoose.connection.close();
}
