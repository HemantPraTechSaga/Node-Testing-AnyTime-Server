const express = require("express")
const logger = require("../logger/winston")
const { apiHelloCounter, dataPostCounter } = require("../metrics/prometheus")

const router = express.Router()

// GET /api/hello
router.get("/hello", (req, res) => {
  try {
    // Increment counter
    apiHelloCounter.inc()

    const response = {
      message: "Hello from API",
      timestamp: new Date().toISOString(),
      requestId: req.headers["x-request-id"] || "unknown",
    }

    logger.info("Hello endpoint accessed", { endpoint: "/api/hello" })
    res.json(response)
  } catch (error) {
    logger.error("Error in /api/hello:", error)
    res.status(500).json({ error: "Internal server error" })
  }
})

// POST /api/data
router.post("/data", (req, res) => {
  try {
    const data = req.body

    // Log the received data
    logger.info("Data received via POST /api/data", {
      endpoint: "/api/data",
      dataSize: JSON.stringify(data).length,
      contentType: req.headers["content-type"],
    })

    // Increment counter
    dataPostCounter.inc()

    const response = {
      message: "Data received successfully",
      timestamp: new Date().toISOString(),
      receivedDataSize: JSON.stringify(data).length,
    }

    res.status(201).json(response)
  } catch (error) {
    logger.error("Error in POST /api/data:", error)
    res.status(500).json({ error: "Internal server error" })
  }
})

module.exports = router
