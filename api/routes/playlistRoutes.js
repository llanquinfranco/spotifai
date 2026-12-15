const express = require("express");
const router = express.Router();
const { verifyToken, onlyAdmin } = require("../middlewares/authMiddleware");
const { getPlaylists, getRandomPlaylist, getPlaylistById, createPlaylist, updatePlaylist, deletePlaylist } = require("../controllers/playlistController");

router.get("/", getPlaylists);
router.get("/random", getRandomPlaylist);
router.get("/:id", getPlaylistById);
router.post("/", verifyToken, onlyAdmin, createPlaylist);
router.put("/:id", verifyToken, onlyAdmin, updatePlaylist);
router.delete("/:id", verifyToken, onlyAdmin, deletePlaylist);

module.exports = router;