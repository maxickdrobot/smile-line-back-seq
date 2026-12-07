import passport from "passport";
import jwt from "jsonwebtoken";
import * as usersService from "./users.service.js";
import { ERROR_CODES } from "../../constants/errorCodes.js";
import {
  createLoginUserValidation,
  createRegisterUserValidation,
  createValidationMiddleware,
} from "../../utils/validations.util.js";
import { createError, customError } from "../common/helpers/error.helper.js";
import { asyncHandler } from "../common/helpers/asyncHandler.helper.js";

export const validateRegisterUser = createValidationMiddleware(createRegisterUserValidation);
export const validateLoginUser = createValidationMiddleware(createLoginUserValidation);

export const checkUserNotExist = asyncHandler(async (req, res, next) => {
  const { email } = req.body;

  const user = await usersService.getUserByEmail(email);

  if (user) {
    throw customError(400, ERROR_CODES.USER_ALREADY_EXISTS, "User already exist. Please try login");
  }

  next();
});

export const checkToken = (req, res, next) => {
  const token = req.params.token;
  console.log(token);

  try {
    const payload = jwt.verify(token, process.env.EMAIL_VERIFY_SECRET);

    req.payload = payload;
    next();
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      throw customError(401, ERROR_CODES.TOKEN_EXPIRED, "Verification link expired");
    }

    if (error.name === "JsonWebTokenError") {
      throw customError(400, ERROR_CODES.INVALID_TOKEN, "Invalid verification link");
    }

    throw customError(500, ERROR_CODES.INTERNAL_SERVER_ERROR, "JWT verification failed");
  }
};

export const handleLoginErrors = (req, res, next) => {
  passport.authenticate("local", (error, user, info) => {
    if (error) return next(error);

    if (!user) {
      return next(
        customError(
          401,
          ERROR_CODES.INVALID_CREDENTIALS,
          info?.message || "Invalid email or password",
        ),
      );
    }

    req.login(user, (error) => {
      if (error) return next(error);

      req.user = user;
      next();
    });
  })(req, res, next);
};

export const checkVarificationUser = asyncHandler(async (req, res, next) => {
  const { email } = req.body;
  const user = await usersService.getUserByEmail(email);

  if (!user.isVerified) {
    throw customError(403, ERROR_CODES.VERIFICATION_ERROR, "User is not varificated");
  }
  next();
});

export const checkNotVarificationUser = asyncHandler(async (req, res, next) => {
  const { userId } = req.payload;

  const user = await usersService.getUserById(userId);

  if (!user) {
    throw customError(404, ERROR_CODES.USER_NOT_FOUND, "User not found");
  }

  if (user.isVerified) {
    throw customError(400, ERROR_CODES.ALREADY_VERIFIED, "Email already verified");
  }

  req.user = user;
  next();
});

export const checkNotAuth = (req, res, next) => {
  if (req.isAuthenticated()) {
    throw customError(403, ERROR_CODES.FORBIDDEN, "Please logout first");
  }

  next();
};
