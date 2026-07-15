const pool = require("../config/db");

// Helper function to create an audit log directly
const createAuditLog = async (userId, email, role, action, details) => {
    try {
        await pool.query(
            `INSERT INTO audit_logs (user_id, email, role, action, details)
             VALUES ($1, $2, $3, $4, $5)`,
            [userId, email, role, action, details]
        );
        console.log(`Audit Log: [${role || "System"}] ${email || "anonymous"} -> ${action}`);
    } catch (error) {
        console.error("Failed to insert audit log:", error);
    }
};

// Helper function to log an action using the Express req object
const logRequestAction = async (req, action, details) => {
    try {
        const userId = req.user ? req.user.id : null;
        const email = req.user ? req.user.email : null;
        const role = req.user ? req.user.role : null;
        await createAuditLog(userId, email, role, action, details);
    } catch (error) {
        console.error("Failed to log request action:", error);
    }
};

// GET all audit logs (Admin only)
const getAuditLogs = async (req, res) => {
    try {
        const result = await pool.query(
            "SELECT id, user_id, email, role, action, details, created_at FROM audit_logs ORDER BY created_at DESC"
        );
        res.json(result.rows);
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

module.exports = {
    createAuditLog,
    logRequestAction,
    getAuditLogs
};
