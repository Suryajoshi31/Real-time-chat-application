const mongoose = require("mongoose");
const Message = require("../models/Message");
const { getIO, formatMessage } = require("../socket/socket");

// @desc    Get conversation messages with a specific user
// @route   GET /api/messages/:userId
const getMessages = async (req, res) => {
  try {
    const currentUserId = req.user._id;
    const { userId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({ message: "Invalid user ID" });
    }

    // Mark incoming messages as read when conversation is opened
    const readResult = await Message.updateMany(
      { sender: userId, receiver: currentUserId, read: false },
      { $set: { read: true } }
    );

    if (readResult.modifiedCount > 0) {
      getIO()?.to(userId.toString()).emit("messagesRead", {
        readerId: currentUserId.toString(),
      });
    }

    const messages = await Message.find({
      $or: [
        { sender: currentUserId, receiver: userId },
        { sender: userId, receiver: currentUserId },
      ],
    }).sort({ createdAt: 1 });

    res.json(messages.map(formatMessage));
  } catch (error) {
    console.error("Get messages error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// @desc    Send a message to a specific user (REST fallback)
// @route   POST /api/messages/:userId
const sendMessage = async (req, res) => {
  try {
    const currentUserId = req.user._id;
    const { userId } = req.params;
    const text = typeof req.body.text === "string" ? req.body.text.trim() : "";

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({ message: "Invalid user ID" });
    }
    if (!text) {
      return res.status(400).json({ message: "Message text is required" });
    }

    const saved = await Message.create({
      sender: currentUserId,
      receiver: userId,
      text,
    });

    const payload = formatMessage(saved);
    const io = getIO();
    if (io) {
      io.to(userId.toString()).emit("receiveMessage", payload);
      io.to(currentUserId.toString()).emit("receiveMessage", payload);
    }

    res.status(201).json(payload);
  } catch (error) {
    console.error("Send message error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

module.exports = { getMessages, sendMessage };
