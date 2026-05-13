import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import { pool, query } from "../config/db.js";

dotenv.config();

async function main() {
  const name = process.env.ADMIN_NAME || "SpineLab Admin";
  const email = process.env.ADMIN_EMAIL || "admin@spinelab.local";
  const phone = process.env.ADMIN_PHONE || "+60 11-6988 4619";
  const password = process.env.ADMIN_PASSWORD || "Admin123!";

  const existing = await query("SELECT id FROM users WHERE email = ?", [email]);
  const passwordHash = await bcrypt.hash(password, 12);

  if (existing.length) {
    await query(
      "UPDATE users SET name = ?, phone = ?, password_hash = ?, role = 'admin' WHERE email = ?",
      [name, phone, passwordHash, email]
    );
    console.log(`Updated admin account: ${email}`);
  } else {
    await query(
      "INSERT INTO users (name, email, phone, password_hash, role) VALUES (?, ?, ?, ?, 'admin')",
      [name, email, phone, passwordHash]
    );
    console.log(`Created admin account: ${email}`);
  }
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await pool.end();
  });
