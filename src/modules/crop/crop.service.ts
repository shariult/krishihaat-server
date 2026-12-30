import Crop from "./crop.model.js";

async function listActiveCrops() {
  return Crop.find({ isActive: true }).sort({ name: 1 });
}

export default { listActiveCrops };
