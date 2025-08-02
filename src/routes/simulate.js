const express = require("express")
const logger = require("../logger/winston")

const router = express.Router()

// Simulate CPU intensive operation
router.get("/simulate-cpu", (req, res) => {
  const duration = Number.parseInt(req.query.duration) || 5
  const maxDuration = 30 // Prevent abuse

  if (duration > maxDuration) {
    return res.status(400).json({
      error: "Duration too long",
      message: `Maximum duration is ${maxDuration} seconds`,
    })
  }

  logger.info(`Starting CPU simulation for ${duration} seconds`)

  const startTime = Date.now()
  const endTime = startTime + duration * 1000

  // CPU intensive loop
  while (Date.now() < endTime) {
    Math.random() * Math.random()
  }

  const actualDuration = Date.now() - startTime

  logger.info(`CPU simulation completed`, {
    requestedDuration: duration,
    actualDuration: actualDuration,
  })

  res.json({
    message: "CPU simulation completed",
    requestedDuration: duration,
    actualDuration: actualDuration,
    timestamp: new Date().toISOString(),
  })
})

// Simulate memory allocation
router.get("/simulate-memory", (req, res) => {
  const sizeMB = Number.parseInt(req.query.size) || 100
  const maxSizeMB = 500 // Prevent abuse

  if (sizeMB > maxSizeMB) {
    return res.status(400).json({
      error: "Size too large",
      message: `Maximum size is ${maxSizeMB} MB`,
    })
  }

  logger.info(`Allocating ${sizeMB} MB of memory`)

  try {
    // Allocate memory (1MB = 1024 * 1024 bytes)
    const buffer = Buffer.alloc(sizeMB * 1024 * 1024, "a")

    // Keep reference for a short time
    setTimeout(() => {
      // Allow garbage collection
      buffer.fill(0)
      logger.info(`Memory simulation completed, buffer cleared`)
    }, 5000)

    const memUsage = process.memoryUsage()

    res.json({
      message: "Memory allocated successfully",
      allocatedMB: sizeMB,
      memoryUsage: {
        rss: Math.round(memUsage.rss / 1024 / 1024),
        heapTotal: Math.round(memUsage.heapTotal / 1024 / 1024),
        heapUsed: Math.round(memUsage.heapUsed / 1024 / 1024),
        external: Math.round(memUsage.external / 1024 / 1024),
      },
      timestamp: new Date().toISOString(),
    })
  } catch (error) {
    logger.error("Memory allocation failed:", error)
    res.status(500).json({ error: "Memory allocation failed" })
  }
})

// Simulate random errors
router.get("/simulate-error", (req, res) => {
  const errorTypes = [
    { type: "ValidationError", status: 400, message: "Invalid input data" },
    { type: "UnauthorizedError", status: 401, message: "Authentication required" },
    { type: "ForbiddenError", status: 403, message: "Access denied" },
    { type: "NotFoundError", status: 404, message: "Resource not found" },
    { type: "InternalError", status: 500, message: "Internal server error" },
    { type: "ServiceUnavailableError", status: 503, message: "Service temporarily unavailable" },
  ]

  const randomError = errorTypes[Math.floor(Math.random() * errorTypes.length)]

  logger.error("Simulated error triggered", {
    errorType: randomError.type,
    status: randomError.status,
    endpoint: "/simulate-error",
  })

  // Create and throw error
  const error = new Error(randomError.message)
  error.status = randomError.status
  error.type = randomError.type

  throw error
})

module.exports = router
