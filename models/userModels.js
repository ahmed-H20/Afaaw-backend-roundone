const mongoose = require("mongoose");
const bcrypt = require("bcrypt");

const userSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    profilePicture: { type: String, default: null },
    password: {
      type: String,
      required: true,
      trim: true,
      // select: false,
    },
    role: { type: String, enum: ["user", "admin"], default: "user" },
    active: { type: Boolean, default: true },
    passwordChangedAt: { type: Date },
    passwordResetCode: { type: String },
    passwordResetCodeExpiresAt: { type: Date },
    passwordResetCodeVerified: { type: Boolean, default: false },
  },
  {
    timestamps: true,
  },
);

// hash password before saving in database >> by mongoose middleware
userSchema.pre("save", async function (next) {
  // check if password was changed
  if (!this.isModified("password")) return;

  this.password = await bcrypt.hash(this.password, 12);

  this.passwordChangedAt = Date.now() - 1000;
});

// true if password was changed after the JWT was issued
userSchema.methods.changedPasswordAfter = function (jwtIat) {
  if (!this.passwordChangedAt) {
    return false;
  }
  // convert to seconds:
  const changedAt = parseInt(this.passwordChangedAt.getTime() / 1000, 10);
  return jwtIat < changedAt;
};

// return the profile picture url
const returnImageUrl = function (doc) {
  if (doc.profilePicture) {
    doc.profilePicture = `${process.env.BASE_URL}/users/${doc.profilePicture}`;
  }
};
userSchema.post("save", returnImageUrl);
userSchema.post("init", returnImageUrl);
userSchema.post(/^find^/, returnImageUrl);

const User = mongoose.model("User", userSchema);
module.exports = User;
