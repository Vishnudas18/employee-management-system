const express = require("express");
const authenticateToken = require("../middleware/authMiddleware");
const { checkPermission } = require("../middleware/roleMiddleware");
const {
  getMentors,
  getMentorById,
  createMentor,
  updateMentor,
  deleteMentor,
} = require("../controllers/mentorController");

const router = express.Router();

router.use(authenticateToken);

router.get("/", checkPermission("view"), getMentors);
router.get("/:id", checkPermission("view"), getMentorById);
router.post("/", checkPermission("add"), createMentor);
router.put("/:id", checkPermission("edit"), updateMentor);
router.delete("/:id", checkPermission("delete"), deleteMentor);

module.exports = router;
