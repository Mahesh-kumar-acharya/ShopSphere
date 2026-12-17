/* Creates the first admin account. Usage:
   node utils/seedAdmin.js <email> <password> [name]
   Or set ADMIN_EMAIL / ADMIN_PASSWORD in server/.env and run "npm run seed:admin".
   Idempotent: if the email already exists as an admin, nothing happens. */
require("dotenv").config();
const mongoose = require("mongoose");
const User = require("../models/User");
const { hashPassword } = require("./tokens");

async function seedAdmin() {
  const email = (process.argv[2] || process.env.ADMIN_EMAIL || "")
    .trim()
    .toLowerCase();
  const password = process.argv[3] || process.env.ADMIN_PASSWORD;
  const name = process.argv[4] || process.env.ADMIN_NAME || "ShopSphere Admin";

  if (!email || !password) {
    console.error("Usage: node utils/seedAdmin.js <email> <password> [name]");
    process.exit(1);
  }

  await mongoose.connect(process.env.MONGO_URI || process.env.MONGO_URL);

  const existing = await User.findOne({ email });
  if (existing) {
    if (existing.role === "admin") {
      console.log(`Admin already exists: ${email}`);
    } else {
      existing.role = "admin";
      await existing.save();
      console.log(`Existing user promoted to admin: ${email}`);
    }
  } else {
    await User.create({
      name,
      email,
      phone: "000-0000",
      passwordHash: await hashPassword(password),
      role: "admin",
    });
    console.log(`Admin created: ${email}`);
  }

  await mongoose.disconnect();
  process.exit(0);
}

seedAdmin().catch((e) => {
  console.error(e);
  process.exit(1);
});
