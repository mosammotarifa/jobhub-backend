const express = require("express");
const {
  getCategories,
  createCategory,
  deleteCategory,
  updateCategory,
} = require("../controllers/category.controller");

const verifyToken = require("../middlewares/auth.middleware");
const verifyRole = require("../middlewares/role.middleware");
const {
  validateCategory,
  validateUpdateCategory,
} = require("../middlewares/category.validation");

const router = express.Router();

router.get("/", getCategories);

router.post(
  "/",
  verifyToken,
  verifyRole("admin"),
  validateCategory,
  createCategory,
);
router.patch(
  "/:id",
  verifyToken,
  verifyRole("admin"),
  validateUpdateCategory,
  updateCategory,
);
router.delete("/:id", verifyToken, verifyRole("admin"), deleteCategory);
module.exports = router;
