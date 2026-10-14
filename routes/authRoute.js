const express = require("express");
const router = express.Router();
const { createUserValidation } = require("../utils/validations/userValidation");

const {
  signup,
  login,
  forgotPassword,
  verifyResetCode,
  resetPassword,
} = require("../services/authService");

router.post("/signup", createUserValidation, signup);
router.post("/login", login);
router.post("/forgotPassword", forgotPassword);
router.post("/verifyResetCode", verifyResetCode);
router.post("/resetPassword", resetPassword);
module.exports = router;
