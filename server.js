const dotenv = require("dotenv");
dotenv.config();

const express = require("express");
const connectDB = require("./config/db");
const User = require("./models/userModels");
const productRoute = require("./routes/productRoute");
const reviewRoute = require("./routes/reviewRoute");
const categoryRoute = require("./routes/categoryRoute");
const userRoute = require("./routes/userRoute");
const cartRoute = require("./routes/cartRoute");
const cartItemRoute = require("./routes/cartItemRoute");
const orderRoute = require("./routes/orderRoute");
const orderItemRoute = require("./routes/orderItemRoute");
const authRoute = require("./routes/authRoute");
const ApiError = require("./utils/ApiError");
const globalErrorHandler = require("./middlewares/globalErrorHandler");
const path = require("path");
const app = express();
app.use(express.json());

const PORT = process.env.PORT || 3000;

app.get("/", (req, res) => {
  res.send("Hello, World!");
});

app.use(express.static(path.join("uploads")));

const startServer = async () => {
  try {
    await connectDB();

    app.use("/api/v1/products", productRoute);
    app.use("/api/v1/reviews", reviewRoute);
    app.use("/api/v1/categories", categoryRoute);
    app.use("/api/v1/users", userRoute);
    app.use("/api/v1/carts", cartRoute);
    app.use("/api/v1/cart-items", cartItemRoute);
    app.use("/api/v1/orders", orderRoute);
    app.use("/api/v1/order-items", orderItemRoute);
    app.use("/api/v1/auth", authRoute);
    // not found route, client error
    app.use((req, res, next) => {
      // const error = new Error(`Not Found - ${req.originalUrl}`);
      // next(error);
      next(new ApiError(`Not Found - ${req.originalUrl}`, 404));
    });

    // for all errors, "any uncaught errors", global error handling (express error handling middleware)
    // app.use((err, req, res, next) => {
    //   console.log(err);
    //   res.status(err.statusCode || 500).json({
    //     message: err.message || "Internal Server Error",
    //     stack: err.stack,
    //     status: err.status || "error",
    //   });
    // });
    app.use(globalErrorHandler);

    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  } catch (error) {
    console.error("❌Failed to start server:", error);
    process.exit(1);
  }
};

startServer();
