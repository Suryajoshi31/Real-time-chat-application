const { Server } = require("socket.io");
const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const User = require("../models/User");
const Message = require("../models/Message");
const { isOriginAllowed } = require("../config/cors");

let io;
const onlineUsers = new Map(); // userId -> Set<socketId>

const getOnlineUserIds = () => Array.from(onlineUsers.keys());
const getIO = () => io;

const formatMessage = (msg) => ({
  _id: msg._id.toString(),
  sender: msg.sender.toString(),
  receiver: msg.receiver.toString(),
  text: msg.text || "",
  attachment: msg.attachment || null,
  read: msg.read,
  createdAt: msg.createdAt,
});

const sanitizeAttachment = (attachment) => {
  if (!attachment || typeof attachment.url !== "string" || !attachment.url) {
    return null;
  }
  const mimeType =
    typeof attachment.mimeType === "string"
      ? attachment.mimeType
      : "application/octet-stream";
  const isMedia =
    mimeType.startsWith("image/") || mimeType.startsWith("video/");
  return {
    url: attachment.url,
    name:
      typeof attachment.name === "string" && attachment.name.trim()
        ? attachment.name.trim()
        : "attachment",
    mimeType,
    size: typeof attachment.size === "number" ? attachment.size : 0,
    kind: isMedia ? "media" : "file",
  };
};

const initSocket = (httpServer) => {
  io = new Server(httpServer, {
    maxHttpBufferSize: 10 * 1024 * 1024, // 10 MB for media/file attachments
    cors: {
      origin: (origin, callback) => {
        if (isOriginAllowed(origin)) return callback(null, true);
        return callback(new Error("Not allowed by CORS"));
      },
      methods: ["GET", "POST", "DELETE"],
    },
  });

  // Authenticate socket connection with JWT
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      if (!token) {
        return next(new Error("Authentication error: No token"));
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id).select("-password");
      if (!user) {
        return next(new Error("Authentication error: User not found"));
      }

      socket.user = user;
      next();
    } catch (error) {
      next(new Error("Authentication error: Invalid token"));
    }
  });

  io.on("connection", (socket) => {
    const userId = socket.user._id.toString();

    // Join personal room for multi-tab delivery
    socket.join(userId);
    socket.typingTargets = new Set();

    // Track online status
    if (!onlineUsers.has(userId)) {
      onlineUsers.set(userId, new Set());
    }
    onlineUsers.get(userId).add(socket.id);
    io.emit("onlineUsers", getOnlineUserIds());

    // Handle sending a real-time message (text and/or attachment)
    socket.on(
      "sendMessage",
      async ({ receiverId, text, attachment }, callback) => {
        try {
          if (!receiverId || !mongoose.Types.ObjectId.isValid(receiverId)) {
            return callback?.({ ok: false, message: "Invalid receiver" });
          }

          const trimmedText = typeof text === "string" ? text.trim() : "";
          const cleanAttachment = sanitizeAttachment(attachment);

          if (!trimmedText && !cleanAttachment) {
            return callback?.({
              ok: false,
              message: "Message cannot be empty",
            });
          }

          const saved = await Message.create({
            sender: userId,
            receiver: receiverId,
            text: trimmedText,
            attachment: cleanAttachment,
          });

          const payload = formatMessage(saved);

          // Clear typing state once message is sent
          const targetId = receiverId.toString();
          if (socket.typingTargets.has(targetId)) {
            socket.typingTargets.delete(targetId);
            io.to(targetId).emit("userStopTyping", { senderId: userId });
          }

          // Deliver instantly to User B (all connected tabs/sockets)
          io.to(targetId).emit("receiveMessage", payload);

          // Sync to sender's other tabs (excluding the sending socket)
          socket.to(userId).emit("receiveMessage", payload);

          callback?.({ ok: true, message: payload });
        } catch (error) {
          console.error("Socket sendMessage error:", error);
          callback?.({ ok: false, message: "Failed to send message" });
        }
      }
    );

    // Mark incoming messages from senderId as read
    socket.on("markAsRead", async ({ senderId }) => {
      try {
        if (!senderId || !mongoose.Types.ObjectId.isValid(senderId)) return;

        const result = await Message.updateMany(
          { sender: senderId, receiver: userId, read: false },
          { $set: { read: true } }
        );

        if (result.modifiedCount > 0) {
          io.to(senderId.toString()).emit("messagesRead", { readerId: userId });
        }
      } catch (error) {
        console.error("Socket markAsRead error:", error);
      }
    });

    // Typing indicators
    socket.on("typing", ({ receiverId }) => {
      if (!receiverId) return;
      const targetId = receiverId.toString();
      socket.typingTargets.add(targetId);
      io.to(targetId).emit("userTyping", { senderId: userId });
    });

    socket.on("stopTyping", ({ receiverId }) => {
      if (!receiverId) return;
      const targetId = receiverId.toString();
      socket.typingTargets.delete(targetId);
      io.to(targetId).emit("userStopTyping", {
        senderId: userId,
      });
    });

    socket.on("disconnect", () => {
      // Clear any active typing indicators for this socket
      socket.typingTargets.forEach((targetId) => {
        io.to(targetId).emit("userStopTyping", { senderId: userId });
      });
      socket.typingTargets.clear();

      const sockets = onlineUsers.get(userId);
      if (sockets) {
        sockets.delete(socket.id);
        if (sockets.size === 0) {
          onlineUsers.delete(userId);
        }
      }
      io.emit("onlineUsers", getOnlineUserIds());
    });
  });

  return io;
};

module.exports = {
  initSocket,
  getOnlineUserIds,
  getIO,
  formatMessage,
  sanitizeAttachment,
};
