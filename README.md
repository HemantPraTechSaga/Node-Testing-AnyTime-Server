# Express Backend with Observability

A production-ready Node.js Express backend with comprehensive observability, simulation endpoints, and robust error handling.

## 🚀 Quick Start

### 1. Install Dependencies
\`\`\`bash
npm install
\`\`\`

### 2. Set Up Environment
\`\`\`bash
cp .env.example .env
\`\`\`

### 3. Run the Application
\`\`\`bash
# Development mode (with auto-reload)
npm run dev

# Production mode
npm start
\`\`\`

### 4. Test the Endpoints
\`\`\`bash
# Health check
curl http://localhost:3000/health

# API hello
curl http://localhost:3000/api/hello

# Metrics
curl http://localhost:3000/metrics

# CPU simulation (3 seconds)
curl "http://localhost:3000/simulate-cpu?duration=3"

# Memory simulation (50 MB)
curl "http://localhost:3000/simulate-memory?size=50"

# Error simulation
curl http://localhost:3000/simulate-error

# POST data
curl -X POST http://localhost:3000/api/data \
  -H "Content-Type: application/json" \
  -d '{"test": "data", "numbers": [1,2,3]}'
\`\`\`

## 🚀 API Endpoints
- `GET /health` - Health check endpoint
- `GET /metrics` - Prometheus metrics endpoint
- `GET /api/hello` - Simple API endpoint with counter metrics
- `POST /api/data` - Data ingestion endpoint with logging
- `GET /simulate-cpu?duration=5` - CPU-intensive simulation
- `GET /simulate-memory?size=100` - Memory allocation simulation
- `GET /simulate-error` - Random error simulation for resilience testing

## 📊 Observability
- **Prometheus Metrics**: Request counters, duration histograms, memory gauges
- **Winston Logging**: Structured logging with multiple levels and formats
- **Request Tracking**: Every HTTP request is logged with duration and metadata
- **Error Tracking**: Comprehensive error logging and handling

## 🛡️ Robust Architecture
- Modular folder structure
- Comprehensive error handling middleware
- Request timing and metrics collection
- Environment variable configuration
- CORS and security middleware
- Graceful shutdown handling

## 🐳 Docker Usage

\`\`\`bash
# Build image
docker build -t express-backend .

# Run container
docker run -p 3000:3000 express-backend

# Or use npm scripts
npm run docker:build
npm run docker:run
\`\`\`

## 📊 Available Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/health` | Health check with uptime |
| GET | `/metrics` | Prometheus metrics |
| GET | `/api/hello` | Simple API response |
| POST | `/api/data` | Data ingestion endpoint |
| GET | `/simulate-cpu?duration=N` | CPU load simulation |
| GET | `/simulate-memory?size=N` | Memory allocation test |
| GET | `/simulate-error` | Random error generation |

## 🔧 Troubleshooting

### Common Issues:

1. **Port already in use**
   \`\`\`bash
   # Kill process on port 3000
   lsof -ti:3000 | xargs kill -9
   \`\`\`

2. **Module not found errors**
   \`\`\`bash
   # Clean install
   rm -rf node_modules package-lock.json
   npm install
   \`\`\`

3. **Permission denied (Docker)**
   \`\`\`bash
   # Add user to docker group
   sudo usermod -aG docker $USER
   # Then logout and login again
   \`\`\`

## 📈 Monitoring

The application exposes Prometheus metrics at `/metrics` including:
- Request counters
- Response time histograms  
- Memory usage gauges
- Default Node.js metrics

## 🏗️ Project Structure

\`\`\`
src/
├── index.js                 # Main server file
├── routes/
│   ├── api.js              # API endpoints
│   └── simulate.js         # Simulation endpoints
├── middlewares/
│   ├── logger.js           # Request logging
│   ├── errorHandler.js     # Error handling
│   └── metrics.js          # Metrics collection
├── logger/
│   └── winston.js          # Logger configuration
└── metrics/
    └── prometheus.js       # Metrics setup
\`\`\`

## 🔍 Debugging

Enable debug logging:
\`\`\`bash
LOG_LEVEL=debug npm run dev
\`\`\`

Check logs in production:
\`\`\`bash
# View error logs
tail -f logs/error.log

# View all logs
tail -f logs/combined.log
\`\`\`

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | `3000` | Server port |
| `NODE_ENV` | `development` | Environment mode |
| `LOG_LEVEL` | `info` | Winston log level |
| `LOG_FORMAT` | `json` | Log output format |
| `APP_NAME` | `express-backend` | Application name |
| `APP_VERSION` | `1.0.0` | Application version |

## Kubernetes Deployment

### Health Checks
The application includes built-in health checks:
- **Liveness**: `GET /health`
- **Readiness**: `GET /health`

### Example Kubernetes Deployment
\`\`\`yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: express-backend
spec:
  replicas: 3
  selector:
    matchLabels:
      app: express-backend
  template:
    metadata:
      labels:
        app: express-backend
    spec:
      containers:
      - name: express-backend
        image: express-backend:latest
        ports:
        - containerPort: 3000
        env:
        - name: NODE_ENV
          value: "production"
        livenessProbe:
          httpGet:
            path: /health
            port: 3000
          initialDelaySeconds: 30
          periodSeconds: 10
        readinessProbe:
          httpGet:
            path: /health
            port: 3000
          initialDelaySeconds: 5
          periodSeconds: 5
        resources:
          requests:
            memory: "128Mi"
            cpu: "100m"
          limits:
            memory: "512Mi"
            cpu: "500m"
\`\`\`

## Load Testing

Use the simulation endpoints for load testing and chaos engineering:

\`\`\`bash
# Generate CPU load
for i in {1..10}; do
  curl "http://localhost:3000/simulate-cpu?duration=2" &
done

# Generate memory pressure
curl "http://localhost:3000/simulate-memory?size=200"

# Test error handling
curl http://localhost:3000/simulate-error
\`\`\`

## Monitoring Integration

### Prometheus Configuration
Add to your `prometheus.yml`:
\`\`\`yaml
scrape_configs:
  - job_name: 'express-backend'
    static_configs:
      - targets: ['localhost:3000']
    metrics_path: '/metrics'
    scrape_interval: 15s
\`\`\`

### Log Aggregation
Logs are structured JSON format, compatible with:
- ELK Stack (Elasticsearch, Logstash, Kibana)
- Fluentd
- Grafana Loki
- Cloud logging services

## Development

### Adding New Routes
1. Create route file in `src/routes/`
2. Import and use in `src/index.js`
3. Add corresponding metrics if needed

### Adding New Metrics
1. Define metrics in `src/metrics/prometheus.js`
2. Use in route handlers or middleware
3. Export for use in other modules

### Error Handling
All errors are automatically caught by the global error handler. Custom errors should include:
- `message`: Error description
- `status`: HTTP status code
- `type`: Error type for categorization

## Production Considerations

- **Security**: Add helmet.js, rate limiting, input validation
- **Database**: Add database connection and ORM
- **Authentication**: Implement JWT or OAuth
- **Caching**: Add Redis for caching
- **Process Management**: Use PM2 for process management
- **SSL/TLS**: Configure HTTPS in production
- **Monitoring**: Set up alerts based on metrics

## License

MIT License - see LICENSE file for details.
