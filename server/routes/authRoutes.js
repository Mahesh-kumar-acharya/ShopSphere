const router = require("express").Router();
const auth = require("../controllers/authController");
const { protect } = require("../middleware/authMiddleware");
const authLimiter = require("express-rate-limit")({
  windowMs: 15 * 60 * 1000,
  max: 50,
  standardHeaders: true,
  legacyHeaders: false,
});

router.post("/register", authLimiter, auth.register);
router.post("/login", authLimiter, auth.login);
router.post("/refresh", auth.refresh);
router.post("/logout", auth.logout);
router.get("/me", protect, auth.me);

module.exports = router;
