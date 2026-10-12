const express = require("express");
const router = express.Router();
const { createUserValidation } = require("../utils/validations/userValidation");

const {
  signup,
  login,
  forgotPassword,
  verifyResetCode,
} = require("../services/authService");

router.post("/signup", createUserValidation, signup);
router.post("/login", login);
router.post("/forgotPassword", forgotPassword);
router.post("/verifyResetCode", verifyResetCode);
module.exports = router;
