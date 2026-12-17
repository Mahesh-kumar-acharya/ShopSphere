const router = require("express").Router();
const ctrl = require("../controllers/productController");

router.get("/", ctrl.listProducts);
router.get("/categories", ctrl.listCategories);
router.get("/categories/all", ctrl.listAllCategoriesWithCount); // admin listing with counts
router.get("/:id", ctrl.getProduct);

module.exports = router;
