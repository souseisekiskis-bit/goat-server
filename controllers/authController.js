import express from "express";
import { db } from "../config/db.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

const router = express.Router();


// =====================
//   РЕГИСТРАЦИЯ
// =====================
router.post("/register", async (req, res) => {
    try {
        const { login, email, password } = req.body;

        if (!login || !email || !password) {
            return res.json({
                success: false,
                error: "Заполните все поля"
            });
        }

        const [exists] = await db.query(
            "SELECT id FROM users WHERE email = ?",
            [email]
        );

        if (exists.length > 0) {
            return res.json({
                success: false,
                error: "Email уже используется"
            });
        }

        const hash = await bcrypt.hash(password, 10);

        await db.query(
            "INSERT INTO users (login, email, password) VALUES (?, ?, ?)",
            [login, email, hash]
        );

        res.json({ success: true });

    } catch (e) {
        console.error("REGISTER ERROR:", e);
        res.json({
            success: false,
            error: "Ошибка сервера"
        });
    }
});


// =====================
//   ВХОД
// =====================
router.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        const [rows] = await db.query(
            "SELECT * FROM users WHERE email = ?",
            [email]
        );

        if (rows.length === 0) {
            return res.json({
                success: false,
                error: "Пользователь не найден"
            });
        }

        const user = rows[0];

        const match = await bcrypt.compare(
            password,
            user.password
        );

        if (!match) {
            return res.json({
                success: false,
                error: "Неверный пароль"
            });
        }

        const token = jwt.sign(
            { id: user.id },
            "SUPER_SECRET_KEY"
        );

        res.json({
            success: true,
            token,
            user: {
                id: user.id,
                login: user.login,
                email: user.email,
                avatar: user.avatar
            }
        });

    } catch (e) {
        console.error("LOGIN ERROR:", e);
        res.json({
            success: false,
            error: "Ошибка сервера"
        });
    }
});

export default router;