const Sale = require("../models/Sale");
const PurchaseRequest = require("../models/PurchaseRequest");
const Product = require("../models/Product");
const User = require("../models/User");
const InventoryLog = require("../models/InventoryLog");
const { parse, saleSchema } = require("../utils/validators");

/* GET /api/admin/sales?from=&to=&page= */
exports.listSales = async (req, res, next) => {
  try {
    const { from, to, page = 1, limit = 20 } = req.query;
    const q = {};
    if (from || to)
      q.completedAt = {
        ...(from ? { $gte: new Date(from) } : {}),
        ...(to ? { $lte: new Date(`${to}T23:59:59`) } : {}),
      };
    const [sales, total, agg] = await Promise.all([
      Sale.find(q)
        .sort({ completedAt: -1 })
        .skip((page - 1) * limit)
        .limit(Number(limit))
        .populate("customer", "name email")
        .populate("purchaseRequest", "requestId"),
      Sale.countDocuments(q),
      Sale.aggregate([
        { $match: q },
        {
          $group: {
            _id: null,
            revenue: { $sum: "$totalAmount" },
            count: { $sum: 1 },
          },
        },
      ]),
    ]);
    res.json({
      sales,
      total,
      page: Number(page),
      pages: Math.ceil(total / limit),
      totalRevenue: agg[0]?.revenue || 0,
      totalSales: agg[0]?.count || 0,
    });
  } catch (err) {
    next(err);
  }
};

/* POST /api/admin/sales — record an ad-hoc sale (walk-in etc.) */
exports.createSale = async (req, res, next) => {
  try {
    const data = parse(saleSchema, req.body);
    let items,
      customer,
      requestId = null;

    if (data.purchaseRequest) {
      const request = await PurchaseRequest.findById(data.purchaseRequest);
      if (!request)
        return res.status(404).json({ message: "Purchase request not found" });
      if (request.status !== "confirmed")
        return res
          .status(409)
          .json({
            message: "Only confirmed requests can be completed as sales",
          });
      items = request.items;
      customer = request.customer;
      requestId = request._id;
    } else {
      return res
        .status(400)
        .json({ message: "purchaseRequest is required to record a sale" });
    }

    const total = items.reduce((s, i) => s + i.price * i.quantity, 0);
    const sale = await Sale.create({
      purchaseRequest: requestId,
      customer,
      items,
      totalAmount: total,
      paymentStatus: data.paymentStatus,
    });
    res.status(201).json({ sale });
  } catch (err) {
    next(err);
  }
};

/* GET /api/admin/sales/export — CSV */
exports.exportSales = async (req, res, next) => {
  try {
    const { from, to } = req.query;
    const q = {};
    if (from || to)
      q.completedAt = {
        ...(from ? { $gte: new Date(from) } : {}),
        ...(to ? { $lte: new Date(`${to}T23:59:59`) } : {}),
      };
    const sales = await Sale.find(q)
      .sort({ completedAt: -1 })
      .populate("customer", "name email")
      .limit(5000);
    const rows = [
      [
        "Sale ID",
        "Date",
        "Customer",
        "Email",
        "Items",
        "Total",
        "Payment Status",
      ],
    ];
    for (const s of sales) {
      rows.push([
        s._id.toString(),
        s.completedAt?.toISOString?.() || "",
        s.customer?.name || "",
        s.customer?.email || "",
        s.items.map((i) => `${i.name} x${i.quantity}`).join("; "),
        s.totalAmount.toFixed(2),
        s.paymentStatus,
      ]);
    }
    const csv = rows
      .map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(","))
      .join("\n");
    res.setHeader("Content-Type", "text/csv");
    res.setHeader(
      "Content-Disposition",
      'attachment; filename="shopsphere-sales.csv"',
    );
    res.send(csv);
  } catch (err) {
    next(err);
  }
};

/* GET /api/admin/dashboard — all statistics from real data */
exports.dashboard = async (req, res, next) => {
  try {
    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const dayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    const [
      totalProducts,
      totalInventoryQty,
      totalCustomers,
      newRequests,
      pendingRequests,
      confirmedRequests,
      completedSalesAgg,
      monthRevenueAgg,
      daySalesAgg,
      lowStockCount,
      recentRequests,
      bestSellers,
      mostRequested,
      monthlyRevenue,
    ] = await Promise.all([
      Product.countDocuments({ isActive: true }),
      Product.aggregate([
        { $match: { isActive: true } },
        { $group: { _id: null, qty: { $sum: "$stock" } } },
      ]),
      User.countDocuments({ role: "customer" }),
      PurchaseRequest.countDocuments({ status: "new" }),
      PurchaseRequest.countDocuments({ status: { $in: ["new", "contacted"] } }),
      PurchaseRequest.countDocuments({ status: "confirmed" }),
      Sale.aggregate([
        {
          $group: {
            _id: null,
            revenue: { $sum: "$totalAmount" },
            count: { $sum: 1 },
          },
        },
      ]),
      Sale.aggregate([
        { $match: { completedAt: { $gte: monthStart } } },
        { $group: { _id: null, revenue: { $sum: "$totalAmount" } } },
      ]),
      Sale.aggregate([
        { $match: { completedAt: { $gte: dayStart } } },
        {
          $group: {
            _id: null,
            revenue: { $sum: "$totalAmount" },
            count: { $sum: 1 },
          },
        },
      ]),
      Product.countDocuments({
        isActive: true,
        $expr: {
          $lte: [
            { $subtract: ["$stock", "$reservedStock"] },
            "$lowStockThreshold",
          ],
        },
      }),
      PurchaseRequest.find()
        .sort({ createdAt: -1 })
        .limit(8)
        .populate("customer", "name email"),
      Sale.aggregate([
        { $unwind: "$items" },
        {
          $group: {
            _id: "$items.name",
            product: { $first: "$items.product" },
            unitsSold: { $sum: "$items.quantity" },
            revenue: {
              $sum: { $multiply: ["$items.price", "$items.quantity"] },
            },
          },
        },
        { $sort: { unitsSold: -1 } },
        { $limit: 5 },
      ]),
      PurchaseRequest.aggregate([
        { $match: { status: { $nin: ["cancelled", "rejected"] } } },
        { $unwind: "$items" },
        {
          $group: {
            _id: "$items.name",
            product: { $first: "$items.product" },
            timesRequested: { $sum: "$items.quantity" },
          },
        },
        { $sort: { timesRequested: -1 } },
        { $limit: 5 },
      ]),
      Sale.aggregate([
        {
          $group: {
            _id: {
              y: { $year: "$completedAt" },
              m: { $month: "$completedAt" },
            },
            revenue: { $sum: "$totalAmount" },
            count: { $sum: 1 },
          },
        },
        { $sort: { "_id.y": -1, "_id.m": -1 } },
        { $limit: 12 },
      ]),
    ]);

    // order monthly revenue chronologically
    monthlyRevenue.reverse();
    const monthNames = [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec",
    ];

    res.json({
      stats: {
        totalProducts,
        totalInventoryQty: totalInventoryQty[0]?.qty || 0,
        totalCustomers,
        newRequests,
        pendingRequests,
        confirmedRequests,
        completedSales: completedSalesAgg[0]?.count || 0,
        totalRevenue: completedSalesAgg[0]?.revenue || 0,
        monthRevenue: monthRevenueAgg[0]?.revenue || 0,
        todayRevenue: daySalesAgg[0]?.revenue || 0,
        todaySales: daySalesAgg[0]?.count || 0,
        lowStockCount,
      },
      recentRequests,
      bestSellers,
      mostRequested,
      monthlyRevenue: monthlyRevenue.map((r) => ({
        month: `${monthNames[r._id.m - 1]} ${String(r._id.y).slice(2)}`,
        revenue: r.revenue,
        sales: r.count,
      })),
    });
  } catch (err) {
    next(err);
  }
};

/* GET /api/admin/analytics */
exports.analytics = async (req, res, next) => {
  try {
    const [
      totalCustomers,
      convertedCustomers,
      monthlyRevenue,
      dailySales,
      bestSellers,
      mostRequested,
      inventoryByCategory,
    ] = await Promise.all([
      User.countDocuments({ role: "customer" }),
      PurchaseRequest.distinct("customer", { status: "completed" }),
      Sale.aggregate([
        {
          $group: {
            _id: {
              y: { $year: "$completedAt" },
              m: { $month: "$completedAt" },
            },
            revenue: { $sum: "$totalAmount" },
            sales: { $sum: 1 },
          },
        },
        { $sort: { "_id.y": -1, "_id.m": -1 } },
        { $limit: 12 },
      ]),
      Sale.aggregate([
        {
          $group: {
            _id: {
              $dateToString: { format: "%Y-%m-%d", date: "$completedAt" },
            },
            revenue: { $sum: "$totalAmount" },
            sales: { $sum: 1 },
          },
        },
        { $sort: { _id: -1 } },
        { $limit: 30 },
      ]),
      Sale.aggregate([
        { $unwind: "$items" },
        {
          $group: {
            _id: "$items.name",
            unitsSold: { $sum: "$items.quantity" },
            revenue: {
              $sum: { $multiply: ["$items.price", "$items.quantity"] },
            },
          },
        },
        { $sort: { unitsSold: -1 } },
        { $limit: 8 },
      ]),
      PurchaseRequest.aggregate([
        { $match: { status: { $nin: ["cancelled", "rejected"] } } },
        { $unwind: "$items" },
        {
          $group: {
            _id: "$items.name",
            timesRequested: { $sum: "$items.quantity" },
          },
        },
        { $sort: { timesRequested: -1 } },
        { $limit: 8 },
      ]),
      Product.aggregate([
        {
          $lookup: {
            from: "categories",
            localField: "category",
            foreignField: "_id",
            as: "cat",
          },
        },
        { $unwind: "$cat" },
        {
          $group: {
            _id: "$cat.name",
            products: { $sum: 1 },
            totalStock: { $sum: "$stock" },
          },
        },
        { $sort: { totalStock: -1 } },
      ]),
    ]);

    monthlyRevenue.reverse();
    dailySales.reverse();
    const monthNames = [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec",
    ];
    const conversionRate = totalCustomers
      ? (convertedCustomers.length / totalCustomers) * 100
      : 0;

    res.json({
      monthlyRevenue: monthlyRevenue.map((r) => ({
        month: `${monthNames[r._id.m - 1]} ${String(r._id.y).slice(2)}`,
        revenue: r.revenue,
        sales: r.sales,
      })),
      dailySales: dailySales.map((d) => ({
        date: d._id,
        revenue: d.revenue,
        sales: d.sales,
      })),
      bestSellers,
      mostRequested,
      inventoryByCategory,
      conversion: {
        totalCustomers,
        convertedCustomers: convertedCustomers.length,
        conversionRate: Number(conversionRate.toFixed(1)),
      },
    });
  } catch (err) {
    next(err);
  }
};
