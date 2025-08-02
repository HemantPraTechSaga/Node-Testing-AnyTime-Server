const logger = require("../logger/winston")

const requestLogger = (req, res, next) => {
  const startTime = Date.now()

  // Override res.end to capture response details
  const originalEnd = res.end
  res.end = function (...args) {
    const duration = Date.now() - startTime

    // Log request details
    logger.info("HTTP Request", {
      method: req.method,
      url: req.originalUrl,
      statusCode: res.statusCode,
      duration: `${duration}ms`,
      userAgent: req.get("User-Agent"),
      ip: req.ip || req.connection.remoteAddress,
      contentLength: res.get("Content-Length") || 0,
    })

    originalEnd.apply(this, args)
  }

  next()
}

module.exports = { requestLogger }
