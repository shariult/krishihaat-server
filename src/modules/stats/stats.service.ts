import User from "../user/user.model.js";
import Batch from "../batch/batch.model.js";
import Crop from "../crop/crop.model.js";
import Payment from "../payment/payment.model.js";

async function getUserStats() {
  const [stats] = await User.aggregate([
    {
      $group: {
        _id: null,
        totalUsers: { $sum: 1 },
        totalOperators: {
          $sum: { $cond: [{ $eq: ["$role", "operator"] }, 1, 0] },
        },
        pendingOperators: {
          $sum: {
            $cond: [
              {
                $and: [
                  { $eq: ["$role", "operator"] },
                  { $ne: ["$isVerified", true] },
                ],
              },
              1,
              0,
            ],
          },
        },
      },
    },
    { $project: { _id: 0 } },
  ]);

  return stats ?? { totalUsers: 0, totalOperators: 0, pendingOperators: 0 };
}

/* Valid payments added up per crop category: payment -> batch -> crop */
async function getRevenueByCategory() {
  return Payment.aggregate([
    { $match: { status: "VALID" } },
    {
      $lookup: {
        from: Batch.collection.name,
        localField: "batchId",
        foreignField: "_id",
        as: "batch",
      },
    },
    { $unwind: "$batch" },
    {
      $lookup: {
        from: Crop.collection.name,
        localField: "batch.cropId",
        foreignField: "_id",
        as: "crop",
      },
    },
    { $unwind: "$crop" },
    { $group: { _id: "$crop.category", value: { $sum: "$amount" } } },
    { $sort: { value: -1 } },
    { $project: { _id: 0, label: "$_id", value: 1 } },
  ]);
}

async function getAdminStats() {
  const [users, totalBatches, revenueByCategory, waitingOperators] =
    await Promise.all([
      getUserStats(),
      Batch.countDocuments(),
      getRevenueByCategory(),
      User.find({ role: "operator", isVerified: { $ne: true } })
        .select("name farmName image createdAt")
        .sort({ createdAt: -1 })
        .limit(5),
    ]);

  const totalRevenue = revenueByCategory.reduce(
    (sum, item) => sum + item.value,
    0,
  );

  return {
    ...users,
    totalBatches,
    totalRevenue,
    revenueByCategory,
    waitingOperators,
  };
}

export default { getAdminStats };
