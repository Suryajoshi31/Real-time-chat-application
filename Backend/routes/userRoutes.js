const express = require("express");
const {
  getUsers,
  searchAvailableUsers,
  addFriend,
} = require("../controllers/userController");
const protect = require("../middleware/auth");

const router = express.Router();

router.get("/", protect, getUsers);
router.get("/available", protect, searchAvailableUsers);
router.post("/friends", protect, addFriend);

module.exports = router;
