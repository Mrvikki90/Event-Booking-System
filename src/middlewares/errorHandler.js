const logger = require("../utils/logger");
const { errorResponse } = require("../utils/apiResponse");

const errorHandler = (err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  const message = err.message || "Internal Server Error";

  logger.error(
    `[${req.method}] ${req.originalUrl} - ${statusCode}: ${message}`,
  );

  return errorResponse(res, statusCode, message);
};

module.exports = errorHandler;
