const express = require("express");
const authenticateToken = require("../middleware/authMiddleware");
const { checkPermission } = require("../middleware/roleMiddleware");
const {
  getHRs,
  getHRById,
  createHR,
  updateHR,
  deleteHR,
} = require("../controllers/hrController");

const router = express.Router();

router.use(authenticateToken);

router.get("/", checkPermission("view"), getHRs);
router.get("/:id", checkPermission("view"), getHRById);
router.post("/", checkPermission("add"), createHR);
router.put("/:id", checkPermission("edit"), updateHR);
router.delete("/:id", checkPermission("delete"), deleteHR);

module.exports = router;
