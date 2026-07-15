const pool = require("../config/db");

const authorizeRoles = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        message: "Unauthorized",
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        message: "You don't have permission to perform this action.",
      });
    }

    next();
  };
};

const checkPermission = (action) => {
  return async (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        message: "Unauthorized"
      });
    }

    // Admin bypasses all checks
    if (req.user.role === "Admin") {
      return next();
    }

    try {
      const result = await pool.query(
        "SELECT * FROM role_permissions WHERE role = $1 ORDER BY role_date DESC, id DESC LIMIT 1",
        [req.user.role]
      );

      if (result.rows.length === 0) {
        return res.status(403).json({
          message: "You don't have permission to perform this action."
        });
      }

      const permissions = result.rows[0];
      const column = `can_${action}`;

      if (!permissions[column]) {
        return res.status(403).json({
          message: "You don't have permission to perform this action."
        });
      }

      next();
    } catch (error) {
      return res.status(500).json({
        message: error.message
      });
    }
  };
};

module.exports = {
  authorizeRoles,
  checkPermission
};