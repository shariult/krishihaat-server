import type { NextFunction, Request, Response } from "express";
import { createRemoteJWKSet, jwtVerify } from "jose";
import User from "../modules/user/user.model.js";
import type { TRole } from "../utils/enums.js";

type TAuthUser = {
  email: string;
  id?: string;
  role?: TRole;
  isVerified?: boolean;
};

declare global {
  namespace Express {
    interface Request {
      user?: TAuthUser;
    }
  }
}

// created once, so the public keys are cached between requests
const JWKS = createRemoteJWKSet(
  new URL(`${process.env.CLIENT_URL}/api/auth/jwks`),
);

async function verifyToken(req: Request, res: Response, next: NextFunction) {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) {
    res.status(401).json({ message: "Please sign in first!" });
    return;
  }

  try {
    const { payload } = await jwtVerify(token, JWKS);
    req.user = { email: String(payload.email) };
  } catch {
    res.status(401).json({ message: "Invalid or expired token!" });
    return;
  }

  next();
}

/* The role is read from the database, so a change applies immediately */
function checkRole(role: TRole, message: string) {
  return async function (req: Request, res: Response, next: NextFunction) {
    const user = await User.findOne({ email: req.user?.email });
    if (!user || user.role !== role) {
      res.status(403).json({ message });
      return;
    }

    req.user = {
      id: String(user._id),
      email: user.email,
      role,
      isVerified: user.isVerified,
    };
    next();
  };
}

const verifyUser = checkRole("user", "Only buyers can do this!");
const verifyOperator = checkRole("operator", "You are not an Operator!");
const verifyAdmin = checkRole("admin", "You are not an Admin!");

/* Any signed-in account, whatever its role */
async function verifySignedIn(req: Request, res: Response, next: NextFunction) {
  const user = await User.findOne({ email: req.user?.email });
  if (!user) {
    res.status(401).json({ message: "Please sign in first!" });
    return;
  }

  req.user = { id: String(user._id), email: user.email, role: user.role };
  next();
}

/* Use after verifyOperator */
function verifyVerified(req: Request, res: Response, next: NextFunction) {
  if (!req.user?.isVerified) {
    res.status(403).json({ message: "Your account is not verified yet!" });
    return;
  }
  next();
}

export {
  verifyToken,
  verifyUser,
  verifyOperator,
  verifyAdmin,
  verifyVerified,
  verifySignedIn,
};
