import Joi from "joi";
import { ERROR_CODES } from "../constants/errorCodes.js";

export const createRegisterUserSchema = Joi.object({
  username: Joi.string().min(2).max(30).required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required(),
  confirmPassword: Joi.string().required(),
}).custom((value, helpers) => {
  if (value.password !== value.confirmPassword) {
    return helpers.message("Passwords do not match");
  }
  return value;
});

export const createRegisterUserValidation = (data) => {
  return createRegisterUserSchema.validateAsync(data);
};

const createLoginUserSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required(),
});

export const createLoginUserValidation = (data) => {
  return createLoginUserSchema.validateAsync(data);
};

const createPostSchema = Joi.object({
  text: Joi.string().trim().max(10000).allow("").optional(),
});

export const createPostValidation = (data) => {
  return createPostSchema.validateAsync(data);
};

const createCommentSchema = Joi.object({
  text: Joi.string().min(1).max(500).required(),
});

export const createCommentValidation = (data) => {
  return createCommentSchema.validateAsync(data);
};

export const createValidationMiddleware = (validateFn) => {
  return (req, res, next) => {
    validateFn(req.body)
      .then((data) => {
        req.body = data;
        next();
      })
      .catch((error) => {
        res.status(400).json({
          error: {
            code: ERROR_CODES.VALIDATION_ERROR,
            message: "Validation failed",
            details: error.details,
          },
        });
      });
  };
};
