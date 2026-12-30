import "dotenv/config";
import mongoose from "mongoose";

import connection from "../config/db.js";

async function seedUser() {}

await connection;

seedUser()
  .then(function () {
    mongoose.connection.close();
  })
  .catch(function (err) {
    console.log(err);
  });
