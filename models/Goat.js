import { db } from "../config/db.js";

export async function getAllGoats() {
    try {
        const [rows] = await db.query("SELECT * FROM goats");
        return rows; // ← обязательно массив
    } catch (e) {
        console.error("DB GOATS ERROR:", e);
        throw e;
    }
}
