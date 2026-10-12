const express = require("express");
const router = express.Router();
const {
  createProductValidation,
  productIdValidation,
} = require("../utils/validations/productValidation");

const {
  createProduct,
  getAllProducts,
  getProductById,
  updateProduct,
  deleteProduct,
} = require("../services/productService");

const { protect, allowedTo } = require("../services/authService");

// createProductValidation > validationMiddleware > asyncHandler > globalErrorHandler
router.post(
  "/",
  protect,
  allowedTo("admin"),
  createProductValidation,
  createProduct,
);
router.get("/", getAllProducts);
router.get("/:id", productIdValidation, getProductById);
router.put("/:id", productIdValidation, updateProduct);
router.delete("/:id", productIdValidation, deleteProduct);

module.exports = router;
