import type { NextFunction, Request, Response } from "express";
import { createRemoteJWKSet, type JWTPayload, jwtVerify } from "jose";

interface AuthPayload extends JWTPayload {
  role?: "admin" | "operator" | "user" | string;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthPayload;
    }
  }
}

async function verifyToken(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<Response | void> {
  const authHeader = req.headers.authorization;
  if (!authHeader) {
    return res.status(401).json({ message: "Please sign in first!" });
  }

  const token = authHeader.split(" ")[1];
  if (!token) {
    return res.status(401).json({ message: "Please sign in first!" });
  }

  const JWKS = createRemoteJWKSet(
    new URL(`${process.env.CLIENT_URL}/api/auth/jwks`),
  );

  try {
    const { payload } = await jwtVerify(token, JWKS);
    req.user = payload as AuthPayload;
    next();
  } catch (error) {
    return res.status(401).json({ message: "Invalid or expired token!" });
  }
}

async function verifyAdmin(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<Response | void> {
  if (req.user?.role !== "admin") {
    return res.status(403).json({ message: "You are not an Admin!" });
  }
  next();
}

async function verifyOperator(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<Response | void> {
  if (req.user?.role !== "operator") {
    return res.status(403).json({ message: "You are not a Operator!" });
  }
  next();
}

async function verifyUser(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<Response | void> {
  if (req.user?.role !== "user") {
    return res.status(403).json({ message: "You are not a User!" });
  }
  next();
}

export { verifyToken, verifyAdmin, verifyOperator, verifyUser };
