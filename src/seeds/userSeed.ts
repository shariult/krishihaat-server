import "dotenv/config";
import mongoose from "mongoose";

import db from "../models/index.js";

async function seedUser() {}

await db.connection;

seedUser()
  .then(function () {
    mongoose.connection.close();
  })
  .catch(function (err) {
    console.log(err);
  });
