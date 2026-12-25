import type { Request, Response } from "express";
import { SignJWT } from "jose";

import db from "../models/index.js";
import { ExpressError } from "../utils/errorHandler.js";

function getHome(req: Request, res: Response) {
  res.send("API root route reached");
}

// Create a login token (JWT) that expires after 7 days
async function createToken(data: Record<string, unknown>) {
  if (!process.env.SECRET_KEY) {
    throw new Error("SECRET_KEY is not set in .env");
  }
  const secret = new TextEncoder().encode(process.env.SECRET_KEY);

  return await new SignJWT(data)
    .setProtectedHeader({ alg: "HS256" })
    .setExpirationTime("7d")
    .setIssuedAt()
    .sign(secret);
}

// Example: SignUp, SignIn Controller
// Express 5 sends errors from async functions to the Error Handler
async function signUp(req: Request, res: Response) {
  let newUser = await db.User.create(req.body);
  let { id, username, fullName, email, profileImage, about } = newUser;
  let jwtToken = await createToken({
    id,
    username,
    fullName,
    profileImage,
    email,
    about,
  });
  res.status(201).send({
    id,
    username,
    fullName,
    profileImage,
    email,
    jwtToken,
  });
}

async function signIn(req: Request, res: Response) {
  let foundUser = await db.User.findOne({
    email: req.body.email,
  });
  if (!foundUser) {
    throw new ExpressError("Invalid Email/Password.", 401);
  }

  let isMatch = await foundUser.comparePassword(req.body.password);
  if (!isMatch) {
    throw new ExpressError("Invalid Email/Password.", 401);
  }

  let { id, username, fullName, email, profileImage, about } = foundUser;
  let jwtToken = await createToken({
    id,
    username,
    fullName,
    profileImage,
    email,
    about,
  });
  res.send({
    id,
    username,
    fullName,
    profileImage,
    email,
    jwtToken,
  });
}

export default { getHome, signUp, signIn };
