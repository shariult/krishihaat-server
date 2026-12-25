import mongoose from "mongoose";

import User from "./User.js";

// blocks query injection such as { "email": { "$ne": null } }
mongoose.set("sanitizeFilter", true);

async function connectDB() {
  if (!process.env.MONGODB_URI) {
    console.log("MONGODB_URI not set, skipping database.");
    return;
  }

  await mongoose
    .connect(process.env.MONGODB_URI)
    .then(function () {
      console.log("Connection Successful!");
    })
    .catch(function (err) {
      console.log("Connection Failed!", err);
    });
}

const connection = connectDB();

export default { User, connection };
