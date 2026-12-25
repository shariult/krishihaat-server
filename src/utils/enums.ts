const ROLES = ["user", "operator", "admin"] as const;

const CROP_CATEGORIES = [
  "Fruit",
  "Vegetable",
  "Rice & Grain",
  "Fish",
  "Honey & Dairy",
  "Spice",
] as const;

const BATCH_STATUSES = [
  "open",
  "dispatched",
  "delivered",
  "cancelled",
] as const;

const ORDER_STATUSES = [
  "pending",
  "confirmed",
  "dispatched",
  "delivered",
  "failed",
  "cancelled",
] as const;

const ORDER_PAYMENT_STATUSES = ["unpaid", "paid", "refund_pending"] as const;

const TRANSACTION_STATUSES = ["VALID", "FAILED", "CANCELLED"] as const;

/* Batch status rules from the assignment: delivered and cancelled are final */
const BATCH_STATUS_TRANSITIONS: Record<TBatchStatus, readonly TBatchStatus[]> =
  {
    open: ["dispatched", "cancelled"],
    dispatched: ["delivered"],
    delivered: [],
    cancelled: [],
  };

/* The 64 districts of Bangladesh */
const DISTRICTS = [
  "Bagerhat",
  "Bandarban",
  "Barguna",
  "Barishal",
  "Bhola",
  "Bogura",
  "Brahmanbaria",
  "Chandpur",
  "Chapainawabganj",
  "Chattogram",
  "Chuadanga",
  "Cox's Bazar",
  "Cumilla",
  "Dhaka",
  "Dinajpur",
  "Faridpur",
  "Feni",
  "Gaibandha",
  "Gazipur",
  "Gopalganj",
  "Habiganj",
  "Jamalpur",
  "Jashore",
  "Jhalokati",
  "Jhenaidah",
  "Joypurhat",
  "Khagrachhari",
  "Khulna",
  "Kishoreganj",
  "Kurigram",
  "Kushtia",
  "Lakshmipur",
  "Lalmonirhat",
  "Madaripur",
  "Magura",
  "Manikganj",
  "Meherpur",
  "Moulvibazar",
  "Munshiganj",
  "Mymensingh",
  "Naogaon",
  "Narail",
  "Narayanganj",
  "Narsingdi",
  "Natore",
  "Netrokona",
  "Nilphamari",
  "Noakhali",
  "Pabna",
  "Panchagarh",
  "Patuakhali",
  "Pirojpur",
  "Rajbari",
  "Rajshahi",
  "Rangamati",
  "Rangpur",
  "Satkhira",
  "Shariatpur",
  "Sherpur",
  "Sirajganj",
  "Sunamganj",
  "Sylhet",
  "Tangail",
  "Thakurgaon",
] as const;

type TRole = (typeof ROLES)[number];
type TCropCategory = (typeof CROP_CATEGORIES)[number];
type TBatchStatus = (typeof BATCH_STATUSES)[number];
type TOrderStatus = (typeof ORDER_STATUSES)[number];
type TOrderPaymentStatus = (typeof ORDER_PAYMENT_STATUSES)[number];
type TTransactionStatus = (typeof TRANSACTION_STATUSES)[number];
type TDistrict = (typeof DISTRICTS)[number];

export {
  ROLES,
  CROP_CATEGORIES,
  BATCH_STATUSES,
  ORDER_STATUSES,
  ORDER_PAYMENT_STATUSES,
  TRANSACTION_STATUSES,
  BATCH_STATUS_TRANSITIONS,
  DISTRICTS,
  type TRole,
  type TCropCategory,
  type TBatchStatus,
  type TOrderStatus,
  type TOrderPaymentStatus,
  type TTransactionStatus,
  type TDistrict,
};
