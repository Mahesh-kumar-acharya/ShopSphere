const router = require("express").Router();
const ctrl = require("../controllers/requestController");
const { protect } = require("../middleware/authMiddleware");

router.post("/", protect, ctrl.createRequest);
router.get("/my", protect, ctrl.myRequests);
router.get("/my/:id", protect, ctrl.myRequestById);
router.delete("/my/:id/items/:itemIndex", protect, ctrl.deleteRequestItem);

module.exports = router;
