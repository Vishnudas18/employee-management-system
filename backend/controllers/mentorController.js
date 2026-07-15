const pool = require("../config/db");
const bcrypt = require("bcrypt");
const { createNotification } = require("./notificationController");
const { logRequestAction } = require("./auditController");

// GET all Mentor users
const getMentors = async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT mentor_id AS user_id, full_name, email, 'Mentor'::varchar AS role FROM mentors ORDER BY mentor_id"
    );
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET single Mentor user by ID
const getMentorById = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(
      "SELECT mentor_id AS user_id, full_name, email, 'Mentor'::varchar AS role FROM mentors WHERE mentor_id = $1",
      [id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Mentor account not found" });
    }
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// CREATE new Mentor user
const createMentor = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: "Name, email, and password are required" });
    }

    // Check if email exists in any table
    const checkEmail = await pool.query(
      `SELECT email FROM users WHERE email = $1
       UNION
       SELECT email FROM hrs WHERE email = $1
       UNION
       SELECT email FROM mentors WHERE email = $1
       UNION
       SELECT email FROM interns WHERE email = $1`,
      [email]
    );
    if (checkEmail.rows.length > 0) {
      return res.status(409).json({ message: "Email already exists" });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Insert new user into mentors table
    const result = await pool.query(
      "INSERT INTO mentors (full_name, email, password) VALUES ($1, $2, $3) RETURNING mentor_id AS user_id, full_name, email, 'Mentor'::varchar AS role",
      [name, email, hashedPassword]
    );

    await createNotification("info", "New Mentor Onboarded", `Mentor ${name} (${email}) has been registered.`);
    await logRequestAction(req, "Create Mentor", `Onboarded Mentor ${name} (${email})`);

    res.status(201).json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// UPDATE Mentor user details
const updateMentor = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, password } = req.body;

    if (!name || !email) {
      return res.status(400).json({ message: "Name and email are required" });
    }

    // Check if email exists for other users in any table
    const checkEmail = await pool.query(
      `SELECT email FROM users WHERE email = $1
       UNION
       SELECT email FROM hrs WHERE email = $1
       UNION
       SELECT email FROM mentors WHERE email = $1 AND mentor_id != $2
       UNION
       SELECT email FROM interns WHERE email = $1`,
      [email, id]
    );
    if (checkEmail.rows.length > 0) {
      return res.status(409).json({ message: "Email is already taken" });
    }

    let queryText;
    let queryParams;

    if (password) {
      const hashedPassword = await bcrypt.hash(password, 10);
      queryText = `
        UPDATE mentors
        SET full_name = $1, email = $2, password = $3
        WHERE mentor_id = $4
        RETURNING mentor_id AS user_id, full_name, email, 'Mentor'::varchar AS role
      `;
      queryParams = [name, email, hashedPassword, id];
    } else {
      queryText = `
        UPDATE mentors
        SET full_name = $1, email = $2
        WHERE mentor_id = $3
        RETURNING mentor_id AS user_id, full_name, email, 'Mentor'::varchar AS role
      `;
      queryParams = [name, email, id];
    }

    const result = await pool.query(queryText, queryParams);
    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Mentor account not found or cannot be modified" });
    }

    await logRequestAction(req, "Update Mentor", `Updated Mentor profile for ${name} (${email})`);
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// DELETE Mentor user
const deleteMentor = async (req, res) => {
  try {
    const { id } = req.params;
    const mentorResult = await pool.query("SELECT full_name, email FROM mentors WHERE mentor_id = $1", [id]);

    const result = await pool.query(
      "DELETE FROM mentors WHERE mentor_id = $1 RETURNING mentor_id AS user_id",
      [id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Mentor account not found or cannot be deleted" });
    }

    if (mentorResult.rows.length > 0) {
      const mentor = mentorResult.rows[0];
      await logRequestAction(req, "Delete Mentor", `Deleted Mentor profile for ${mentor.full_name} (${mentor.email})`);
    } else {
      await logRequestAction(req, "Delete Mentor", `Deleted Mentor with ID ${id}`);
    }

    res.json({ message: "Mentor account successfully deleted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getMentors,
  getMentorById,
  createMentor,
  updateMentor,
  deleteMentor,
};
