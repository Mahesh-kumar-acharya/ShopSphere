const mongoose = require("mongoose");
const Product = require("../models/Product");
const InventoryLog = require("../models/InventoryLog");

/* Inventory rules:
   - stock          = physical quantity on hand
   - reservedStock  = held by confirmed (not completed) purchase requests
   - available      = stock - reservedStock
   State transitions (idempotent-safe, run inside a DB transaction):
     confirm request   -> reserve (reservedStock += qty, requires available >= qty)
     cancel/reject confirmed -> release (reservedStock -= qty)
     complete (sale)   -> deduct (stock -= qty, reservedStock -= qty) + create Sale */

async function withTransaction(fn) {
  const session = await mongoose.startSession();
  try {
    let result;
    await session.withTransaction(async () => {
      result = await fn(session);
    });
    return result;
  } finally {
    session.endSession();
  }
}

async function log({
  product,
  changeType,
  quantityChanged,
  previousStock,
  newStock,
  reason,
  purchaseRequest,
  updatedBy,
  session,
}) {
  await InventoryLog.create(
    [
      {
        product,
        changeType,
        quantityChanged,
        previousStock,
        newStock,
        reason,
        purchaseRequest,
        updatedBy,
      },
    ],
    { session },
  );
}

/* Reserve stock for a confirmed request. Throws if insufficient. */
async function reserveStock(items, purchaseRequest, adminId, session) {
  for (const item of items) {
    // Atomic conditional update: only succeeds if enough stock is available.
    const product = await Product.findOneAndUpdate(
      {
        _id: item.product,
        $expr: {
          $gte: [{ $subtract: ["$stock", "$reservedStock"] }, item.quantity],
        },
      },
      { $inc: { reservedStock: item.quantity } },
      { new: true, session },
    );
    if (!product) {
      const e = new Error(`Insufficient stock for "${item.name}"`);
      e.statusCode = 409;
      throw e;
    }
    await log({
      product: product._id,
      changeType: "reserve",
      quantityChanged: item.quantity,
      previousStock: product.reservedStock - item.quantity,
      newStock: product.reservedStock,
      reason: `Reserved for request ${purchaseRequest}`,
      purchaseRequest,
      updatedBy: adminId,
      session,
    });
  }
}

/* Release reserved stock when a confirmed request is cancelled/rejected. */
async function releaseStock(items, purchaseRequest, adminId, session) {
  for (const item of items) {
    const product = await Product.findOneAndUpdate(
      { _id: item.product, reservedStock: { $gte: item.quantity } },
      { $inc: { reservedStock: -item.quantity } },
      { new: true, session },
    );
    if (!product) {
      const e = new Error(
        `Cannot release reservation for "${item.name}" — inconsistent stock`,
      );
      e.statusCode = 409;
      throw e;
    }
    await log({
      product: product._id,
      changeType: "release",
      quantityChanged: -item.quantity,
      previousStock: product.reservedStock + item.quantity,
      newStock: product.reservedStock,
      reason: `Released reservation from request ${purchaseRequest}`,
      purchaseRequest,
      updatedBy: adminId,
      session,
    });
  }
}

/* Finalize sale: deduct physical stock and clear reservation. Returns total. */
async function completeSale(items, purchaseRequest, adminId, session) {
  let total = 0;
  for (const item of items) {
    const product = await Product.findOneAndUpdate(
      {
        _id: item.product,
        stock: { $gte: item.quantity },
        reservedStock: { $gte: item.quantity },
      },
      { $inc: { stock: -item.quantity, reservedStock: -item.quantity } },
      { new: true, session },
    );
    if (!product) {
      const e = new Error(
        `Cannot complete sale for "${item.name}" — insufficient stock`,
      );
      e.statusCode = 409;
      throw e;
    }
    total += item.price * item.quantity;
    await log({
      product: product._id,
      changeType: "deduct",
      quantityChanged: -item.quantity,
      previousStock: product.stock + item.quantity,
      newStock: product.stock,
      reason: `Sale completed for request ${purchaseRequest}`,
      purchaseRequest,
      updatedBy: adminId,
      session,
    });
  }
  return total;
}

async function lowStockProducts() {
  return Product.find({
    isActive: true,
    $expr: {
      $lte: [{ $subtract: ["$stock", "$reservedStock"] }, "$lowStockThreshold"],
    },
  }).populate("category", "name");
}

module.exports = {
  withTransaction,
  log,
  reserveStock,
  releaseStock,
  completeSale,
  lowStockProducts,
};
