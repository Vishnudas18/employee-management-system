const express = require("express");
const authenticateToken = require("../middleware/authMiddleware");
const { checkPermission } = require("../middleware/roleMiddleware");
const {
    getDepartments,
    getDepartmentById,
    createDepartment,
    updateDepartment,
    deleteDepartment
} = require("../controllers/departmentController");

const router = express.Router();

router.use(authenticateToken);

router.get("/", checkPermission("view"), getDepartments);
router.get("/:id", checkPermission("view"), getDepartmentById);
router.post("/", checkPermission("add"), createDepartment);
router.put("/:id", checkPermission("edit"), updateDepartment);
router.delete("/:id", checkPermission("delete"), deleteDepartment);

module.exports = router;

