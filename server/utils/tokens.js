const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { env } = require("../config/env");

const hashPassword = (plain) => bcrypt.hash(plain, 12);
const comparePassword = (plain, hash) => bcrypt.compare(plain, hash);

const signAccess = (user) =>
  jwt.sign(
    { sub: user._id.toString(), role: user.role },
    env.JWT_ACCESS_SECRET,
    { expiresIn: "15m" },
  );

const signRefresh = (user) =>
  jwt.sign({ sub: user._id.toString() }, env.JWT_REFRESH_SECRET, {
    expiresIn: "7d",
  });

const verifyRefresh = (token) => jwt.verify(token, env.JWT_REFRESH_SECRET);

const isProd = () => process.env.NODE_ENV === "production";

const setAuthCookies = (res, user) => {
  res.cookie("accessToken", signAccess(user), {
    httpOnly: true,
    secure: isProd(),
    sameSite: isProd() ? "none" : "lax",
    maxAge: 15 * 60 * 1000,
    path: "/",
  });
  res.cookie("refreshToken", signRefresh(user), {
    httpOnly: true,
    secure: isProd(),
    sameSite: isProd() ? "none" : "lax",
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: "/",
  });
};

const clearAuthCookies = (res) => {
  res.clearCookie("accessToken", { path: "/" });
  res.clearCookie("refreshToken", { path: "/" });
};

module.exports = {
  hashPassword,
  comparePassword,
  signAccess,
  signRefresh,
  verifyRefresh,
  setAuthCookies,
  clearAuthCookies,
};
