const { z } = require("zod");

const registerSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().toLowerCase().email(),
  phone: z
    .string()
    .trim()
    .regex(/^[+()\d\s-]{7,20}$/, "Invalid phone number"),
  password: z.string().min(8).max(100),
});

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(1),
});

const productSchema = z.object({
  name: z.string().trim().min(2).max(150),
  description: z.string().trim().max(5000).optional().default(""),
  price: z.number().nonnegative(),
  category: z.string(),
  images: z.array(z.string().url()).max(6).optional().default([]),
  stock: z.number().int().min(0),
  lowStockThreshold: z.number().int().min(0).optional().default(5),
  isActive: z.boolean().optional().default(true),
});

const categorySchema = z.object({
  name: z.string().trim().min(2).max(80),
  description: z.string().trim().max(500).optional().default(""),
});

const requestItemSchema = z.object({
  product: z.string().length(24),
  quantity: z.number().int().min(1).max(999),
});

const requestSchema = z.object({
  items: z.array(requestItemSchema).min(1),
  message: z.string().trim().max(1000).optional().default(""),
});

const statusSchema = z.object({
  status: z.enum([
    "new",
    "contacted",
    "confirmed",
    "completed",
    "cancelled",
    "rejected",
  ]),
  note: z.string().trim().max(500).optional().default(""),
});

const stockUpdateSchema = z.object({
  quantityChanged: z.number().int(),
  reason: z.string().trim().min(3).max(200),
});

const saleSchema = z.object({
  purchaseRequest: z.string().length(24).optional(),
  paymentStatus: z.enum(["pending", "paid"]).optional().default("paid"),
});

function parse(schema, data) {
  const result = schema.safeParse(data);
  if (!result.success) {
    const err = new Error(
      result.error.issues
        .map((i) => `${i.path.join(".")}: ${i.message}`)
        .join(", "),
    );
    err.statusCode = 400;
    throw err;
  }
  return result.data;
}

module.exports = {
  registerSchema,
  loginSchema,
  productSchema,
  categorySchema,
  requestSchema,
  statusSchema,
  stockUpdateSchema,
  saleSchema,
  parse,
};
