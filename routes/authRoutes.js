import express from "express";
import { db } from "../config/db.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

const router = express.Router();


// =====================
// РЕГИСТРАЦИЯ
// =====================

router.post(
    "/register",
    async (req, res) => {
        try {
            const {
                name,
                email,
                password
            } = req.body;

            const [exists] =
                await db.query(
                    `
                    SELECT id
                    FROM users
                    WHERE email=?
                `,
                    [email]
                );

            if (
                exists.length > 0
            ) {
                return res.json({
                    error:
                        "Email уже используется"
                });
            }

            const hash =
                await bcrypt.hash(
                    password,
                    10
                );

            await db.query(
                `
                INSERT INTO users
                (
                    login,
                    email,
                    password
                )
                VALUES
                (?, ?, ?)
            `,
                [
                    name,
                    email,
                    hash
                ]
            );

            res.json({
                success: true
            });

        } catch (err) {
            console.error(err);

            res.status(500).json({
                error:
                    "Ошибка регистрации"
            });
        }
    }
);


// =====================
// ВХОД
// =====================

router.post(
    "/login",
    async (req, res) => {
        try {
            const {
                email,
                password
            } = req.body;

            const [rows] =
                await db.query(
                    `
                    SELECT *
                    FROM users
                    WHERE email=?
                `,
                    [email]
                );

            if (
                rows.length === 0
            ) {
                return res.json({
                    error:
                        "Пользователь не найден"
                });
            }

            const user =
                rows[0];

            const match =
                await bcrypt.compare(
                    password,
                    user.password
                );

            if (!match) {
                return res.json({
                    error:
                        "Неверный пароль"
                });
            }

            const token =
                jwt.sign(
                    {
                        id: user.id,
                        role: user.role
                    },
                    "SUPER_SECRET_KEY"
                );

            res.json({
                token,

                user: {
                    id:
                    user.id,

                    login:
                    user.login,

                    email:
                    user.email,

                    avatar:
                    user.avatar,

                    role:
                    user.role
                }
            });

        } catch (err) {
            console.error(err);

            res.status(500).json({
                error:
                    "Ошибка входа"
            });
        }
    }
);

export default router;