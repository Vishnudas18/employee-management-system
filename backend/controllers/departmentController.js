const pool = require("../config/db");

// GET ALL DEPARTMENTS
const getDepartments = async (req, res) => {
    try {
        const result = await pool.query(
            "SELECT * FROM departments ORDER BY department_id"
        );
        res.json(result.rows);
    } catch (error) {
        console.log(error);
        res.status(500).json({
            message: error.message
        });
    }
};

// GET DEPARTMENT BY ID
const getDepartmentById = async (req, res) => {
    try {
        const { id } = req.params;
        const result = await pool.query(
            "SELECT * FROM departments WHERE department_id = $1",
            [id]
        );
        if (result.rows.length === 0) {
            return res.status(404).json({ message: "Department not found" });
        }
        res.json(result.rows[0]);
    } catch (error) {
        console.log(error);
        res.status(500).json({
            message: error.message
        });
    }
};

// CREATE DEPARTMENT
const createDepartment = async (req, res) => {
    try {
        const { department_name, description } = req.body;
        const result = await pool.query(
            `INSERT INTO departments (department_name, description)
             VALUES ($1, $2)
             RETURNING *`,
            [department_name, description]
        );
        res.status(201).json(result.rows[0]);
    } catch (error) {
        console.log(error);
        res.status(500).json({
            message: error.message
        });
    }
};

// UPDATE DEPARTMENT
const updateDepartment = async (req, res) => {
    try {
        const { id } = req.params;
        const { department_name, description } = req.body;
        const result = await pool.query(
            `UPDATE departments
             SET department_name = $1, description = $2
             WHERE department_id = $3
             RETURNING *`,
            [department_name, description, id]
        );
        if (result.rows.length === 0) {
            return res.status(404).json({ message: "Department not found" });
        }
        res.json(result.rows[0]);
    } catch (error) {
        console.log(error);
        res.status(500).json({
            message: error.message
        });
    }
};

// DELETE DEPARTMENT
const deleteDepartment = async (req, res) => {
    try {
        const { id } = req.params;
        await pool.query(
            "DELETE FROM departments WHERE department_id = $1",
            [id]
        );
        res.json({
            message: "Department Deleted"
        });
    } catch (error) {
        console.log(error);
        res.status(500).json({
            message: error.message
        });
    }
};

module.exports = {
    getDepartments,
    getDepartmentById,
    createDepartment,
    updateDepartment,
    deleteDepartment
};