import { ERROR_CODES } from "../../constants/errorCodes.js";
import { asyncHandler } from "../common/helpers/asyncHandler.helper.js";
import * as friendsService from "./friends.service.js";
import * as usersService from "../users/users.service.js";
import { getPagination } from "../common/helpers/pagination.helper.js";

export const sendRequest = asyncHandler(async (req, res) => {
  const senderId = req.user._id;
  const receiverId = req.params.id;
  const request = await friendsService.createRequest({ senderId, receiverId });
  res.status(200).json(request);
});

export const acceptRequest = asyncHandler(async (req, res) => {
  const requestId = req.params.id;
  await friendsService.acceptRequest(requestId);
  res.status(200).json({
    message: "Friend request accepted",
  });
});

export const rejectRequest = asyncHandler(async (req, res) => {
  const requestId = req.params.id;
  await friendsService.deleteRequest(requestId);
  res.status(200).json({
    message: "Request rejected",
  });
});

export const cancelRequest = asyncHandler(async (req, res) => {
  const requestId = req.params.id;
  await friendsService.deleteRequest(requestId);
  res.status(200).json({
    message: "Request canceled",
  });
});

export const getIncomingRequests = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const { page, limit, skip } = getPagination(req.query);
  const result = await friendsService.getIncomingRequests(userId, page, limit, skip);
  res.status(200).json(result);
});

export const getOutgoingRequests = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const { page, limit, skip } = getPagination(req.query);
  const requests = await friendsService.getOutgoingRequests(userId, page, limit, skip);
  return res.status(200).json(requests);
});

export const removeFriend = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const friendId = req.params.id;
  await friendsService.removeFriend(userId, friendId);
  await friendsService.removeFriend(friendId, userId);
  return res.status(200).json({ message: "Friend removed" });
});

export const getFriends = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const { page, limit, skip } = getPagination(req.query);
  const friends = await friendsService.getFriends(userId, page, limit, skip);
  return res.status(200).json(friends);
});

export const getFriendsStatsController = asyncHandler(async (req, res, next) => {
  const stats = await friendsService.getFriendsStats(req.user.id);
  res.status(200).json(stats);
});
