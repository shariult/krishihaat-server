import { InferSchemaType, Schema, model } from "mongoose";
import { BATCH_STATUSES, DISTRICTS } from "../../utils/enums.js";

const wholeNumber = {
  validator: Number.isInteger,
  message: "{PATH} must be a whole number",
};

const batchSchema = new Schema(
  {
    title: { type: String, required: [true, "Title is required"], trim: true },

    description: { type: String, trim: true },

    image: { type: String, trim: true },

    district: {
      type: String,
      required: [true, "District is required"],
      enum: { values: DISTRICTS, message: "Invalid district" },
    },

    harvestDate: {
      type: Date,
      required: [true, "Harvest date is required"],
    },

    totalKg: {
      type: Number,
      required: [true, "Total kg is required"],
      min: [1, "Total kg must be at least 1"],
      validate: wholeNumber,
    },

    availableKg: {
      type: Number,
      required: true,
      min: [0, "Available kg cannot be negative"],
      validate: wholeNumber,
    }, // starts equal to totalKg, goes down only after a validated payment

    pricePerKg: {
      type: Number,
      required: [true, "Price per kg is required"],
      min: [1, "Price per kg must be positive"],
    },

    minOrderKg: {
      type: Number,
      required: [true, "Minimum order is required"],
      min: [1, "Minimum order must be at least 1 kg"],
      validate: wholeNumber,
    },

    deliveryCharge: {
      type: Number,
      required: [true, "Delivery charge is required"],
      min: [0, "Delivery charge cannot be negative"],
    },

    status: {
      type: String,
      enum: { values: BATCH_STATUSES, message: "Invalid batch status" },
      default: "open",
    },

    cropId: {
      type: Schema.Types.ObjectId,
      ref: "Crop",
      required: [true, "Crop is required"],
      index: true,
    }, // crop name and category are read from the crop (populate cropId)

    operatorId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Operator is required"],
      index: true,
    }, // operator name, email and farm name are read from the user (populate operatorId)
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
    versionKey: false,
  },
);

/* Cross-field rules */
batchSchema.pre("validate", function () {
  if (this.availableKg > this.totalKg) {
    this.invalidate("availableKg", "Available kg cannot be more than total kg");
  }
  if (this.minOrderKg > this.totalKg) {
    this.invalidate("minOrderKg", "Minimum order cannot be more than total kg");
  }

  // A new open batch needs a future harvest date. Batches that are already
  // dispatched or delivered (for example seed data) can have past dates.
  if (
    this.isNew &&
    this.status === "open" &&
    this.harvestDate &&
    this.harvestDate.getTime() <= Date.now()
  ) {
    this.invalidate("harvestDate", "Harvest date must be in the future");
  }
});

/*
 * /batches list: open batches, newest first. The category filter and the crop
 * name search are done by finding the matching crop ids first, then
 * `cropId: { $in: ids }`.
 */
batchSchema.index({ status: 1, createdAt: -1 });
batchSchema.index({ status: 1, cropId: 1, district: 1 });
batchSchema.index({ status: 1, pricePerKg: 1 });
batchSchema.index({ status: 1, harvestDate: 1 });

type TBatch = InferSchemaType<typeof batchSchema>;

const Batch = model("Batch", batchSchema);

export type { TBatch };
export default Batch;
