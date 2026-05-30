import express from "express";
import { db } from "../config/db.js";
import auth from "../middleware/auth.js";

const router = express.Router();


// ===== ПРОВЕРКА АДМИНА =====
const adminOnly = (
    req,
    res,
    next
) => {
    if (
        req.user.role !==
        "admin"
    ) {
        return res
            .status(403)
            .json({
                error:
                    "Нет доступа"
            });
    }

    next();
};


// ===== ВСЕ ПОЛЬЗОВАТЕЛИ =====
router.get(
    "/users",
    auth,
    adminOnly,
    async (
        req,
        res
    ) => {
        try {
            const [users] =
                await db.query(`
                    SELECT
                        id,
                        login,
                        role,
                        blocked
                    FROM users
                `);

            res.json(
                users
            );

        } catch (err) {
            console.error(
                err
            );

            res
                .status(500)
                .json({
                    error:
                        "Ошибка"
                });
        }
    }
);


// ===== БЛОК =====
router.put(
    "/users/:id/block",
    auth,
    adminOnly,
    async (
        req,
        res
    ) => {
        await db.query(`
            UPDATE users
            SET blocked=1
            WHERE id=?
        `, [
            req.params.id
        ]);

        res.json({
            success: true
        });
    }
);


// ===== РАЗБЛОК =====
router.put(
    "/users/:id/unblock",
    auth,
    adminOnly,
    async (
        req,
        res
    ) => {
        await db.query(`
            UPDATE users
            SET blocked=0
            WHERE id=?
        `, [
            req.params.id
        ]);

        res.json({
            success: true
        });
    }
);


// ===== УДАЛИТЬ =====
router.delete(
    "/users/:id",
    auth,
    adminOnly,
    async (
        req,
        res
    ) => {
        await db.query(`
            DELETE FROM users
            WHERE id=?
        `, [
            req.params.id
        ]);

        res.json({
            success: true
        });
    }
);

export default router;