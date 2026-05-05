export function notFound(req, res) {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
}

export function errorHandler(error, req, res, next) {
  if (res.headersSent) {
    return next(error);
  }

  const statusCode = error.statusCode || 500;
  const message =
    statusCode === 500 ? 'Something went wrong. Please try again.' : error.message;

  if (process.env.NODE_ENV !== 'test') {
    console.error(error);
  }

  return res.status(statusCode).json({ message });
}
