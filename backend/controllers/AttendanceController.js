const pool = require("../config/db");
const { logRequestAction } = require("./auditController");

// Helper function to track/upsert user session and calculate hours/status by email
const trackUserSession = async (email, role, isClockOut = false) => {
  if (role !== "Intern") return null;

  try {
    const result = await pool.query(
      `INSERT INTO attendance (email, date, clock_in, clock_out, status, total_hours)
       VALUES ($1, CURRENT_DATE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'Clocked In', 0.00)
       ON CONFLICT (email, date)
       DO UPDATE SET
         clock_out = CURRENT_TIMESTAMP,
         total_hours = ROUND((EXTRACT(EPOCH FROM (CURRENT_TIMESTAMP - attendance.clock_in)) / 3600)::numeric, 2),
         status = CASE
           WHEN $2 = true THEN
             CASE
               WHEN EXTRACT(EPOCH FROM (CURRENT_TIMESTAMP - attendance.clock_in)) / 3600 >= 9.00 THEN 'Present'
               ELSE 'Clocked Out'
             END
           ELSE
             CASE
               WHEN attendance.status = 'Present' THEN 'Present'
               ELSE 'Clocked In'
             END
         END
       RETURNING *`,
      [email, isClockOut]
    );
    return result.rows[0];
  } catch (error) {
    console.error("Error tracking user session:", error.message);
    return null;
  }
};

// GET all attendance records (Admin only)
const getAttendance = async (req, res) => {
  try {
    const { role } = req.user;

    if (role !== "Admin") {
      return res.status(403).json({
        message: "You don't have permission to perform this action. Only Admin can view Intern attendance."
      });
    }

    // Helper CTE to fetch names, emails, and roles across all tables
    const queryText = `
      WITH all_users AS (
        SELECT full_name, email, role FROM users
        UNION ALL
        SELECT full_name, email, 'HR'::varchar AS role FROM hrs
        UNION ALL
        SELECT full_name, email, 'Mentor'::varchar AS role FROM mentors
        UNION ALL
        SELECT name AS full_name, email, 'Intern'::varchar AS role FROM interns
      )
      SELECT a.*, u.full_name, u.email, u.role
      FROM attendance a
      JOIN all_users u ON a.email = u.email
      WHERE u.role = 'Intern'
      ORDER BY a.date DESC, a.clock_in DESC
    `;

    const result = await pool.query(queryText);
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET current user's attendance records
const getMyAttendance = async (req, res) => {
  try {
    const { email, role } = req.user;

    // First, refresh today's tracking status
    await trackUserSession(email, role);

    const result = await pool.query(
      `SELECT * FROM attendance 
       WHERE email = $1 
       ORDER BY date DESC, clock_in DESC`,
      [email]
    );
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Heartbeat endpoint to update active session (called by frontend)
const sendHeartbeat = async (req, res) => {
  try {
    const { email, role } = req.user;

    if (role !== "Intern") {
      return res.json({ message: "Attendance tracking skipped for this role." });
    }

    const record = await trackUserSession(email, role);
    res.json({
      message: "Session time updated",
      record
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Manual clock in
const clockIn = async (req, res) => {
  try {
    const { email, role } = req.user;

    if (role !== "Intern") {
      return res.status(400).json({ message: "Attendance only tracked for Interns" });
    }

    // Check if already clocked in today
    const check = await pool.query(
      "SELECT * FROM attendance WHERE email = $1 AND date = CURRENT_DATE",
      [email]
    );

    if (check.rows.length > 0) {
      return res.status(400).json({ message: "Already clocked in for today" });
    }

    const result = await pool.query(
      `INSERT INTO attendance (email, date, clock_in, clock_out, status)
       VALUES ($1, CURRENT_DATE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'Clocked In')
       RETURNING *`,
      [email]
    );

    await logRequestAction(req, "Clock In", "Intern clocked in manually");

    res.status(201).json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Manual clock out
const clockOut = async (req, res) => {
  try {
    const { email, role } = req.user;

    if (role !== "Intern") {
      return res.status(400).json({ message: "Attendance only tracked for Interns" });
    }

    const record = await trackUserSession(email, role, true);
    if (!record) {
      return res.status(404).json({ message: "No active attendance record found for today. Please clock in first." });
    }

    await logRequestAction(req, "Clock Out", `Intern clocked out manually. Total Hours: ${record.total_hours}, Status: ${record.status}`);

    res.json({
      message: "Clock out successful",
      record
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getAttendance,
  getMyAttendance,
  sendHeartbeat,
  clockIn,
  clockOut,
  trackUserSession
};
