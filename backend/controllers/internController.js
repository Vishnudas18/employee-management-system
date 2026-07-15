const pool = require("../config/db");
const bcrypt = require("bcrypt");
const { createNotification } = require("./notificationController");
const { logRequestAction } = require("./auditController");

// GET Interns
const getInterns = async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT i.*, d.department_name AS department 
             FROM interns i 
             LEFT JOIN departments d ON i.department_id = d.department_id 
             ORDER BY i.intern_id`
        );
        res.json(result.rows);
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// GET Intern By ID
const getInternById = async (req, res) => {
    try {
        const { id } = req.params;
        const result = await pool.query(
            `SELECT i.*, d.department_name AS department 
             FROM interns i 
             LEFT JOIN departments d ON i.department_id = d.department_id 
             WHERE i.intern_id = $1`,
            [id]
        );
        if (result.rows.length === 0) {
            return res.status(404).json({ message: "Intern not found" });
        }
        res.json(result.rows[0]);
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// POST Intern
const createIntern = async (req, res) => {
    try {
        const {
            name,
            email,
            password,
            phone,
            salary_status,
            department_id
        } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                message: "Name, email, and password are required"
            });
        }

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
            return res.status(409).json({
                message: "An account with this email already exists"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const status = salary_status === 'Paid' ? 'Paid' : 'Unpaid';

        const result = await pool.query(
            `INSERT INTO interns
            (name, email, password, phone, salary_status, department_id)
            VALUES ($1, $2, $3, $4, $5, $6)
            RETURNING *`,
            [
                name,
                email,
                hashedPassword,
                phone,
                status,
                department_id
            ]
        );

        await createNotification("info", "New Intern Onboarded", `Intern ${name} (${email}) has been registered.`);
        await logRequestAction(req, "Create Intern", `Onboarded Intern ${name} (${email})`);

        res.status(201).json(result.rows[0]);

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// PUT Intern
const updateIntern = async (req, res) => {
    try {
        const { id } = req.params;
        const {
            name,
            email,
            phone,
            salary_status,
            department_id,
            password
        } = req.body;

        const checkEmail = await pool.query(
            `SELECT email FROM users WHERE email = $1
             UNION
             SELECT email FROM hrs WHERE email = $1
             UNION
             SELECT email FROM mentors WHERE email = $1
             UNION
             SELECT email FROM interns WHERE email = $1 AND intern_id != $2`,
            [email, id]
        );

        if (checkEmail.rows.length > 0) {
            return res.status(409).json({
                message: "Email is already taken"
            });
        }

        const status = salary_status === 'Paid' ? 'Paid' : 'Unpaid';
        let queryText;
        let queryParams;

        if (password) {
            const hashedPassword = await bcrypt.hash(password, 10);
            queryText = `
                UPDATE interns
                SET name=$1, email=$2, phone=$3, salary_status=$4, department_id=$5, password=$6
                WHERE intern_id=$7
                RETURNING *
            `;
            queryParams = [name, email, phone, status, department_id, hashedPassword, id];
        } else {
            queryText = `
                UPDATE interns
                SET name=$1, email=$2, phone=$3, salary_status=$4, department_id=$5
                WHERE intern_id=$6
                RETURNING *
            `;
            queryParams = [name, email, phone, status, department_id, id];
        }

        const result = await pool.query(queryText, queryParams);
        await logRequestAction(req, "Update Intern", `Updated Intern profile for ${name} (${email})`);
        res.json(result.rows[0]);

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// DELETE Intern
const deleteIntern = async (req, res) => {
    try {
        const { id } = req.params;
        const internResult = await pool.query("SELECT name, email FROM interns WHERE intern_id=$1", [id]);

        await pool.query(
            "DELETE FROM interns WHERE intern_id=$1",
            [id]
        );

        if (internResult.rows.length > 0) {
            const intern = internResult.rows[0];
            await logRequestAction(req, "Delete Intern", `Deleted Intern profile for ${intern.name} (${intern.email})`);
        } else {
            await logRequestAction(req, "Delete Intern", `Deleted Intern with ID ${id}`);
        }

        res.json({
            message: "Intern Deleted"
        });
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

module.exports = {
    getInterns,
    getInternById,
    createIntern,
    updateIntern,
    deleteIntern
};
