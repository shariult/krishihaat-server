import Crop, { type TCrop } from "./crop.model.js";
import Batch from "../batch/batch.model.js";
import { ExpressError } from "../../utils/errorHandler.js";

type TCropInput = Partial<Omit<TCrop, "createdAt">>;

async function listActiveCrops() {
  return Crop.find({ isActive: true }).sort({ name: 1 });
}

async function listAllCrops() {
  return Crop.find().sort({ name: 1 });
}

async function createCrop(data: TCropInput) {
  return Crop.create(data);
}

async function updateCrop(id: string, data: TCropInput) {
  const crop = await Crop.findById(id);
  if (!crop) throw new ExpressError("Crop not found", 404);

  // save() runs the model validators
  crop.set(data);
  return crop.save();
}

async function deleteCrop(id: string) {
  const isUsed = await Batch.exists({ cropId: id });
  if (isUsed) {
    throw new ExpressError(
      "This crop is used by a batch. Deactivate it instead.",
      409,
    );
  }

  const crop = await Crop.findByIdAndDelete(id);
  if (!crop) throw new ExpressError("Crop not found", 404);
  return crop;
}

export default {
  listActiveCrops,
  listAllCrops,
  createCrop,
  updateCrop,
  deleteCrop,
};
