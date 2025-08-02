const express = require("express")
const cors = require("cors")
require("dotenv").config()

const logger = require("./logger/winston")
const { requestLogger } = require("./middlewares/logger")
const { metricsMiddleware } = require("./middlewares/metrics")
const { errorHandler } = require("./middlewares/errorHandler")
const { register } = require("./metrics/prometheus")

// Import routes
const apiRoutes = require("./routes/api")
const simulateRoutes = require("./routes/simulate")

const app = express()
const PORT = process.env.PORT || 3000

// Middleware setup
app.use(cors())
app.use(express.json({ limit: "10mb" }))
app.use(express.urlencoded({ extended: true }))

// Custom middleware
app.use(requestLogger)
app.use(metricsMiddleware)

// Health check endpoint
app.get("/health", (req, res) => {
  res.status(200).json({
    status: "ok",
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV || "development",
  })
})

// Metrics endpoint
app.get("/metrics", async (req, res) => {
  try {
    res.set("Content-Type", register.contentType)
    const metrics = await register.metrics()
    res.end(metrics)
  } catch (error) {
    logger.error("Error generating metrics:", error)
    res.status(500).end("Error generating metrics")
  }
})

// API routes
app.use("/api", apiRoutes)
app.use("/", simulateRoutes)

// 404 handler
app.use("*", (req, res) => {
  res.status(404).json({
    error: "Not Found",
    message: `Route ${req.method} ${req.originalUrl} not found`,
    timestamp: new Date().toISOString(),
  })
})

// Error handling middleware (must be last)
app.use(errorHandler)

// Graceful shutdown
process.on("SIGTERM", () => {
  logger.info("SIGTERM received, shutting down gracefully")
  process.exit(0)
})

process.on("SIGINT", () => {
  logger.info("SIGINT received, shutting down gracefully")
  process.exit(0)
})

// Start server
app.listen(PORT, () => {
  logger.info(`Server running on port ${PORT}`, {
    port: PORT,
    environment: process.env.NODE_ENV || "development",
    nodeVersion: process.version,
  })
})

module.exports = app
