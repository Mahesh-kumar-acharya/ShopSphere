const mongoose = require("mongoose");
const Product = require("../models/Product");
const PurchaseRequest = require("../models/PurchaseRequest");
const Sale = require("../models/Sale");
const User = require("../models/User");
const {
  parse,
  requestSchema,
  statusSchema,
  stockUpdateSchema,
} = require("../utils/validators");
const inventoryService = require("../services/inventoryService");
const {
  notifyOwnerNewRequest,
  notifyCustomerRequestReceived,
} = require("../services/emailService");

/* Allowed status transitions — inventory is never deducted or released twice */
const TRANSITIONS = {
  new: ["contacted", "confirmed", "rejected", "cancelled"],
  contacted: ["confirmed", "rejected", "cancelled"],
  confirmed: ["completed", "cancelled", "rejected"],
  completed: [],
  rejected: [],
  cancelled: [],
};

/* ---------- Customer request APIs ---------- */

exports.createRequest = async (req, res, next) => {
  try {
    const data = parse(requestSchema, req.body);

    // Validate all products are active and stock is sufficient
    const productIds = data.items.map((i) => i.product);
    const products = await Product.find({
      _id: { $in: productIds },
      isActive: true,
    });
    const map = new Map(products.map((p) => [String(p._id), p]));

    const items = data.items.map(({ product, quantity }) => {
      const p = map.get(product);
      if (!p)
        throw Object.assign(new Error("One or more products are unavailable"), {
          statusCode: 400,
        });
      if (p.availableStock < quantity) {
        throw Object.assign(
          new Error(
            `Only ${p.availableStock} unit(s) of "${p.name}" available`,
          ),
          { statusCode: 409 },
        );
      }
      return { product: p._id, name: p.name, price: p.price, quantity };
    });

    const count = await PurchaseRequest.countDocuments();
    const requestId = `REQ-${String(count + 1).padStart(6, "0")}-${Date.now().toString(36).toUpperCase().slice(-4)}`;

    const request = await PurchaseRequest.create({
      customer: req.user._id,
      items,
      customerDetails: {
        name: req.user.name,
        email: req.user.email,
        phone: req.user.phone,
      },
      message: data.message,
      requestId,
    });

    // Email notifications: fire-and-forget, must not fail the saved request
    notifyOwnerNewRequest(request, req.user);
    notifyCustomerRequestReceived(request);

    res.status(201).json({ request });
  } catch (err) {
    next(err);
  }
};

exports.myRequests = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, status } = req.query;
    const q = { customer: req.user._id };
    if (status) q.status = status;
    const [requests, total] = await Promise.all([
      PurchaseRequest.find(q)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(Number(limit)),
      PurchaseRequest.countDocuments(q),
    ]);
    res.json({
      requests,
      total,
      page: Number(page),
      pages: Math.ceil(total / limit),
    });
  } catch (err) {
    next(err);
  }
};

exports.myRequestById = async (req, res, next) => {
  try {
    const request = await PurchaseRequest.findOne({
      _id: req.params.id,
      customer: req.user._id,
    });
    if (!request) return res.status(404).json({ message: "Request not found" });
    res.json({ request });
  } catch (err) {
    next(err);
  }
};

/* Remove a single item from the customer's own purchase request.
   Items have no _id (sub-docs use { _id: false }), so they are addressed
   by their array index instead.
   Allowed only while the request is still "new" (nothing reserved yet).
   If it was the last item, the whole request is deleted. */
exports.deleteRequestItem = async (req, res, next) => {
  try {
    const request = await PurchaseRequest.findOne({
      _id: req.params.id,
      customer: req.user._id,
    });
    if (!request) return res.status(404).json({ message: "Request not found" });
    if (request.status !== "new") {
      return res.status(409).json({
        message: `Items can only be removed while the request is new (current status: ${request.status})`,
      });
    }

    const idx = Number(req.params.itemIndex);
    if (!Number.isInteger(idx) || idx < 0 || idx >= request.items.length) {
      return res.status(404).json({ message: "Item not found" });
    }

    let deletedRequest = false;
    await inventoryService.withTransaction(async (session) => {
      request.items.splice(idx, 1);
      if (request.items.length === 0) {
        deletedRequest = true;
        await request.deleteOne({ session });
      } else {
        await request.save({ session });
      }
    });

    res.json({
      deleted: deletedRequest,
      request: deletedRequest ? null : request,
    });
  } catch (err) {
    next(err);
  }
};

/* ---------- Admin request APIs ---------- */

exports.listRequests = async (req, res, next) => {
  try {
    const { page = 1, limit = 15, status, search } = req.query;
    const q = {};
    if (status) q.status = status;
    if (search) {
      const users = await User.find({
        $or: [
          { name: new RegExp(search, "i") },
          { email: new RegExp(search, "i") },
        ],
      }).select("_id");
      q.$or = [
        {
          requestId: new RegExp(
            String(search).replace(/[.*+?^${}()|[\\]]/g, "\\$&"),
            "i",
          ),
        },
        { customer: { $in: users.map((u) => u._id) } },
      ];
    }
    const [requests, total] = await Promise.all([
      PurchaseRequest.find(q)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(Number(limit))
        .populate("customer", "name email phone"),
      PurchaseRequest.countDocuments(q),
    ]);
    res.json({
      requests,
      total,
      page: Number(page),
      pages: Math.ceil(total / limit),
    });
  } catch (err) {
    next(err);
  }
};

exports.getRequest = async (req, res, next) => {
  try {
    const request = await PurchaseRequest.findById(req.params.id).populate(
      "customer",
      "name email phone",
    );
    if (!request) return res.status(404).json({ message: "Request not found" });
    res.json({ request });
  } catch (err) {
    next(err);
  }
};

/* Status change with inventory state machine, in a transaction */
exports.updateStatus = async (req, res, next) => {
  try {
    const { status, note = "" } = parse(statusSchema, req.body);
    const request = await PurchaseRequest.findById(req.params.id);
    if (!request) return res.status(404).json({ message: "Request not found" });

    if (!TRANSITIONS[request.status].includes(status)) {
      return res
        .status(409)
        .json({
          message: `Cannot change status from "${request.status}" to "${status}"`,
        });
    }

    await inventoryService.withTransaction(async (session) => {
      if (status === "confirmed") {
        await inventoryService.reserveStock(
          request.items,
          request._id,
          req.user._id,
          session,
        );
        request.reserved = true;
      } else if (
        (status === "cancelled" || status === "rejected") &&
        request.reserved
      ) {
        await inventoryService.releaseStock(
          request.items,
          request._id,
          req.user._id,
          session,
        );
        request.reserved = false;
      } else if (status === "completed") {
        if (!request.reserved) {
          // confirm-then-complete normally; guard against completing an unreserved request
          await inventoryService.reserveStock(
            request.items,
            request._id,
            req.user._id,
            session,
          );
          request.reserved = true;
        }
        const total = await inventoryService.completeSale(
          request.items,
          request._id,
          req.user._id,
          session,
        );
        request.reserved = false;
        await Sale.create(
          [
            {
              purchaseRequest: request._id,
              customer: request.customer,
              items: request.items,
              totalAmount: total,
              paymentStatus: "paid",
            },
          ],
          { session },
        );
      }

      request.status = status;
      if (note) request.contactNotes.push({ note });
      await request.save({ session });
    });

    res.json({ request });
  } catch (err) {
    next(err);
  }
};
