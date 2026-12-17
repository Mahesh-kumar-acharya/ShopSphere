const Product = require("../models/Product");
const InventoryLog = require("../models/InventoryLog");
const { parse, stockUpdateSchema } = require("../utils/validators");
const inventoryService = require("../services/inventoryService");

/* GET /api/admin/inventory — full inventory view incl. inactive */
exports.listInventory = async (req, res, next) => {
  try {
    const { search = "", page = 1, limit = 20, lowStock, status } = req.query;
    const q = {};
    if (search)
      q.$or = [
        { name: new RegExp(search, "i") },
        { description: new RegExp(search, "i") },
      ];
    if (status === "active") q.isActive = true;
    if (status === "archived") q.isActive = false;
    if (lowStock === "true") {
      q.isActive = true;
      q.$expr = {
        $lte: [
          { $subtract: ["$stock", "$reservedStock"] },
          "$lowStockThreshold",
        ],
      };
    }
    const [products, total] = await Promise.all([
      Product.find(q)
        .sort({ updatedAt: -1 })
        .skip((page - 1) * limit)
        .limit(Number(limit))
        .populate("category", "name slug"),
      Product.countDocuments(q),
    ]);
    res.json({
      products: products.map((p) => ({
        ...p.toObject(),
        availableStock: p.availableStock,
        isLowStock: p.availableStock <= p.lowStockThreshold,
      })),
      total,
      page: Number(page),
      pages: Math.ceil(total / limit),
    });
  } catch (err) {
    next(err);
  }
};

/* PATCH /api/admin/inventory/:id — stock adjustment with log */
exports.updateStock = async (req, res, next) => {
  try {
    const { quantityChanged, reason } = parse(stockUpdateSchema, req.body);
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: "Product not found" });

    const newStock = product.stock + quantityChanged;
    if (newStock < 0)
      return res.status(400).json({ message: "Stock cannot become negative" });
    if (newStock < product.reservedStock) {
      return res
        .status(409)
        .json({
          message: `Stock cannot go below reserved quantity (${product.reservedStock})`,
        });
    }

    const previousStock = product.stock;
    product.stock = newStock;
    await product.save();

    await InventoryLog.create({
      product: product._id,
      changeType:
        quantityChanged >= 0
          ? previousStock === 0
            ? "restock"
            : "restock"
          : "adjust",
      quantityChanged,
      previousStock,
      newStock,
      reason,
      updatedBy: req.user._id,
    });

    res.json({
      product: {
        ...product.toObject(),
        availableStock: product.availableStock,
      },
    });
  } catch (err) {
    next(err);
  }
};

/* GET /api/admin/inventory/:id/logs */
exports.stockLogs = async (req, res, next) => {
  try {
    const { page = 1, limit = 30 } = req.query;
    const [logs, total] = await Promise.all([
      InventoryLog.find({ product: req.params.id })
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(Number(limit))
        .populate("updatedBy", "name"),
      InventoryLog.countDocuments({ product: req.params.id }),
    ]);
    res.json({
      logs,
      total,
      page: Number(page),
      pages: Math.ceil(total / limit),
    });
  } catch (err) {
    next(err);
  }
};

/* GET /api/admin/inventory/low-stock */
exports.lowStock = async (req, res, next) => {
  try {
    const products = await inventoryService.lowStockProducts();
    res.json({
      products: products.map((p) => ({
        ...p.toObject(),
        availableStock: p.availableStock,
      })),
    });
  } catch (err) {
    next(err);
  }
};
