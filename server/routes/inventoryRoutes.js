const router = require("express").Router();
const ctrl = require("../controllers/inventoryController");
const { protect } = require("../middleware/authMiddleware");
const { adminOnly } = require("../middleware/adminMiddleware");

router.use(protect, adminOnly);
router.get("/", ctrl.listInventory);
router.get("/low-stock", ctrl.lowStock);
router.patch("/:id", ctrl.updateStock);
router.get("/:id/logs", ctrl.stockLogs);

module.exports = router;
