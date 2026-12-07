import { ERROR_CODES } from "../../constants/errorCodes.js";
import FriendRequests from "../../models/friendRequests.model.js";
import * as usersService from "../users/users.service.js";
import { customError } from "../common/helpers/error.helper.js";
import User from "../../models/users.model.js";
import mongoose from "mongoose";

export const createRequest = async (data) => {
  const newRequest = new FriendRequests({
    sender: data.senderId,
    receiver: data.receiverId,
  });
  await newRequest.save();
  return newRequest;
};

export const findRequestByUsers = async (senderId, receiverId) => {
  return FriendRequests.findOne({
    $or: [
      { sender: senderId, receiver: receiverId },
      { sender: receiverId, receiver: senderId },
    ],
  });
};
export const findRequestById = async (requestId) => {
  const request = await FriendRequests.findById(requestId);
  return request;
};

export const deleteRequest = async (requestId) => {
  const request = await FriendRequests.findByIdAndDelete(requestId);
  if (!request) {
    throw customError(404, ERROR_CODES.REQUEST_NOT_FOUND, "Request not found");
  }
  return request;
};

export const acceptRequest = async (requestId) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const request = await findRequestById(requestId);

    if (!request) {
      throw customError(404, ERROR_CODES.REQUEST_NOT_FOUND, "Request not found");
    }

    const senderId = request.sender;
    const receiverId = request.receiver;

    await User.findByIdAndUpdate(senderId, { $addToSet: { friends: receiverId } }, { session });

    await User.findByIdAndUpdate(receiverId, { $addToSet: { friends: senderId } }, { session });

    await deleteRequest(requestId, session);

    await session.commitTransaction();
    session.endSession();

    return true;
  } catch (err) {
    await session.abortTransaction();
    session.endSession();
    throw err;
  }
};

export const getIncomingRequests = async (userId, page, limit, skip) => {
  const [requests, total] = await Promise.all([
    FriendRequests.find({ receiver: userId })
      .populate("sender", "username email avatar")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),

    FriendRequests.countDocuments({ receiver: userId }),
  ]);

  const normalized = requests.map((r) => ({
    _id: r.sender._id,
    username: r.sender.username,
    email: r.sender.email,
    avatar: r.sender.avatar,

    relationStatus: "incoming",
    requestId: r._id.toString(),
    direction: "incoming",
  }));

  return {
    users: normalized,
    total,
    page,
    pages: Math.ceil(total / limit),
  };
};

export const getOutgoingRequests = async (userId, page, limit, skip) => {
  const [requests, total] = await Promise.all([
    FriendRequests.find({ sender: userId })
      .populate("receiver", "username email avatar")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),

    FriendRequests.countDocuments({ sender: userId }),
  ]);

  const normalized = requests.map((r) => {
    console.log(r);
    return {
      _id: r.receiver._id,
      username: r.receiver.username,
      email: r.receiver.email,
      avatar: r.receiver.avatar,

      relationStatus: "outgoing",
      requestId: r._id.toString(),
      direction: "outgoing",
    };
  });

  return {
    users: normalized,
    total,
    page,
    pages: Math.ceil(total / limit),
  };
};

export const removeFriend = async (userId, friendId) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const userA = await User.findByIdAndUpdate(
      userId,
      {
        $pull: { friends: friendId },
      },
      { new: true, session },
    );

    const userB = await User.findByIdAndUpdate(
      friendId,
      {
        $pull: { friends: userId },
      },
      { new: true, session },
    );

    await session.commitTransaction();
    session.endSession();

    return true;
  } catch (err) {
    await session.abortTransaction();
    session.endSession();
    throw err;
  }
};

export const getFriends = async (userId, page, limit, skip) => {
  const user = await User.findById(userId).select("friends").lean();

  const total = user?.friends.length;

  const paginatedIds = user?.friends.slice(skip, skip + limit);

  const friends = await User.find({
    _id: { $in: paginatedIds },
  })
    .select("username email avatar")
    .lean();

  const normalized = friends.map((friend) => ({
    _id: friend._id,
    username: friend.username,
    email: friend.email,
    avatar: friend.avatar,

    relationStatus: "friends",
    requestId: null,
  }));

  return {
    users: normalized,
    total,
    page,
    pages: Math.ceil(total / limit),
  };
};

export const getFriendsStats = async (userId) => {
  const [user, incomingCount, outgoingCount] = await Promise.all([
    User.findById(userId).select("friends").lean(),

    FriendRequests.countDocuments({
      receiver: userId,
    }),

    FriendRequests.countDocuments({
      sender: userId,
    }),
  ]);

  return {
    friends: user?.friends?.length || 0,
    incoming: incomingCount,
    outgoing: outgoingCount,
  };
};
