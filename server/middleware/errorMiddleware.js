const mongoose = require("mongoose");

const errorMiddleware = (err, req, res, next) => {
  if (res.headersSent) return next(err);

  let status = err.statusCode || 500;
  let message = err.message || "Server error";

  if (err.name === "CastError") {
    status = 400;
    message = "Invalid identifier";
  }
  if (err.name === "ValidationError" && err.errors) {
    status = 400;
    message = Object.values(err.errors)
      .map((e) => e.message)
      .join(", ");
  }
  if (err.code === 11000 && err.keyValue) {
    status = 409;
    message = `Duplicate value for: ${Object.keys(err.keyValue).join(", ")}`;
  }
  if (err.name === "MongoServerError" && /Transaction/.test(err.message)) {
    status = 500;
    message = "Transaction failed, please retry";
  }

  if (status >= 500) console.error("[ERROR]", err);
  else if (process.env.NODE_ENV !== "production")
    console.warn("[WARN]", err.message);

  res.status(status).json({
    message,
    ...(mongoose.Types.ObjectId.isValid(req.params?.id) ? {} : {}),
  });
};

module.exports = errorMiddleware;
