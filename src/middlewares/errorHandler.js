const logger = require("../logger/winston")

const errorHandler = (err, req, res, next) => {
  // Log error details
  logger.error("Unhandled error", {
    error: err.message,
    stack: err.stack,
    method: req.method,
    url: req.originalUrl,
    ip: req.ip || req.connection.remoteAddress,
    userAgent: req.get("User-Agent"),
  })

  // Determine status code
  let statusCode = err.status || err.statusCode || 500

  // Handle specific error types
  if (err.name === "ValidationError") {
    statusCode = 400
  } else if (err.name === "UnauthorizedError") {
    statusCode = 401
  } else if (err.name === "CastError") {
    statusCode = 400
  }

  // Prepare error response
  const errorResponse = {
    error: {
      message: err.message || "Internal Server Error",
      type: err.type || err.name || "UnknownError",
      timestamp: new Date().toISOString(),
    },
  }

  // Add stack trace in development
  if (process.env.NODE_ENV === "development") {
    errorResponse.error.stack = err.stack
  }

  res.status(statusCode).json(errorResponse)
}

module.exports = { errorHandler }
