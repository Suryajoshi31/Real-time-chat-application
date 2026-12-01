const User = require("../models/User");
const Message = require("../models/Message");
const { getOnlineUserIds } = require("../socket/socket");

// @desc    Get all users except current user, with last message & unread count
// @route   GET /api/users
const getUsers = async (req, res) => {
  try {
    const currentUserId = req.user._id;
    const onlineIds = new Set(getOnlineUserIds());

    const users = await User.find({ _id: { $ne: currentUserId } })
      .select("_id name email")
      .lean();

    const conversationMeta = await Message.aggregate([
      {
        $match: {
          $or: [{ sender: currentUserId }, { receiver: currentUserId }],
        },
      },
      { $sort: { createdAt: -1 } },
      {
        $group: {
          _id: {
            $cond: [
              { $eq: ["$sender", currentUserId] },
              "$receiver",
              "$sender",
            ],
          },
          lastMessage: { $first: "$text" },
          lastSender: { $first: "$sender" },
          lastMessageTime: { $first: "$createdAt" },
          unreadCount: {
            $sum: {
              $cond: [
                {
                  $and: [
                    { $eq: ["$receiver", currentUserId] },
                    { $eq: ["$read", false] },
                  ],
                },
                1,
                0,
              ],
            },
          },
        },
      },
    ]);

    const metaMap = new Map(
      conversationMeta.map((item) => [item._id.toString(), item])
    );

    const formattedUsers = users.map((u) => {
      const id = u._id.toString();
      const meta = metaMap.get(id);
      return {
        _id: id,
        name: u.name,
        email: u.email,
        online: onlineIds.has(id),
        lastMessage: meta
          ? meta.lastSender.toString() === currentUserId.toString()
            ? `You: ${meta.lastMessage}`
            : meta.lastMessage
          : "",
        lastMessageTime: meta ? meta.lastMessageTime : null,
        unreadCount: meta ? meta.unreadCount : 0,
      };
    });

    // Sort users with recent activity first, then alphabetically
    formattedUsers.sort((a, b) => {
      if (a.lastMessageTime && b.lastMessageTime) {
        return new Date(b.lastMessageTime) - new Date(a.lastMessageTime);
      }
      if (a.lastMessageTime) return -1;
      if (b.lastMessageTime) return 1;
      return a.name.localeCompare(b.name);
    });

    res.json(formattedUsers);
  } catch (error) {
    console.error("Get users error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

module.exports = { getUsers };
