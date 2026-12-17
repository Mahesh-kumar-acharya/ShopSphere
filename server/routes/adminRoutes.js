const router = require("express").Router();
const { protect } = require("../middleware/authMiddleware");
const { adminOnly } = require("../middleware/adminMiddleware");
const productCtrl = require("../controllers/productController");
const requestCtrl = require("../controllers/requestController");
const customerCtrl = require("../controllers/customerController");
const salesCtrl = require("../controllers/salesController");

router.use(protect, adminOnly);

// dashboard & analytics
router.get("/dashboard", salesCtrl.dashboard);
router.get("/analytics", salesCtrl.analytics);

// products
router.post("/products", productCtrl.createProduct);
router.put("/products/:id", productCtrl.updateProduct);
router.delete("/products/:id", productCtrl.deleteProduct);
router.post("/categories", productCtrl.createCategory);
router.get("/categories/all", productCtrl.listAllCategoriesWithCount);

// requests
router.get("/requests", requestCtrl.listRequests);
router.get("/requests/:id", requestCtrl.getRequest);
router.patch("/requests/:id/status", requestCtrl.updateStatus);

// customers
router.get("/customers", customerCtrl.listCustomers);
router.get("/customers/:id", customerCtrl.getCustomer);
router.post("/customers/:id/notes", customerCtrl.addNote);

// sales
router.get("/sales", salesCtrl.listSales);
router.get("/sales/export", salesCtrl.exportSales);
router.post("/sales", salesCtrl.createSale);

module.exports = router;
