export const createError = (res, status, code, message) => {
  return res.status(status).json({
    error: { code, message },
  });
};

export const customError = (status, code, message) => {
  const error = new Error(message);
  error.statusCode = status;
  error.code = code;
  return error;
};
