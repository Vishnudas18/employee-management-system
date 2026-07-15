const pool = require("../config/db");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { trackUserSession } = require("./AttendanceController");
const { createNotification } = require("./notificationController");
const { createAuditLog } = require("./auditController");

const login = async (req, res) => {

  try {

    const { email, password } = req.body;

    const result = await pool.query(
      `SELECT user_id AS id, full_name AS name, email, password, role FROM users WHERE email = $1
       UNION ALL
       SELECT hr_id AS id, full_name AS name, email, password, 'HR'::varchar AS role FROM hrs WHERE email = $1
       UNION ALL
       SELECT mentor_id AS id, full_name AS name, email, password, 'Mentor'::varchar AS role FROM mentors WHERE email = $1
       UNION ALL
       SELECT intern_id AS id, name AS name, email, password, 'Intern'::varchar AS role FROM interns WHERE email = $1`,
      [email]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({
        message: "Invalid Email or Password",
      });
    }

    const user = result.rows[0];

    const isMatch = await bcrypt.compare(
      password,
      user.password
    );

    if (!isMatch) {
      return res.status(401).json({
        message: "Invalid Email or Password",
      });
    }

    const token = jwt.sign(
      {
        id: user.id,
        email: user.email,
        role: user.role,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "1d",
      }
    );

    // Automatically clock in if user is Employee or Intern
    await trackUserSession(user.email, user.role);

    // Create notification for Admin if HR, Mentor, or Intern logs in
    if (["HR", "Mentor", "Intern"].includes(user.role)) {
      await createNotification(
        "success",
        "User Logged In",
        `${user.role} ${user.name} (${user.email}) logged into the system.`
      );
    }
 
    // Create Audit Log
    await createAuditLog(user.id, user.email, user.role, "User Login", `${user.role} ${user.name} (${user.email}) logged into the system.`);

    res.json({
      message: "Login Successful",
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });

  } catch (error) {

    res.status(500).json({
      message: error.message,
    });

  }

};

module.exports = {
  login,
};