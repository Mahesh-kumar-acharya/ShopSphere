const User = require("../models/User");
const { parse, registerSchema, loginSchema } = require("../utils/validators");
const {
  hashPassword,
  comparePassword,
  verifyRefresh,
  setAuthCookies,
  clearAuthCookies,
} = require("../utils/tokens");

exports.register = async (req, res, next) => {
  try {
    const data = parse(registerSchema, req.body);
    const exists = await User.findOne({ email: data.email });
    if (exists)
      return res.status(409).json({ message: "Email already registered" });

    const user = await User.create({
      ...data,
      passwordHash: await hashPassword(data.password),
      role: "customer",
    });
    setAuthCookies(res, user);
    res.status(201).json({ user: user.toSafeJSON() });
  } catch (err) {
    next(err);
  }
};

exports.login = async (req, res, next) => {
  try {
    const { email, password } = parse(loginSchema, req.body);
    const user = await User.findOne({ email });
    if (
      !user ||
      !user.isActive ||
      !(await comparePassword(password, user.passwordHash))
    ) {
      return res.status(401).json({ message: "Invalid email or password" });
    }
    setAuthCookies(res, user);
    res.json({ user: user.toSafeJSON() });
  } catch (err) {
    next(err);
  }
};

exports.refresh = async (req, res, next) => {
  try {
    const token = req.cookies?.refreshToken;
    if (!token) return res.status(401).json({ message: "No refresh token" });

    const decoded = verifyRefresh(token);
    const user = await User.findById(decoded.sub);
    if (!user || !user.isActive)
      return res.status(401).json({ message: "Account not found" });

    // Rotation: new pair issued each refresh
    setAuthCookies(res, user);
    res.json({ user: user.toSafeJSON() });
  } catch (err) {
    next(err);
  }
};

exports.logout = async (req, res) => {
  clearAuthCookies(res);
  res.json({ message: "Logged out" });
};

exports.me = async (req, res) => {
  res.json({ user: req.user.toSafeJSON() });
};
