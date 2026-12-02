const mongoose = require("mongoose");
const User = require("../models/User");
const Message = require("../models/Message");
const { getOnlineUserIds } = require("../socket/socket");

const buildLastMessagePreview = (meta, currentUserId) => {
  if (!meta) return "";
  const prefix =
    meta.lastSender.toString() === currentUserId.toString() ? "You: " : "";
  if (meta.lastMessage) return `${prefix}${meta.lastMessage}`;
  if (meta.lastAttachment) {
    let label = `Sent a file: ${meta.lastAttachment.name}`;
    if (meta.lastAttachment.kind === "media") {
      label = meta.lastAttachment.mimeType?.startsWith("video/")
        ? "Sent a video"
        : "Sent a photo";
    }
    return `${prefix}${label}`;
  }
  return "";
};

// @desc    Get sidebar contacts (friends + conversation partners, or all users if none added yet)
// @route   GET /api/users
const getUsers = async (req, res) => {
  try {
    const currentUserId = req.user._id;
    const onlineIds = new Set(getOnlineUserIds());

    const currentUser = await User.findById(currentUserId)
      .select("friends")
      .lean();
    const friendsList = currentUser?.friends || [];
    const friendNameMap = new Map(
      friendsList.map((f) => [
        f.user.toString(),
        f.customName ? f.customName.trim() : "",
      ])
    );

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
          lastAttachment: { $first: "$attachment" },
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

    // Show added friends + anyone with existing messages; if neither exists yet, show all users
    const contactIds = new Set([
      ...friendNameMap.keys(),
      ...metaMap.keys(),
    ]);

    const userFilter =
      contactIds.size > 0
        ? { _id: { $in: Array.from(contactIds), $ne: currentUserId } }
        : { _id: { $ne: currentUserId } };

    const users = await User.find(userFilter).select("_id name email").lean();

    const formattedUsers = users.map((u) => {
      const id = u._id.toString();
      const meta = metaMap.get(id);
      const customName = friendNameMap.get(id);
      return {
        _id: id,
        name: customName || u.name,
        originalName: u.name,
        email: u.email,
        isFriend: friendNameMap.has(id),
        online: onlineIds.has(id),
        lastMessage: buildLastMessagePreview(meta, currentUserId),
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

// @desc    Search registered users to add as friends
// @route   GET /api/users/available?q=
const searchAvailableUsers = async (req, res) => {
  try {
    const currentUserId = req.user._id;
    const query = typeof req.query.q === "string" ? req.query.q.trim() : "";
    const onlineIds = new Set(getOnlineUserIds());

    const currentUser = await User.findById(currentUserId)
      .select("friends")
      .lean();
    const friendMap = new Map(
      (currentUser?.friends || []).map((f) => [
        f.user.toString(),
        f.customName || "",
      ])
    );

    const filter = { _id: { $ne: currentUserId } };
    if (query) {
      const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const regex = new RegExp(escaped, "i");
      filter.$or = [{ name: regex }, { email: regex }];
    }

    const users = await User.find(filter)
      .select("_id name email")
      .sort({ name: 1 })
      .limit(30)
      .lean();

    res.json(
      users.map((u) => {
        const id = u._id.toString();
        return {
          _id: id,
          name: u.name,
          email: u.email,
          online: onlineIds.has(id),
          isFriend: friendMap.has(id),
          customName: friendMap.get(id) || "",
        };
      })
    );
  } catch (error) {
    console.error("Search available users error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// @desc    Add or update a friend (with optional custom friend name)
// @route   POST /api/users/friends
const addFriend = async (req, res) => {
  try {
    const currentUserId = req.user._id;
    const { friendId, email, customName } = req.body;
    const onlineIds = new Set(getOnlineUserIds());

    let targetUser = null;
    if (friendId && mongoose.Types.ObjectId.isValid(friendId)) {
      targetUser = await User.findById(friendId).select("_id name email");
    } else if (typeof email === "string" && email.trim()) {
      targetUser = await User.findOne({
        email: email.trim().toLowerCase(),
      }).select("_id name email");
    }

    if (!targetUser) {
      return res
        .status(404)
        .json({ message: "No registered user found with that name or email" });
    }

    if (targetUser._id.toString() === currentUserId.toString()) {
      return res
        .status(400)
        .json({ message: "You cannot add yourself as a friend" });
    }

    const cleanCustomName =
      typeof customName === "string" ? customName.trim() : "";

    const currentUser = await User.findById(currentUserId);
    const existingIndex = currentUser.friends.findIndex(
      (f) => f.user.toString() === targetUser._id.toString()
    );

    if (existingIndex >= 0) {
      if (cleanCustomName) {
        currentUser.friends[existingIndex].customName = cleanCustomName;
      }
    } else {
      currentUser.friends.push({
        user: targetUser._id,
        customName: cleanCustomName || targetUser.name,
      });
    }

    await currentUser.save();

    const targetId = targetUser._id.toString();
    const lastMsg = await Message.findOne({
      $or: [
        { sender: currentUserId, receiver: targetUser._id },
        { sender: targetUser._id, receiver: currentUserId },
      ],
    })
      .sort({ createdAt: -1 })
      .lean();

    const unreadCount = await Message.countDocuments({
      sender: targetUser._id,
      receiver: currentUserId,
      read: false,
    });

    const preview = lastMsg
      ? buildLastMessagePreview(
          {
            lastMessage: lastMsg.text,
            lastAttachment: lastMsg.attachment,
            lastSender: lastMsg.sender,
          },
          currentUserId
        )
      : "";

    res.status(201).json({
      _id: targetId,
      name: cleanCustomName || targetUser.name,
      originalName: targetUser.name,
      email: targetUser.email,
      isFriend: true,
      online: onlineIds.has(targetId),
      lastMessage: preview,
      lastMessageTime: lastMsg ? lastMsg.createdAt : null,
      unreadCount,
    });
  } catch (error) {
    console.error("Add friend error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

module.exports = { getUsers, searchAvailableUsers, addFriend };
