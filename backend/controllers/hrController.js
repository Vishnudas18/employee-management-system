const pool = require("../config/db");
const bcrypt = require("bcrypt");
const { createNotification } = require("./notificationController");
const { logRequestAction } = require("./auditController");

const getHRs = async (req, res) => {
    try {
        const result = await pool.query(
            "SELECT user_id, full_name, email, role FROM users WHERE role = $1 ORDER BY user_id",
            ["HR"]
        );
        res.json(result.rows);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const getHRById = async (req, res) => {
    try {
        const { id } = req.params;
        const result = await pool.query(
            "SELECT user_id, full_name, email, role FROM users WHERE user_id = $1 AND role = $2",
            [id, "HR"]
        );
        if (result.rows.length === 0) {
            return res.status(404).json({ message: "HR account not found" });
        }
        res.json(result.rows[0]);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const createHR = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({ message: "Name, email, and password are required" });
        }

        const checkEmail = await pool.query("SELECT user_id FROM users WHERE email = $1", [email]);
        if (checkEmail.rows.length > 0) {
            return res.status(409).json({ message: "Email already exists" });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const result = await pool.query(
            "INSERT INTO users (full_name, email, password, role) VALUES ($1, $2, $3, $4) RETURNING user_id, full_name, email, role",
            [name, email, hashedPassword, "HR"]
        );

        await createNotification("info", "New HR Onboarded", `HR ${name} (${email}) has been registered.`);
        await logRequestAction(req, "Create HR", `Onboarded HR manager ${name} (${email})`);

        res.status(201).json(result.rows[0]);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const updateHR = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, email, password } = req.body;

        if (!name || !email) {
            return res.status(400).json({ message: "Name and email are required" });
        }

        const checkEmail = await pool.query(
            "SELECT user_id FROM users WHERE email = $1 AND user_id != $2",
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
        UPDATE users
        SET full_name = $1, email = $2, password = $3
        WHERE user_id = $4 AND role = $5
        RETURNING user_id, full_name, email, role
      `;
            queryParams = [name, email, hashedPassword, id, "HR"];
        } else {
            queryText = `
        UPDATE users
        SET full_name = $1, email = $2
        WHERE user_id = $3 AND role = $4
        RETURNING user_id, full_name, email, role
      `;
            queryParams = [name, email, id, "HR"];
        }

        const result = await pool.query(queryText, queryParams);
        if (result.rows.length === 0) {
            return res.status(404).json({ message: "HR account not found or cannot be modified" });
        }

        await logRequestAction(req, "Update HR", `Updated HR profile for ${name} (${email})`);
        res.json(result.rows[0]);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const deleteHR = async (req, res) => {
    try {
        const { id } = req.params;
        const hrResult = await pool.query("SELECT full_name, email FROM users WHERE user_id = $1 AND role = $2", [id, "HR"]);

        const result = await pool.query(
            "DELETE FROM users WHERE user_id = $1 AND role = $2 RETURNING user_id",
            [id, "HR"]
        );
        if (result.rows.length === 0) {
            return res.status(404).json({ message: "HR account not found or cannot be deleted" });
        }

        if (hrResult.rows.length > 0) {
            const hr = hrResult.rows[0];
            await logRequestAction(req, "Delete HR", `Deleted HR profile for ${hr.full_name} (${hr.email})`);
        } else {
            await logRequestAction(req, "Delete HR", `Deleted HR with ID ${id}`);
        }

        res.json({ message: "HR account successfully deleted" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    getHRs,
    getHRById,
    createHR,
    updateHR,
    deleteHR,
};
