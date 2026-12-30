import { InferSchemaType, Schema, model } from "mongoose";
import { CROP_CATEGORIES } from "../../utils/enums.js";

const cropSchema = new Schema(
  {
    name: {
      type: String,
      required: [true, "Crop name is required"],
      unique: true,
      trim: true,
    },
    category: {
      type: String,
      required: [true, "Category is required"],
      enum: { values: CROP_CATEGORIES, message: "Invalid crop category" },
    },
    image: { type: String, trim: true },
    season: { type: String, trim: true },
    description: { type: String, trim: true },
    isActive: { type: Boolean, default: true },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
    versionKey: false,
  },
);

type TCrop = InferSchemaType<typeof cropSchema>;

const Crop = model("Crop", cropSchema);

export type { TCrop };
export default Crop;
