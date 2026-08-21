export const notFoundHandler = (req, res) => {
  res.status(404).json({
    error: `Route not found: ${req.method} ${req.originalUrl}`,
  });
};

export const globalErrorHandler = (err, req, res, next) => {
  console.error(`[Error] ${err.stack || err.message || err}`);
  const status = err.status || err.statusCode || 500;
  res.status(status).json({
    error: err.message || 'An internal server error occurred.',
    ...(process.env.NODE_ENV === 'development' ? { stack: err.stack } : {}),
  });
};
