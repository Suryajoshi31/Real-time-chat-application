const express = require("express");
const {
  getMessages,
  sendMessage,
  deleteConversation,
} = require("../controllers/messageController");
const protect = require("../middleware/auth");

const router = express.Router();

router.get("/:userId", protect, getMessages);
router.post("/:userId", protect, sendMessage);
router.delete("/:userId", protect, deleteConversation);

module.exports = router;
