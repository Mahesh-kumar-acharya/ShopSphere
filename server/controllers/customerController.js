const User = require("../models/User");
const PurchaseRequest = require("../models/PurchaseRequest");
const Sale = require("../models/Sale");

/* GET /api/admin/customers */
exports.listCustomers = async (req, res, next) => {
  try {
    const { search = "", page = 1, limit = 20 } = req.query;
    const q = { role: "customer" };
    if (search)
      q.$or = [
        { name: new RegExp(search, "i") },
        { email: new RegExp(search, "i") },
        { phone: new RegExp(search, "i") },
      ];
    const [customers, total] = await Promise.all([
      User.find(q)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(Number(limit)),
      User.countDocuments(q),
    ]);
    const ids = customers.map((c) => c._id);
    const [reqCounts, salesTotals] = await Promise.all([
      PurchaseRequest.aggregate([
        { $match: { customer: { $in: ids } } },
        {
          $group: {
            _id: "$customer",
            totalRequests: { $sum: 1 },
            completed: {
              $sum: { $cond: [{ $eq: ["$status", "completed"] }, 1, 0] },
            },
          },
        },
      ]),
      Sale.aggregate([
        { $match: { customer: { $in: ids } } },
        { $group: { _id: "$customer", totalSpent: { $sum: "$totalAmount" } } },
      ]),
    ]);
    const reqMap = Object.fromEntries(reqCounts.map((r) => [String(r._id), r]));
    const saleMap = Object.fromEntries(
      salesTotals.map((s) => [String(s._id), s]),
    );
    res.json({
      customers: customers.map((c) => ({
        ...c.toObject(),
        totalRequests: reqMap[String(c._id)]?.totalRequests || 0,
        completedRequests: reqMap[String(c._id)]?.completed || 0,
        totalSpent: saleMap[String(c._id)]?.totalSpent || 0,
      })),
      total,
      page: Number(page),
      pages: Math.ceil(total / limit),
    });
  } catch (err) {
    next(err);
  }
};

/* GET /api/admin/customers/:id — full history */
exports.getCustomer = async (req, res, next) => {
  try {
    const customer = await User.findById(req.params.id);
    if (!customer)
      return res.status(404).json({ message: "Customer not found" });
    const [requests, sales] = await Promise.all([
      PurchaseRequest.find({ customer: customer._id })
        .sort({ createdAt: -1 })
        .limit(50),
      Sale.find({ customer: customer._id }).sort({ completedAt: -1 }).limit(50),
    ]);
    res.json({
      customer: { ...customer.toObject(), passwordHash: undefined },
      requests,
      sales,
    });
  } catch (err) {
    next(err);
  }
};

/* POST /api/admin/customers/:id/notes */
exports.addNote = async (req, res, next) => {
  try {
    const { note } = req.body;
    if (!note || !String(note).trim())
      return res.status(400).json({ message: "Note is required" });
    const customer = await User.findById(req.params.id);
    if (!customer)
      return res.status(404).json({ message: "Customer not found" });
    customer.internalNotes.push({ note: String(note).trim().slice(0, 500) });
    await customer.save();
    res.json({ customer: { ...customer.toObject(), passwordHash: undefined } });
  } catch (err) {
    next(err);
  }
};
