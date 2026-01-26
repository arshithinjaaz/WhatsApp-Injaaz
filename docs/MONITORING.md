# Monitoring & Logging Guide

This guide explains the monitoring, logging, and health check features of WhatsApp Injaaz.

---

## Health Check Endpoints

### Basic Health Check
```bash
GET /api/health
```

Returns basic server status:
```json
{
  "success": true,
  "data": {
    "status": "healthy",
    "timestamp": "2024-01-24T10:00:00.000Z",
    "uptime": 3600,
    "environment": "development",
    "version": "1.0.0"
  }
}
```

### Detailed Health Check
```bash
GET /api/health/detailed
```

Returns comprehensive health status including:
- MongoDB connection status
- Redis/Queue service status
- WhatsApp API configuration
- Memory usage

### Readiness Probe (Kubernetes)
```bash
GET /api/health/ready
```

Returns `200` if MongoDB is connected, `503` otherwise.

### Liveness Probe (Kubernetes)
```bash
GET /api/health/live
```

Always returns `200` if the server is running.

---

## Monitoring Endpoints

### System Statistics
```bash
GET /api/monitoring/stats
Authorization: Bearer <token>
```

Returns:
- Contact statistics (total, active, opted-out)
- Broadcast statistics with breakdown
- Message statistics with status breakdown
- Recent activity (last 24 hours)
- Queue statistics

### Performance Metrics
```bash
GET /api/monitoring/performance
Authorization: Bearer <token>
```

Returns:
- Memory usage (heap, RSS)
- CPU usage
- Database statistics
- Uptime

### Error Logs
```bash
GET /api/monitoring/errors
Authorization: Bearer <token>
```

Returns the last 50 errors from the error log file.

---

## Logging

### Log Files

All logs are stored in the `logs/` directory:

- **`combined.log`** - All logs (info, warn, error)
- **`error.log`** - Only error-level logs
- **`access.log`** - HTTP request logs
- **`exceptions.log`** - Uncaught exceptions
- **`rejections.log`** - Unhandled promise rejections

### Log Levels

Configure log level in `.env`:
```env
LOG_LEVEL=info
```

Available levels (from lowest to highest):
- `error` - Only errors
- `warn` - Warnings and errors
- `info` - Info, warnings, and errors (recommended for production)
- `http` - HTTP requests + info
- `verbose` - Verbose logging
- `debug` - Debug information
- `silly` - Everything

### Log Format

Logs are stored in JSON format for easy parsing:
```json
{
  "timestamp": "2024-01-24 10:00:00",
  "level": "info",
  "message": "Broadcast action",
  "action": "send",
  "broadcastId": "507f1f77bcf86cd799439011",
  "service": "whatsapp-injaaz"
}
```

### Using the Logger

```javascript
const logger = require('./utils/logger');

// Basic logging
logger.info('User logged in', { userId: '123' });
logger.error('Failed to send message', { error: err.message });

// Structured logging helpers
logger.logBroadcast(broadcastId, 'send', { recipients: 100 });
logger.logMessage(messageId, 'delivered', { timestamp: new Date() });
logger.logWebhook('message_received', { from: '1234567890' });
logger.logQueue(jobId, 'completed', { duration: 5000 });
```

---

## API Documentation

### Swagger UI

Access interactive API documentation at:
```
http://localhost:3000/api-docs
```

Features:
- All API endpoints documented
- Try out endpoints directly
- Request/response schemas
- Authentication examples

### OpenAPI Specification

The OpenAPI spec is generated automatically and can be exported for:
- Postman import
- API client generation
- Documentation tools

---

## Error Tracking

### Structured Error Handling

All errors are automatically logged with context:
- Request path and method
- User ID (if authenticated)
- IP address
- Error stack trace

### Custom Error Class

```javascript
const { AppError } = require('./utils/errorHandler');

// Throw operational errors
throw new AppError('Resource not found', 404);

// Errors are automatically logged and formatted
```

### Error Response Format

```json
{
  "success": false,
  "message": "Error message",
  "stack": "..." // Only in development
}
```

---

## Best Practices

### 1. Log Important Events
- User actions (login, logout, broadcasts)
- System events (queue jobs, webhooks)
- Errors with context

### 2. Monitor Health Endpoints
- Set up monitoring to check `/api/health/detailed` every minute
- Alert on `status: "unhealthy"`
- Monitor queue backlog

### 3. Review Logs Regularly
- Check `error.log` daily
- Monitor `access.log` for unusual patterns
- Review queue performance

### 4. Set Up Alerts
- High error rate
- Queue backup (>100 waiting jobs)
- Memory usage >80%
- MongoDB disconnection

---

## Production Recommendations

1. **Log Rotation**: Logs rotate at 5MB, keep last 5 files
2. **Log Aggregation**: Consider using services like:
   - ELK Stack (Elasticsearch, Logstash, Kibana)
   - Datadog
   - New Relic
   - CloudWatch (AWS)

3. **Error Tracking**: For production, consider integrating:
   - Sentry (add `@sentry/node`)
   - Rollbar
   - Bugsnag

4. **Monitoring**: Set up:
   - Uptime monitoring (Pingdom, UptimeRobot)
   - Application monitoring (New Relic, Datadog)
   - Database monitoring (MongoDB Atlas monitoring)

---

## Troubleshooting

### Logs Not Appearing
- Check `logs/` directory exists and is writable
- Verify `LOG_LEVEL` in `.env`
- Check file permissions

### High Memory Usage
- Review `combined.log` size
- Enable log rotation
- Consider log aggregation service

### Health Check Failing
- Check MongoDB connection
- Verify Redis connection (if using queue)
- Review error logs for details

---

## Example Monitoring Setup

### Simple Health Check Script
```bash
#!/bin/bash
response=$(curl -s http://localhost:3000/api/health/detailed)
status=$(echo $response | jq -r '.data.status')

if [ "$status" != "healthy" ]; then
  echo "Health check failed: $status"
  # Send alert
fi
```

### Cron Job for Log Cleanup
```bash
# Clean logs older than 30 days
0 2 * * * find /path/to/logs -name "*.log" -mtime +30 -delete
```

---

For more information, see the main [README.md](../README.md).
