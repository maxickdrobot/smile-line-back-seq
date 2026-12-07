export const errorMiddleware = (err, req, res, next) => {
  console.error("ERROR:", err);

  const statusCode = err.statusCode || 500;

  return res.status(statusCode).json({
    success: false,
    status: statusCode,
    code: err.code || "INTERNAL_SERVER_ERROR",
    message: err.message || "Something went wrong",
  });
};
