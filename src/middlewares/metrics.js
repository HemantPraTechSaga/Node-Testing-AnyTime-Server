const { requestDurationHistogram } = require("../metrics/prometheus")

const metricsMiddleware = (req, res, next) => {
  const startTime = Date.now()

  // Override res.end to capture metrics
  const originalEnd = res.end
  res.end = function (...args) {
    const duration = (Date.now() - startTime) / 1000 // Convert to seconds

    // Record request duration
    requestDurationHistogram
      .labels(req.method, req.route?.path || req.path, res.statusCode.toString())
      .observe(duration)

    originalEnd.apply(this, args)
  }

  next()
}

module.exports = { metricsMiddleware }
