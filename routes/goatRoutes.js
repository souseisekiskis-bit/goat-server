import express from "express";
import {
    getAllGoats,
    getGoatById,
    addGoat,
    updateGoat,
    deleteGoat
} from "../controllers/goatController.js";

import { db } from "../config/db.js";
import auth from "../middleware/auth.js";

const router = express.Router();


// ВСЕ КОЗЫ
router.get("/", getAllGoats);


// ОДНА КОЗА
router.get("/:id", getGoatById);


// ДОБАВИТЬ
router.post("/", addGoat);


// ИЗМЕНИТЬ
router.put("/:id", updateGoat);


// УДАЛИТЬ
router.delete("/:id", deleteGoat);


// ======================
// ВСЕ МЕТКИ КОЗЫ
// ======================
router.get(
    "/:id/sightings",
    async (req, res) => {
        try {
            const [rows] = await db.query(
                `
                SELECT
                    goat_sightings.*,
                    users.login
                FROM goat_sightings
                LEFT JOIN users
                    ON users.id =
                    goat_sightings.user_id
                WHERE goat_id = ?
                ORDER BY created_at DESC
                `,
                [req.params.id]
            );

            res.json(rows);
        } catch (err) {
            console.log(err);

            res.json({
                error: "Ошибка сервера"
            });
        }
    }
);


// ======================
// ДОБАВИТЬ МЕТКУ
// ======================
router.post(
    "/:id/sighting",
    auth,
    async (req, res) => {
        try {
            const {
                lat,
                lng,
                note
            } = req.body;

            await db.query(
                `
                INSERT INTO goat_sightings
                (
                    goat_id,
                    user_id,
                    lat,
                    lng,
                    note
                )
                VALUES (?, ?, ?, ?, ?)
                `,
                [
                    req.params.id,
                    req.user.id,
                    lat,
                    lng,
                    note
                ]
            );

            res.json({
                success: true
            });

        } catch (err) {
            console.log(err);

            res.json({
                error: "Ошибка сервера"
            });
        }
    }
);

export default router;