require("dotenv").config();

const express = require("express");

const connectDB = require("./config/db");
const requestLogger = require("./middlewares/requestLogger");
const errorHandler = require("./middlewares/errorHandler");
const { errorResponse } = require("./utils/apiResponse");
const logger = require("./utils/logger");

const authRoutes = require("./routes/authRoutes");
const eventRoutes = require("./routes/eventRoutes");
const bookingRoutes = require("./routes/bookingRoutes");

const app = express();

// Connect to MongoDB
connectDB();

// Global Middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(requestLogger);

// Routes
app.use("/", authRoutes);
app.use("/events", eventRoutes);
app.use("/bookings", bookingRoutes);

// 404 handler Catch all undefined routes and return a 404 response
app.use((req, res) => {
  return errorResponse(res, 404, `Route ${req.originalUrl} not found.`);
});

// Global Error Handler
app.use(errorHandler);

//  Start Server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  logger.info(`Server running on port ${PORT}`);
});

module.exports = app;
