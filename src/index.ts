// imports //

import "dotenv/config";
import express from "express";
import type { Request, Response, NextFunction } from "express";
import cors from "cors";

// custom imports //

import "./models/index.js";
import { ExpressError } from "./utils/errorHandler.js";
import indexRoutes from "./routes/indexRouter.js";

const PORT = process.env.PORT || 5000;
const app = express();

// configuration //

app.use(express.json());
app.use(cors({ origin: process.env.CLIENT_URL }));

// routes //

app.use("/", indexRoutes);

// Error Handler //

app.all(
  "/{*splat}",
  function (req: Request, res: Response, next: NextFunction) {
    next(new ExpressError("Page Not Found", 404));
  },
);

app.use(function (err: any, req: Request, res: Response, next: NextFunction) {
  let statusCode = err.statusCode || 500;
  let message = err.message || "Something Went Wrong!";

  if (err.code === 11000) {
    statusCode = 409;
    message = "Already exists";
  }

  let stack = undefined;
  if (process.env.NODE_ENV === "dev") {
    stack = err.stack;
  }

  res.status(statusCode);

  res.send({ statusCode, message, stack });
});

// Server

app.listen(PORT, function () {
  console.log(`Server Running on Port: ${PORT}`);
});
