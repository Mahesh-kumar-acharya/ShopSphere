const mongoose = require("mongoose");

const itemSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },
    name: { type: String, required: true }, // snapshot
    price: { type: Number, required: true }, // snapshot
    quantity: { type: Number, required: true, min: 1 },
  },
  { _id: false },
);

const purchaseRequestSchema = new mongoose.Schema(
  {
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    items: {
      type: [itemSchema],
      validate: [(v) => v.length > 0, "At least one item required"],
    },
    customerDetails: {
      name: String,
      email: String,
      phone: String,
    },
    message: { type: String, default: "" },
    status: {
      type: String,
      enum: [
        "new",
        "contacted",
        "confirmed",
        "completed",
        "cancelled",
        "rejected",
      ],
      default: "new",
      index: true,
    },
    // which items are currently reserved (set on confirm, cleared on cancel/complete)
    reserved: { type: Boolean, default: false },
    contactNotes: [
      {
        note: { type: String, trim: true },
        createdAt: { type: Date, default: Date.now },
      },
    ],
    requestId: { type: String, unique: true }, // human-readable id e.g. REQ-XXXXXX
  },
  { timestamps: true },
);

purchaseRequestSchema.index({ customer: 1, createdAt: -1 });
purchaseRequestSchema.index({ status: 1, createdAt: -1 });

module.exports = mongoose.model("PurchaseRequest", purchaseRequestSchema);
