const os = require('os');

exports.logError = (err, req, res, next) => {
  console.error(`[ERROR] ${new Date().toISOString()} - ${err.message}`);
  console.error(err.stack);
  
  // In a real app, send to Sentry here
  // Sentry.captureException(err);
  
  res.status(500).json({
    message: 'An internal error occurred',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
};

exports.trackActivity = (req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    console.log(`[ANALYTICS] ${req.method} ${req.originalUrl} - ${res.statusCode} (${duration}ms)`);
    // In a real app, send to Prometheus or Mixpanel
  });
  next();
};
