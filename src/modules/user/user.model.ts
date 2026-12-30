import { InferSchemaType, Schema, model } from "mongoose";
import { DISTRICTS, ROLES } from "../../utils/enums.js";

/*
 * BetterAuth owns this collection.
 */
const userSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      index: true,
    },
    emailVerified: { type: Boolean, default: false },
    image: { type: String, trim: true },
    role: { type: String, enum: ROLES, default: "user", index: true },
    phone: { type: String, trim: true },
    district: { type: String, enum: DISTRICTS },
    address: { type: String, trim: true },
    farmName: { type: String, trim: true },
    isVerified: { type: Boolean, default: false },
    createdAt: { type: Date },
    updatedAt: { type: Date },
  },
  {
    collection: "user",
    timestamps: false,
    versionKey: false,
    autoIndex: false, // do not create indexes on BetterAuth's collection
  },
);

type TUser = InferSchemaType<typeof userSchema>;

const User = model("User", userSchema);

export type { TUser };
export default User;
