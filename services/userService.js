const User = require("../models/userModels");
const asyncHandler = require("express-async-handler");
const ApiError = require("../utils/ApiError");
const bcrypt = require("bcrypt");

// @desc Create a new user
// @route POST /api/users
// @access Public
const createUser = asyncHandler(async (req, res, next) => {
  const user = await User.create(req.body);
  res.status(201).json({ message: "User created successfully ✅", user });
});

// @desc Get all users
// @route GET /api/users
// @access Admin
const getAllUsers = asyncHandler(async (req, res, next) => {
  const users = await User.find();
  res.status(200).json({ message: "Users fetched successfully ✅", users });
});

// @desc Get a user by id
// @route GET /api/users/:id
// @access Public
const getUserById = asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.params.id);
  if (!user) {
    return next(new ApiError("User not found", 404));
  }
  res.status(200).json({ message: "User fetched successfully ✅", user });
});

// @desc Update a user
// @route PUT /api/users/:id
// @access Admin
const updateUser = asyncHandler(async (req, res, next) => {
  const user = await User.findOneAndReplace(req.params.id, req.body, {
    returnDocument: "after",
  });
  if (!user) {
    return next(new ApiError("User not found", 404));
  }
  res.status(200).json({ message: "User updated successfully ✅", user });
});

// @desc Delete a user
// @route DELETE /api/users/:id
// @access Admin
const deleteUser = async (req, res, next) => {
  const user = await User.findByIdAndDelete(req.params.id);
  if (!user) {
    return next(new ApiError("User not found", 404));
  }
  res.status(200).json({ message: "User deleted successfully ✅", user });
};

// @desc get logged in user data
// @route GET /api/users/me
// @access Private protected
const getLoggedInUserData = async (req, res, next) => {
  req.params.id = req.user._id;
  next();
};

// @desc update logged in user data
// @route PUT /api/users/updateMyData
// @access Private protected
const updateLoggedInUserData = async (req, res, next) => {
  const user = await User.findOneAndReplace(req.user._id, {
    fullName: req.body.fullName,
    email: req.body.email,
  });
  if (!user) {
    return next(new ApiError("User not found", 404));
  }
  res.status(200).json({ message: "User updated successfully ✅", user });
};

// @desc update logged in user password
// @route PUT /api/users/updateMyPassword
// @access Private protected
const updateLoggedInUserPassword = async (req, res, next) => {
  const user = await User.findOneAndReplace(
    req.user._id,
    {
      password: await bcrypt.hash(req.body.password, 12),
      passwordChangedAt: Date.now(),
    },
    { returnDocument: "after" },
  );
  if (!user) {
    return next(new ApiError("User not found", 404));
  }
  res.status(200).json({ message: "Password updated successfully ✅", user });
};

// @desc delete (deactivate) logged in user (soft delete)
// @route PUT /api/users/deactivateMe
// @access Private protected
const deactivateLoggedInUser = async (req, res, next) => {
  const user = await User.findOneAndReplace(
    req.user._id,
    { active: false },
    { returnDocument: "after" },
  );
  if (!user) {
    return next(new ApiError("User not found", 404));
  }
  res.status(200).json({ message: "User deactivated successfully ✅", user });
};

// @desc activate logged in user
// @route PUT /api/users/activateMe
// @access Private protected
const activateLoggedInUser = async (req, res, next) => {
  const user = await User.findOneAndReplace(
    req.user._id,
    { active: true },
    { returnDocument: "after" },
  );
  if (!user) {
    return next(new ApiError("User not found", 404));
  }
  res.status(200).json({ message: "User activated successfully ✅", user });
};

module.exports = {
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
};
