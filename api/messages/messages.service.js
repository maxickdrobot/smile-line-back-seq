import Message from "../../models/messages.model.js";
import Conversation from "../../models/conversations.model.js";

export const sendMessage = async ({ conversationId, senderId, text }) => {
  const message = await Message.create({
    conversationId,
    senderId,
    text,
  });

  await Conversation.findByIdAndUpdate(conversationId, {
    lastMessage: message._id,
  });

  return message;
};
