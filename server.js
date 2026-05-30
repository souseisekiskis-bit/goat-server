import express from "express";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";

import { db } from "./config/db.js";

import authRoutes from "./routes/authRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import postRoutes from "./routes/postRoutes.js";
import goatRoutes from "./routes/goatRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";

dotenv.config();

const app = express();

// ===== MIDDLEWARE =====
app.use(cors({
    origin: "*"
}));

app.use(express.json());

// ===== PATH =====
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ===== STATIC FILES =====
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// ===== ROUTES =====
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/posts", postRoutes);
app.use("/api/goats", goatRoutes);
app.use("/api/admin", adminRoutes);

// ===== TEST ROUTE =====
app.get("/", (req, res) => {
    res.json({ message: "API is working 🐐" });
});

// ===== START SERVER =====
const PORT = process.env.PORT || 3001;

app.listen(PORT, async () => {
    console.log(`Server running on port ${PORT}`);

    // DB TEST
    try {
        await db.query("SELECT 1");
        console.log("DB CONNECTED OK");
    } catch (err) {
        console.log("DB ERROR:", err);
    }
});