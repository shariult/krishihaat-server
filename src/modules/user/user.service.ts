import User from "./user.model.js";
import { ROLES, type TRole } from "../../utils/enums.js";
import { ExpressError } from "../../utils/errorHandler.js";

async function listUsers(role?: string) {
  const filter = ROLES.includes(role as TRole) ? { role: role as TRole } : {};
  return User.find(filter).sort({ createdAt: -1 });
}

async function setVerified(id: string, isVerified: boolean) {
  const user = await User.findById(id);
  if (!user) throw new ExpressError("User not found", 404);
  if (user.role !== "operator") {
    throw new ExpressError("Only operators can be verified", 400);
  }

  // updateOne leaves the rest of BetterAuth's document as it is
  await User.updateOne({ _id: user._id }, { isVerified });
  return { _id: user._id, isVerified };
}

export default { listUsers, setVerified };
