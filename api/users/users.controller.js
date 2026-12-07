import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import * as usersService from "./users.service.js";
import { generateEmailToken } from "../../utils/jwt.util.js";
import { sendVerificationEmail } from "../../utils/resend.util.js";
import { createError } from "../common/helpers/error.helper.js";
import { ERROR_CODES } from "../../constants/errorCodes.js";
import { asyncHandler } from "../common/helpers/asyncHandler.helper.js";
import { getPagination } from "../common/helpers/pagination.helper.js";

export const register = asyncHandler(async (req, res) => {
  const { email, password, username } = req.body;

  const hash = await bcrypt.hash(password, 10);

  const newUser = await usersService.createUser({
    username,
    email,
    password: hash,
    isVerified: false,
  });

  const token = generateEmailToken(newUser._id);
  console.log("token: ", token); //! delete for production

  await sendVerificationEmail(newUser.email, token);

  res.status(201).json({
    message: "Registration successful. Check your email to verify account.",
  });
});

export const verifyEmail = asyncHandler(async (req, res) => {
  const user = req.user;

  user.isVerified = true;
  await user.save();

  res.status(200).json({
    message: "Email verified successfully",
  });
});

export const login = (req, res) => {
  const { user } = req;

  res.status(200).json({
    message: "Login successful",
    user: { id: user._id, avatar: user.avatar, username: user.username, email: user.email },
  });
};

export const logout = asyncHandler(async (req, res) => {
  await new Promise((resolve, reject) => {
    req.logout((err) => {
      if (err) return reject(err);
      resolve();
    });
  });

  res.status(200).json({
    message: "Logout successful",
  });
});

export const getCurrentUser = asyncHandler(async (req, res) => {
  const user = req.user;

  res.status(200).json({
    id: user._id,
    username: user.username,
    avatar: user.avatar,
    email: user.email,
  });
});

export const findUsers = asyncHandler(async (req, res) => {
  const query = req.query;
  const userId = req.user._id;
  const { page, limit, skip } = getPagination(query);

  const users = await usersService.findUsers(query.searchingString, userId, page, limit, skip);

  return res.status(200).json(users);
});
