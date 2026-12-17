const Product = require("../models/Product");
const Category = require("../models/Category");
const InventoryLog = require("../models/InventoryLog");
const { parse, productSchema, categorySchema } = require("../utils/validators");
const inventoryService = require("../services/inventoryService");

/* ---------- Public product & category APIs ---------- */

exports.listProducts = async (req, res, next) => {
  try {
    const {
      search = "",
      category,
      sort = "newest",
      minPrice,
      maxPrice,
      inStock,
      page = 1,
      limit = 12,
    } = req.query;
    const q = { isActive: true };

    if (search) q.$text = { $search: search };
    if (category) {
      const cat = await Category.findOne({ slug: category });
      if (cat) q.category = cat._id;
      else return res.json({ products: [], total: 0, page: 1, pages: 0 });
    }
    if (minPrice || maxPrice)
      q.price = {
        ...(minPrice ? { $gte: Number(minPrice) } : {}),
        ...(maxPrice ? { $lte: Number(maxPrice) } : {}),
      };
    if (inStock === "true")
      q.$expr = { $gt: [{ $subtract: ["$stock", "$reservedStock"] }, 0] };

    const sorts = {
      newest: { createdAt: -1 },
      price_asc: { price: 1 },
      price_desc: { price: -1 },
      name: { name: 1 },
    };

    const [products, total] = await Promise.all([
      Product.find(q, search ? { score: { $meta: "textScore" } } : undefined)
        .sort(sorts[sort] || sorts.newest)
        .skip((Number(page) - 1) * Number(limit))
        .limit(Number(limit))
        .populate("category", "name slug"),
      Product.countDocuments(q),
    ]);

    res.json({
      products,
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
    });
  } catch (err) {
    next(err);
  }
};

exports.getProduct = async (req, res, next) => {
  try {
    const product = await Product.findOne({
      _id: req.params.id,
      isActive: true,
    }).populate("category", "name slug");
    if (!product) return res.status(404).json({ message: "Product not found" });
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

exports.listCategories = async (req, res, next) => {
  try {
    const categories = await Category.find().sort({ name: 1 });
    res.json({ categories });
  } catch (err) {
    next(err);
  }
};

/* ---------- Admin product APIs ---------- */

exports.createProduct = async (req, res, next) => {
  try {
    const data = parse(productSchema, req.body);
    const product = await Product.create(data);
    await InventoryLog.create({
      product: product._id,
      changeType: "create",
      quantityChanged: product.stock,
      previousStock: 0,
      newStock: product.stock,
      reason: "Product created",
      updatedBy: req.user._id,
    });
    res.status(201).json({ product });
  } catch (err) {
    next(err);
  }
};

exports.updateProduct = async (req, res, next) => {
  try {
    const data = parse(productSchema.partial(), req.body);
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: "Product not found" });

    const prevStock = product.stock;
    Object.assign(product, data);
    // stock changes via product edit must keep reserved valid
    if (data.stock !== undefined && product.stock < product.reservedStock) {
      return res
        .status(409)
        .json({
          message: `Stock cannot go below reserved quantity (${product.reservedStock})`,
        });
    }
    await product.save();

    if (data.stock !== undefined && data.stock !== prevStock) {
      await InventoryLog.create({
        product: product._id,
        changeType: data.stock > prevStock ? "restock" : "deduct",
        quantityChanged: data.stock - prevStock,
        previousStock: prevStock,
        newStock: data.stock,
        reason: "Product edit",
        updatedBy: req.user._id,
      });
    }
    res.json({ product });
  } catch (err) {
    next(err);
  }
};

exports.deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true },
    );
    if (!product) return res.status(404).json({ message: "Product not found" });
    await InventoryLog.create({
      product: product._id,
      changeType: "archive",
      quantityChanged: 0,
      previousStock: product.stock,
      newStock: product.stock,
      reason: "Product archived",
      updatedBy: req.user._id,
    });
    res.json({ message: "Product archived", product });
  } catch (err) {
    next(err);
  }
};

/* ---------- Admin category APIs ---------- */

exports.createCategory = async (req, res, next) => {
  try {
    const data = parse(categorySchema, req.body);
    const slug = Category.slugify(data.name);
    const exists = await Category.findOne({ slug });
    if (exists)
      return res.status(409).json({ message: "Category already exists" });
    const category = await Category.create({ ...data, slug });
    res.status(201).json({ category });
  } catch (err) {
    next(err);
  }
};

exports.listAllCategoriesWithCount = async (req, res, next) => {
  try {
    const counts = await Product.aggregate([
      { $match: { isActive: true } },
      { $group: { _id: "$category", count: { $sum: 1 } } },
    ]);
    const countMap = Object.fromEntries(
      counts.map((c) => [String(c._id), c.count]),
    );
    const categories = await Category.find().sort({ name: 1 });
    res.json({
      categories: categories.map((c) => ({
        ...c.toObject(),
        productCount: countMap[String(c._id)] || 0,
      })),
    });
  } catch (err) {
    next(err);
  }
};
