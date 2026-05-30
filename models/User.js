import { db } from "../config/db.js";

export async function findUserByEmail(email) {
    const [rows] = await db.query(
        "SELECT * FROM users WHERE email = ?",
        [email]
    );
    return rows[0];
}

export async function createUser(login, email, passwordHash) {
    const [result] = await db.query(
        "INSERT INTO users (login, email, password_hash) VALUES (?, ?, ?)",
        [login, email, passwordHash]
    );
    return result.insertId;
}
