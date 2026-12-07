import { Server } from "socket.io";
import sessionConfig from "../config/session.js";
import * as messagesService from "../api/messages/messages.service.js";
import { customError } from "../api/common/helpers/error.helper.js";
import { ERROR_CODES } from "../constants/errorCodes.js";
import Conversation from "../models/conversations.model.js";
import { socketAuth } from "./middleware/auth.middleware.js";

export const initSocket = (server) => {
  const io = new Server(server, {
    cors: {
      origin: "http://localhost:3000",
      credentials: true,
    },
  });
  const sessionMiddleware = sessionConfig;
  io.use((socket, next) => {
    sessionMiddleware(socket.request, {}, next);
  });

  io.use(socketAuth);

  io.on("connection", (socket) => {
    console.log("User connected:", socket.userId);
    socket.join(socket.userId);
    socket.on("conversation:join", async (conversationId) => {
      const conversation = await Conversation.findById(conversationId);

      if (!conversation) return;

      const isMember = conversation.participants.some(
        (p) => p.toString() === socket.userId.toString(),
      );

      if (!isMember) return;

      socket.join(conversationId);
    });
    socket.on("message:send", async (data, callback) => {
      if (!data?.conversationId || !data?.text) {
        return callback?.({ ok: false, error: ERROR_CODES.VALIDATION_ERROR });
      }
      try {
        const { conversationId, text } = data;

        const message = await messagesService.sendMessage({
          conversationId,
          senderId: socket.userId,
          text,
        });
        io.to(conversationId).emit("message:new", message);
        if (callback) callback({ ok: true, message });
      } catch (err) {
        console.error(err);
        if (callback) callback({ ok: false });
      }
    });
  });

  return io;
};
