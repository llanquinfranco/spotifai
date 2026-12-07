const express = require("express");
const router = express.Router();
const { verifyToken, onlyAdmin } = require("../middlewares/authMiddleware");
const { getPlaylists, getPlaylistById, createPlaylist, updatePlaylist } = require("../controllers/playlistController");

router.get("/", getPlaylists);
router.get("/:id", getPlaylistById);
router.post("/", verifyToken, onlyAdmin, createPlaylist);
router.put("/:id", verifyToken, onlyAdmin, updatePlaylist);

module.exports = router;