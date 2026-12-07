import { customError } from "../helpers/error.helper.js";
import { ERROR_CODES } from "../../../constants/errorCodes.js";

export const checkAuth = (req, res, next) => {
  if (!req.isAuthenticated()) {
    throw customError(401, ERROR_CODES.UNAUTHORIZED, "Please login or register");
  }

  next();
};
