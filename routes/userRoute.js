const express = require("express");
const router = express.Router();
const {
  createUserValidation,
  updateUserValidation,
  userIdValidation,
} = require("../utils/validations/userValidation");

const { protect } = require("../services/authService");
const { uploadSingleImage } = require("../middlewares/uploadImagesMiddleware");

const {
  createUser,
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
  getLoggedInUserData,
  updateLoggedInUserData,
  updateLoggedInUserPassword,
  deactivateLoggedInUser,
  activateLoggedInUser,
} = require("../services/userService");

router.post(
  "/",
  uploadSingleImage("profilePicture"),
  createUserValidation,
  createUser,
);

router.use(protect);

router.get("/", getAllUsers);
router.get("/me", getLoggedInUserData, getUserById);
router.get("/:id", userIdValidation, getUserById);
router.put("/updateMyData", updateLoggedInUserData);
router.put("/updateMyPassword", updateLoggedInUserPassword);
router.put("/deactivateMe", deactivateLoggedInUser);
router.put("/activateMe", activateLoggedInUser);
router.put("/:id", userIdValidation, updateUserValidation, updateUser);
router.delete("/:id", userIdValidation, deleteUser);

module.exports = router;
