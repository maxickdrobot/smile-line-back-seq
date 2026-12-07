import mongoose from "mongoose";
import User from "../../models/users.model.js";
import { ERROR_CODES } from "../../constants/errorCodes.js";
import { customError } from "../common/helpers/error.helper.js";
import FriendRequests from "../../models/friendRequests.model.js";

export const createUser = async (userData) => {
  const newUser = new User(userData);
  await newUser.save();
  return newUser;
};

export const getUserByEmail = async (email) => {
  return await User.findOne({ email });
};

export const getUserById = async (id) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw customError(400, ERROR_CODES.INVALID_ID, "Invalid user id");
  }

  return User.findById(id);
};

export const findUsers = async (searchingString, userId, page, limit, skip) => {
  if (!searchingString?.trim()) {
    return {
      users: [],
      total: 0,
      page,
      pages: 0,
    };
  }

  const regex = new RegExp(searchingString, "i");

  const filter = {
    _id: { $ne: userId },
    isVerified: true,
    $or: [{ username: regex }, { email: regex }],
  };

  const [users, total] = await Promise.all([
    User.find(filter).select("username email avatar friends").skip(skip).limit(limit).lean(),

    User.countDocuments(filter),
  ]);

  const userIds = users.map((u) => u._id.toString());

  const requests = await FriendRequests.find({
    $or: [
      { sender: userId, receiver: { $in: userIds } },
      { sender: { $in: userIds }, receiver: userId },
    ],
  }).lean();

  const requestMap = new Map();

  for (const r of requests) {
    const sender = r.sender.toString();
    const receiver = r.receiver.toString();

    let otherId;
    let status;

    if (sender === userId.toString()) {
      otherId = receiver;
      status = "outgoing";
    } else {
      otherId = sender;
      status = "incoming";
    }

    requestMap.set(otherId, {
      status,
      requestId: r._id.toString(),
    });
  }

  const enrichedUsers = users.map((u) => {
    const id = u._id.toString();

    let relationStatus = "none";
    let requestId = null;

    if (u.friends?.some((f) => f.toString() === userId.toString())) {
      relationStatus = "friends";
    }

    if (requestMap.has(id)) {
      const req = requestMap.get(id);

      relationStatus = req.status;
      requestId = req.requestId;
    }

    return {
      _id: u._id,
      username: u.username,
      email: u.email,
      avatar: u.avatar,
      relationStatus,
      requestId,
    };
  });

  return {
    users: enrichedUsers,
    total,
    page,
    pages: Math.ceil(total / limit),
  };
};
