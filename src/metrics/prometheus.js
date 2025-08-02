const client = require("prom-client")

// Create a Registry
const register = new client.Registry()

// Add default metrics
client.collectDefaultMetrics({
  register,
  prefix: "nodejs_",
})

// Custom metrics
const apiHelloCounter = new client.Counter({
  name: "api_hello_requests_total",
  help: "Total number of requests to /api/hello endpoint",
  registers: [register],
})

const dataPostCounter = new client.Counter({
  name: "api_data_posts_total",
  help: "Total number of POST requests to /api/data endpoint",
  registers: [register],
})

const requestDurationHistogram = new client.Histogram({
  name: "http_request_duration_seconds",
  help: "Duration of HTTP requests in seconds",
  labelNames: ["method", "route", "status_code"],
  buckets: [0.1, 0.3, 0.5, 0.7, 1, 3, 5, 7, 10],
  registers: [register],
})

const memoryUsageGauge = new client.Gauge({
  name: "nodejs_memory_usage_bytes",
  help: "Memory usage in bytes",
  labelNames: ["type"],
  registers: [register],
  collect() {
    const memUsage = process.memoryUsage()
    this.set({ type: "rss" }, memUsage.rss)
    this.set({ type: "heapTotal" }, memUsage.heapTotal)
    this.set({ type: "heapUsed" }, memUsage.heapUsed)
    this.set({ type: "external" }, memUsage.external)
  },
})

module.exports = {
  register,
  apiHelloCounter,
  dataPostCounter,
  requestDurationHistogram,
  memoryUsageGauge,
}
