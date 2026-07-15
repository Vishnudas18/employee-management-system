const express = require("express");
const authenticateToken = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");
const { getAuditLogs } = require("../controllers/auditController");

const router = express.Router();

// Only Admin can retrieve audit logs
router.use(authenticateToken);
router.use(authorizeRoles("Admin"));

router.get("/logs", getAuditLogs);

module.exports = router;
