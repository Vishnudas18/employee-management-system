const express = require("express");
const authenticateToken = require("../middleware/authMiddleware");
const { checkPermission } = require("../middleware/roleMiddleware");
const {
  getInterns,
  getInternById,
  createIntern,
  updateIntern,
  deleteIntern,
} = require("../controllers/internController");

const router = express.Router();

router.use(authenticateToken);

router.get("/", checkPermission("view"), getInterns);
router.get("/:id", checkPermission("view"), getInternById);
router.post("/", checkPermission("add"), createIntern);
router.put("/:id", checkPermission("edit"), updateIntern);
router.delete("/:id", checkPermission("delete"), deleteIntern);

module.exports = router;
