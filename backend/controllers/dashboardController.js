const pool = require("../config/db");

const getDashboardStats = async (req, res) => {
    try {
        // Total Interns
        const internCountRes = await pool.query("SELECT COUNT(*) FROM interns");
        const totalInterns = parseInt(internCountRes.rows[0].count, 10) || 0;

        // Total HR (role = 'HR' in users table)
        const hrCountRes = await pool.query("SELECT COUNT(*) FROM users WHERE role = 'HR'");
        const totalHR = parseInt(hrCountRes.rows[0].count, 10) || 0;

        // Total Mentors
        const mentorCountRes = await pool.query("SELECT COUNT(*) FROM mentors");
        const totalMentors = parseInt(mentorCountRes.rows[0].count, 10) || 0;

        // Average Attendance
        const avgAttendanceRes = await pool.query(`
            SELECT COALESCE(
                ROUND(
                    (SUM(CASE 
                        WHEN status = 'Present' THEN 1.0 
                        WHEN status = 'Half Day' THEN 0.5 
                        ELSE 0.0 
                     END) / COUNT(*)) * 100, 
                    1
                ), 
                0
            ) AS avg_attendance 
            FROM attendance
        `);
        const averageAttendance = parseFloat(avgAttendanceRes.rows[0].avg_attendance) || 0;

        res.json({
            totalInterns,
            totalHR,
            totalMentors,
            averageAttendance
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: error.message
        });
    }
};

module.exports = {
    getDashboardStats
};
