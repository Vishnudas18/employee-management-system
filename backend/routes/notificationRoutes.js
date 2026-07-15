const express = require("express");
const {
    getNotifications,
    markAllAsRead,
    deleteNotification
} = require("../controllers/notificationController");

const authenticateToken = require("../middleware/authMiddleware");

const router = express.Router();

router.use(authenticateToken);

router.get("/", getNotifications);
router.put("/mark-all-read", markAllAsRead);
router.delete("/:id", deleteNotification);

module.exports = router;
