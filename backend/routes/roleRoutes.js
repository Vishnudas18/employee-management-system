const express = require("express");
const authenticateToken = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");
const {
    getRolePermissions,
    createRolePermission,
    deleteRolePermission
} = require("../controllers/roleController");

const router = express.Router();

// Only Admin can view or configure role permissions
router.use(authenticateToken);
router.use(authorizeRoles("Admin"));

router.get("/permissions", getRolePermissions);
router.post("/permissions", createRolePermission);
router.delete("/permissions/:id", deleteRolePermission);

module.exports = router;
