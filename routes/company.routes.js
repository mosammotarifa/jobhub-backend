const express = require("express");
const {
  getAllCompanies,
  getSingleCompany,
  createCompany,
  updateCompany,
  deleteCompany,
  getMyCompany,
} = require("../controllers/compary.controller");
const verifyRole = require("../middlewares/role.middleware");
const verifyToken = require("../middlewares/auth.middleware");
const {
  validateCreateCompany,
  validateUpdateCompany,
} = require("../middlewares/company.validation");
const router = express.Router();

// Get all companies
router.get("/", getAllCompanies);
router.get("/my-company", verifyToken, verifyRole("employer"), getMyCompany);
// Get single company
router.get("/:id", getSingleCompany);

// Create company
router.post(
  "/",
  verifyToken,
  verifyRole("employer"),
  validateCreateCompany,
  createCompany,
);

// Update company
router.patch(
  "/:id",
  verifyToken,
  verifyRole("employer", "admin"),
  validateUpdateCompany,
  updateCompany,
);

// Delete company
router.delete(
  "/:id",
  verifyToken,
  verifyRole("employer", "admin"),
  deleteCompany,
);

module.exports = router;
