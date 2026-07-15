const pool = require("../config/db");

// Internal helper to create a notification
const createNotification = async (type, title, message) => {
    try {
        await pool.query(
            "INSERT INTO notifications (type, title, message) VALUES ($1, $2, $3)",
            [type || "info", title, message]
        );
        console.log(`Notification created: [${type}] ${title}`);
    } catch (error) {
        console.error("Failed to create notification:", error);
    }
};

// GET all notifications
const getNotifications = async (req, res) => {
    try {
        const isHR = req.user && req.user.role === "HR";
        let result;

        if (isHR) {
            result = await pool.query(
                `SELECT id, type, title, message, read, created_at 
                 FROM notifications 
                 WHERE title NOT ILIKE '%HR%' AND message NOT ILIKE '%HR%'
                 ORDER BY created_at DESC`
            );
        } else {
            result = await pool.query(
                "SELECT id, type, title, message, read, created_at FROM notifications ORDER BY created_at DESC"
            );
        }
        res.json(result.rows);
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// PUT mark all as read
const markAllAsRead = async (req, res) => {
    try {
        const isHR = req.user && req.user.role === "HR";
        if (isHR) {
            await pool.query(
                `UPDATE notifications 
                 SET read = true 
                 WHERE read = false AND title NOT ILIKE '%HR%' AND message NOT ILIKE '%HR%'`
            );
        } else {
            await pool.query(
                "UPDATE notifications SET read = true WHERE read = false"
            );
        }
        res.json({ message: "All notifications marked as read" });
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// DELETE single notification
const deleteNotification = async (req, res) => {
    try {
        const { id } = req.params;
        await pool.query(
            "DELETE FROM notifications WHERE id = $1",
            [id]
        );
        res.json({ message: "Notification deleted" });
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

module.exports = {
    createNotification,
    getNotifications,
    markAllAsRead,
    deleteNotification
};
