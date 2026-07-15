const pool = require("../config/db");
const { logRequestAction } = require("./auditController");

// GET all role permissions
const getRolePermissions = async (req, res) => {
    try {
        const result = await pool.query(
            "SELECT id, role, description, role_date, can_view, can_add, can_create, can_edit, can_delete FROM role_permissions ORDER BY role_date DESC, id DESC"
        );
        res.json(result.rows);
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// POST create role permission record
const createRolePermission = async (req, res) => {
    try {
        const { role, description, role_date, can_view, can_add, can_create, can_edit, can_delete } = req.body;

        if (!role) {
            return res.status(400).json({ message: "Role name is required" });
        }

        const dateVal = role_date ? new Date(role_date) : new Date();

        const result = await pool.query(
            `INSERT INTO role_permissions 
             (role, description, role_date, can_view, can_add, can_create, can_edit, can_delete) 
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8) 
             RETURNING *`,
            [
                role, 
                description || "", 
                dateVal, 
                !!can_view, 
                !!can_add, 
                !!can_create, 
                !!can_edit, 
                !!can_delete
            ]
        );

        await logRequestAction(req, "Create Role Permissions", `Configured authorization rules for role: ${role}`);

        res.status(201).json(result.rows[0]);
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// DELETE a role permission record by ID
const deleteRolePermission = async (req, res) => {
    try {
        const { id } = req.params;
        const result = await pool.query(
            "DELETE FROM role_permissions WHERE id = $1 RETURNING *",
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ message: "Role permission record not found" });
        }

        const deletedRole = result.rows[0];
        await logRequestAction(req, "Delete Role Permissions", `Removed authorization rules for role: ${deletedRole.role}`);

        res.json({ message: "Role configuration card deleted successfully" });
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

module.exports = {
    getRolePermissions,
    createRolePermission,
    deleteRolePermission
};
