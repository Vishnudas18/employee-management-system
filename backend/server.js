const express = require("express");
const cors = require("cors");
require("dotenv").config();

const pool = require("./config/db");
const createAdmin = require("./createAdmin");
const internRoutes = require("./routes/internRoutes");
const departmentRoutes = require("./routes/departmentRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");
const authRoutes = require("./routes/authRoutes");
const hrRoutes = require("./routes/hrRoutes");
const mentorRoutes = require("./routes/mentorRoutes");
const attendanceRoutes = require("./routes/attendanceRoutes");
const notificationRoutes = require("./routes/notificationRoutes");
const roleRoutes = require("./routes/roleRoutes");
const auditRoutes = require("./routes/auditRoutes");

const app = express();

const PORT = process.env.PORT || 5001;

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
    res.send("Employee Management API");
});

// Intern Routes
app.use("/interns", internRoutes);

// Department Routes
app.use("/departments", departmentRoutes);

// Dashboard Routes
app.use("/dashboard", dashboardRoutes);

// Auth Routes
app.use("/auth", authRoutes);

// HR Routes
app.use("/hr", hrRoutes);

// Mentor Routes
app.use("/mentors", mentorRoutes);

// Attendance Routes
app.use("/attendance", attendanceRoutes);

// Notification Routes
app.use("/notifications", notificationRoutes);

// Role Routes
app.use("/roles", roleRoutes);

// Audit Routes
app.use("/audit", auditRoutes);

async function startServer() {

    try {

        await pool.query("SELECT 1");

        await createAdmin();

        console.log("✅ PostgreSQL Connected");

        app.listen(PORT, () => {

            console.log(`🚀 Server Running on Port ${PORT}`);

        });

    } catch (error) {

        console.error(error.message);

    }

}

startServer();