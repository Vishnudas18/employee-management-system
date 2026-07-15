const bcrypt = require("bcrypt");
const pool = require("./config/db");

async function seedDefaultPermissions() {
  const roles = [
    { role: 'HR', description: 'Human Resources', can_view: true, can_add: true, can_create: true, can_edit: true, can_delete: true },
    { role: 'Mentor', description: 'Technical Mentor', can_view: true, can_add: false, can_create: false, can_edit: false, can_delete: false },
    { role: 'Intern', description: 'Intern Student', can_view: true, can_add: false, can_create: false, can_edit: false, can_delete: false },
    { role: 'Employee', description: 'Standard Employee', can_view: true, can_add: false, can_create: false, can_edit: false, can_delete: false }
  ];

  for (const r of roles) {
    try {
      const existing = await pool.query("SELECT id FROM role_permissions WHERE role = $1 LIMIT 1", [r.role]);
      if (existing.rows.length === 0) {
        await pool.query(
          `INSERT INTO role_permissions (role, description, role_date, can_view, can_add, can_create, can_edit, can_delete)
           VALUES ($1, $2, CURRENT_TIMESTAMP, $3, $4, $5, $6, $7)`,
          [r.role, r.description, r.can_view, r.can_add, r.can_create, r.can_edit, r.can_delete]
        );
        console.log(`✅ Seeded default permissions for role: ${r.role}`);
      }
    } catch (err) {
      console.error(`❌ Error seeding role permissions for ${r.role}:`, err.message);
    }
  }
}

async function createAdmin() {
  try {
    await seedDefaultPermissions();

    const hashedPassword = await bcrypt.hash("admin123", 10);

    const existingAdmin = await pool.query(
      "SELECT user_id FROM users WHERE email=$1",
      ["admin@gmail.com"]
    );

    if (existingAdmin.rows.length > 0) {
      await pool.query(
        `
        UPDATE users
        SET full_name=$1, password=$2, role=$3
        WHERE email=$4
        `,
        ["Administrator", hashedPassword, "Admin", "admin@gmail.com"]
      );
    } else {
      await pool.query(
        `
        INSERT INTO users
        (full_name,email,password,role)
        VALUES($1,$2,$3,$4)
        `,
        ["Administrator", "admin@gmail.com", hashedPassword, "Admin"]
      );
    }

    console.log("✅ Admin Created");

  } catch (error) {

    console.log(error.message);

  }
}

if (require.main === module) {
  createAdmin().finally(() => process.exit());
}

module.exports = createAdmin;