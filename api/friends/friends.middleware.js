import * as friendsService from "./friends.service.js";
import * as usersService from "../users/users.service.js";
import { ERROR_CODES } from "../../constants/errorCodes.js";
import { customError } from "../common/helpers/error.helper.js";
import { asyncHandler } from "../common/helpers/asyncHandler.helper.js";

export const checkReceiver = asyncHandler(async (req, res, next) => {
  const senderId = req.user._id;
  const receiverId = req.params.id;

  if (String(senderId) === String(receiverId)) {
    throw customError(409, ERROR_CODES.CANNOT_ADD_YOURSELF, "Cannot add yourself to friends");
  }

  next();
});

export const checkNotAlreadyFriends = asyncHandler(async (req, res, next) => {
  const senderId = req.user._id;
  const receiverId = req.params.id;

  const user = await usersService.getUserById(senderId);

  const isFriend = user.friends.map(String).includes(String(receiverId));

  if (isFriend) {
    throw customError(409, ERROR_CODES.FRIEND_ALREADY_EXISTS, "This user already your friend");
  }

  next();
});

export const checkRequestNotExist = asyncHandler(async (req, res, next) => {
  const senderId = req.user._id;
  const receiverId = req.params.id;

  const request = await friendsService.findRequestByUsers(senderId, receiverId);

  if (request) {
    throw customError(409, ERROR_CODES.REQUEST_ALREADY_EXISTS, "Request already exists");
  }

  next();
});

export const checkRequestExist = asyncHandler(async (req, res, next) => {
  const requestId = req.params.id;

  const request = await friendsService.findRequestById(requestId);

  if (!request) {
    throw customError(404, ERROR_CODES.REQUEST_NOT_FOUND, "Request not found");
  }
  req.request = request;
  next();
});

export const checkRights = (req, res, next) => {
  const request = req.request;
  const userId = req.user._id;

  if (String(request.sender) === String(userId)) {
    throw customError(403, ERROR_CODES.FORBIDDEN, "You cannot accept/reject your own request");
  }

  if (String(request.receiver) !== String(userId)) {
    throw customError(403, ERROR_CODES.FORBIDDEN, "You cannot manage this request");
  }
  next();
};
export const checkSelfRequest = (req, res, next) => {
  const request = req.request;
  const userId = req.user._id;

  if (String(request.sender) !== String(userId)) {
    throw customError(403, ERROR_CODES.FORBIDDEN, "You cannot manage this request");
  }
  next();
};

export const checkUserExist = asyncHandler(async (req, res, next) => {
  const { id } = req.params;

  const user = await usersService.getUserById(id);

  if (!user) {
    throw customError(400, ERROR_CODES.USER_ALREADY_EXISTS, "User not found");
  }

  next();
});

export const checkFriendExist = asyncHandler(async (req, res, next) => {
  const userId = req.user._id;
  const friendId = req.params.id;

  const user = await usersService.getUserWithFriend(userId, friendId);

  if (!user) {
    throw customError(404, ERROR_CODES.FRIEND_NOT_FOUND, "Friend not found");
  }

  next();
});
