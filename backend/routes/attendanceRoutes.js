const express = require("express");
const authenticateToken = require("../middleware/authMiddleware");
const { checkPermission } = require("../middleware/roleMiddleware");
const {
  getAttendance,
  getMyAttendance,
  sendHeartbeat,
  clockIn,
  clockOut,
} = require("../controllers/AttendanceController");

const router = express.Router();

// Apply auth check to all attendance endpoints
router.use(authenticateToken);

router.get("/", checkPermission("view"), getAttendance);
router.get("/my-attendance", getMyAttendance);
router.post("/heartbeat", sendHeartbeat);
router.post("/clock-in", clockIn);
router.post("/clock-out", clockOut);

module.exports = router;
