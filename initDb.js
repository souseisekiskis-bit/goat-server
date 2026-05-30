import fs from "fs";
import path from "path";
import { db } from "./config/db.js";

// путь к schema.sql внутри папки database
const sqlPath = path.resolve("./database/schema.sql");

const sql = fs.readFileSync(sqlPath, "utf8");

async function init() {
    try {
        await db.query(sql);
        console.log("Schema imported successfully");
    } catch (err) {
        console.error("Error importing schema:", err);
    } finally {
        process.exit();
    }
}

init();