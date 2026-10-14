const User = require("../models/userModels");
const { generateToken } = require("../utils/generateToken");
const ApiError = require("../utils/apiError");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const sendEmail = require("../utils/sendMail");

// signup
const signup = async (req, res, next) => {
  // 1- create user
  const user = await User.create(req.body);
  if (!user) {
    return next(new ApiError("Failed to create user", 400));
  }

  // 2- generate token
  const token = generateToken({ userId: user._id });

  // 3- send response
  res.status(201).json({
    user,
    token,
  });
};

// login
const login = async (req, res, next) => {
  // 1- check if user exists
  // 2- check if password is correct
  const user = await User.findOne({ email: req.body.email });
  if (!user || !(await bcrypt.compare(req.body.password, user.password))) {
    return next(new ApiError("Invalid information", 401));
  }

  // 3- generate token
  const token = generateToken({ userId: user._id });

  // 4- send response
  res.status(200).json({
    user,
    token,
  });
};

// protect
const protect = async (req, res, next) => {
  // 1- get token from header and save it in a variable
  let token;
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer ")
  ) {
    token = req.headers.authorization.split(" ")[1];
  }
  // console.log(req.headers.authorization);

  if (!token) {
    return next(new ApiError("Unauthorized", 401));
  }

  //2- valid token or expired token?
  const decoded = jwt.verify(token, process.env.JWT_SECRET);
  const currentUser = await User.findById(decoded.userId);

  if (!currentUser) {
    return next(new ApiError("Unauthorized", 401));
  }

  // 3- active user?
  if (!currentUser.active) {
    return next(new ApiError("Inactive user", 401));
  }

  // 4- changed password?
  if (currentUser.changedPasswordAfter(decoded.iat)) {
    return next(new ApiError("Password changed", 401));
  }

  // 5- attach user to request object
  req.user = currentUser;

  next();
};

// allowedTo
const allowedTo = (...roles) => {
  return async (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return next(
        new ApiError("You are not authorized to access this resource", 403),
      );
    }
    next();
  };
};

// forgot password
const forgotPassword = async (req, res, next) => {
  // 1- get user by email
  const user = await User.findOne({ email: req.body.email });
  if (!user) {
    return next(new ApiError("User not found", 404));
  }

  // 2- generate reset code, 6 random number
  const resetCode = Math.floor(100000 + Math.random() * 900000);
  const hashedResetCode = crypto
    .createHmac("sha256", process.env.RESET_CODE_SECRET)
    .update(resetCode.toString())
    .digest("hex");
  user.passwordResetCode = hashedResetCode;
  user.passwordResetCodeExpiresAt = Date.now() + 10 * 60 * 1000;
  user.passwordResetCodeVerified = false;
  await user.save();

  // 3- send email
  try {
    await sendEmail({
      from: process.env.SMTP_USER,
      to: "samaali2h@gmail.com",
      subject: "your reset code is valid for 10 minutes",
      text: `your reset code is ${resetCode}`,
    });
  } catch (err) {
    return next(new ApiError("Failed to send email", 500));
  }

  // 4- send response
  res.status(200).json({
    message: "Reset code sent to your email",
  });
};

// verify resetCode
const verifyResetCode = async (req, res, next) => {
  // 1- take the reset code and check if it is valid
  const hashedResetCode = crypto
    .createHmac("sha256", process.env.RESET_CODE_SECRET)
    .update(req.body.resetCode.toString())
    .digest("hex");

  const user = await User.findOne({
    passwordResetCode: hashedResetCode,
    passwordResetCodeExpiresAt: { $gt: Date.now() },
  });
  if (!user) {
    return next(new ApiError("Invalid reset code or expired code", 404));
  }

  // 2- make passwordResetCodeVerified = true
  user.passwordResetCodeVerified = true;
  user.passwordResetCodeExpiresAt = new Date(Date.now() + 10 * 60 * 1000); //10 minutes;
  await user.save();

  // 3- send response
  res.status(200).json({
    message: "Reset code verified✅",
  });
};
// reset password
const resetPassword = async (req, res, next) => {
  // 1- get user by email
  const user = await User.findOne({
    email: req.body.email,
  });
  if (!user) {
    return next(new ApiError("User not found", 404));
  }

  // 2- check if passwordResetCodeVerified = true
  if (
    !user.passwordResetCodeVerified ||
    user.passwordResetCodeExpiresAt < Date.now()
  ) {
    return next(new ApiError("Reset code not verified or expired", 400));
  }

  const token = generateToken({ userId: user._id });
  // 3- reset password and make other fields empty
  user.password = req.body.newPassword;
  user.passChangedAt = Date.now();
  user.passwordResetCode = undefined;
  user.passwordResetCodeExpiresAt = undefined;
  user.passwordResetCodeVerified = false;
  user.passwordResetCodeExpiresAt = undefined;

  await user.save();

  // 4- generate new token and send it with req
  res.status(200).json({
    message: "Password reset successfully✅",
    token: token,
  });
};

// logout

module.exports = {
  signup,
  login,
  protect,
  allowedTo,
  forgotPassword,
  verifyResetCode,
  resetPassword,
};
