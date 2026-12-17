const express = require("express");
const router = express.Router();
const { verifyToken, onlyAdmin } = require("../middlewares/authMiddleware");
const { createMessage, getMessages, updateMessageState } = require("../controllers/messageController");

router.post("/", createMessage);
router.get("/", verifyToken, onlyAdmin, getMessages);
router.patch("/:id", verifyToken, onlyAdmin, updateMessageState);

module.exports = router;