import express from "express";
import multer from "multer";
import { db } from "../config/db.js";
import auth from "../middleware/auth.js";

const router = express.Router();


// =======================
// AVATAR STORAGE
// =======================
const avatarStorage = multer.diskStorage({
    destination: "uploads/avatars/",
    filename: (req, file, cb) => {
        cb(null, Date.now() + "-" + file.originalname);
    }
});

const uploadAvatar = multer({
    storage: avatarStorage
});


// =======================
// GALLERY STORAGE
// =======================
const galleryStorage = multer.diskStorage({
    destination: "uploads/gallery/",
    filename: (req, file, cb) => {
        cb(null, Date.now() + "-" + file.originalname);
    }
});

const uploadGallery = multer({
    storage: galleryStorage
});


// =======================
// МОЙ ПРОФИЛЬ
// =======================
router.get("/me", auth, async (req, res) => {
    try {
        const [rows] = await db.query(
            `
                SELECT
                    id,
                    login,
                    status,
                    bio,
                    avatar
                FROM users
                WHERE id = ?
            `,
            [req.user.id]
        );

        if (!rows.length) {
            return res.json({
                error: "Пользователь не найден"
            });
        }

        const user = rows[0];

        if (user.avatar) {
            user.avatar =
                "http://localhost:3001/uploads/avatars/" +
                user.avatar;
        }

        res.json(user);
    } catch (err) {
        console.error(err);
        res.json({
            error: "Ошибка сервера"
        });
    }
});


// =======================
// ЧУЖОЙ ПРОФИЛЬ
// =======================
router.get("/:id", async (req, res) => {
    try {
        const [rows] = await db.query(
            `
                SELECT
                    id,
                    login,
                    status,
                    bio,
                    avatar
                FROM users
                WHERE id = ?
            `,
            [req.params.id]
        );

        if (!rows.length) {
            return res.json({
                error: "Пользователь не найден"
            });
        }

        const user = rows[0];

        if (user.avatar) {
            user.avatar =
                "http://localhost:3001/uploads/avatars/" +
                user.avatar;
        }

        res.json(user);
    } catch (err) {
        console.error(err);
        res.json({
            error: "Ошибка сервера"
        });
    }
});


// =======================
// СОХРАНИТЬ ПРОФИЛЬ
// =======================
router.put("/me", auth, async (req, res) => {
    try {
        const { login, status, bio } = req.body;

        await db.query(
            `
                UPDATE users
                SET
                    login = ?,
                    status = ?,
                    bio = ?
                WHERE id = ?
            `,
            [
                login,
                status,
                bio,
                req.user.id
            ]
        );

        res.json({
            success: true
        });
    } catch (err) {
        console.error(err);
        res.json({
            error: "Ошибка сервера"
        });
    }
});


// =======================
// ЗАГРУЗКА АВАТАРА
// =======================
router.post(
    "/avatar",
    auth,
    uploadAvatar.single("avatar"),
    async (req, res) => {
        try {
            if (!req.file) {
                return res.json({
                    error: "Файл не выбран"
                });
            }

            const filename = req.file.filename;

            await db.query(
                `
                    UPDATE users
                    SET avatar = ?
                    WHERE id = ?
                `,
                [
                    filename,
                    req.user.id
                ]
            );

            res.json({
                avatar:
                    "http://localhost:3001/uploads/avatars/" +
                    filename
            });
        } catch (err) {
            console.error(err);
            res.json({
                error: "Ошибка сервера"
            });
        }
    }
);


// =======================
// ДОБАВИТЬ В ГАЛЕРЕЮ
// =======================
router.post(
    "/gallery",
    auth,
    uploadGallery.single("image"),
    async (req, res) => {
        try {
            if (!req.file) {
                return res.json({
                    error: "Файл не выбран"
                });
            }

            const filename = req.file.filename;

            const [result] = await db.query(
                `
                    INSERT INTO gallery
                        (user_id, image)
                    VALUES (?, ?)
                `,
                [
                    req.user.id,
                    filename
                ]
            );

            res.json({
                id: result.insertId,
                image: filename
            });
        } catch (err) {
            console.error(err);
            res.json({
                error: "Ошибка сервера"
            });
        }
    }
);


// =======================
// ПОЛУЧИТЬ ГАЛЕРЕЮ
// =======================
router.get("/:id/gallery", async (req, res) => {
    try {
        const [rows] = await db.query(
            `
                SELECT *
                FROM gallery
                WHERE
                    user_id = ?
                  AND is_hidden = FALSE
                ORDER BY
                    is_pinned DESC,
                    created_at DESC
            `,
            [req.params.id]
        );

        res.json(rows);
    } catch (err) {
        console.error(err);
        res.json({
            error: "Ошибка сервера"
        });
    }
});


// =======================
// УДАЛИТЬ ФОТО
// =======================
router.delete(
    "/gallery/:photoId",
    auth,
    async (req, res) => {
        try {
            await db.query(
                `
                    DELETE FROM gallery
                    WHERE
                        id = ?
                      AND user_id = ?
                `,
                [
                    req.params.photoId,
                    req.user.id
                ]
            );

            res.json({
                success: true
            });
        } catch (err) {
            console.error(err);
            res.json({
                error: "Ошибка сервера"
            });
        }
    }
);


// =======================
// СКРЫТЬ ФОТО
// =======================
router.put(
    "/gallery/:photoId/hide",
    auth,
    async (req, res) => {
        try {
            await db.query(
                `
                    UPDATE gallery
                    SET is_hidden = !is_hidden
                    WHERE
                        id = ?
                      AND user_id = ?
                `,
                [
                    req.params.photoId,
                    req.user.id
                ]
            );

            res.json({
                success: true
            });
        } catch (err) {
            console.error(err);
            res.json({
                error: "Ошибка сервера"
            });
        }
    }
);


// =======================
// ЗАКРЕПИТЬ ФОТО
// =======================
router.put(
    "/gallery/:photoId/pin",
    auth,
    async (req, res) => {
        try {
            await db.query(
                `
                    UPDATE gallery
                    SET is_pinned = !is_pinned
                    WHERE
                        id = ?
                      AND user_id = ?
                `,
                [
                    req.params.photoId,
                    req.user.id
                ]
            );

            res.json({
                success: true
            });
        } catch (err) {
            console.error(err);
            res.json({
                error: "Ошибка сервера"
            });
        }
    }
);


// =======================
// ТОЛЬКО ДЛЯ ПОДПИСЧИКОВ
// =======================
router.put(
    "/gallery/:photoId/followers",
    auth,
    async (req, res) => {
        try {
            await db.query(
                `
                    UPDATE gallery
                    SET followers_only = !followers_only
                    WHERE
                        id = ?
                      AND user_id = ?
                `,
                [
                    req.params.photoId,
                    req.user.id
                ]
            );

            res.json({
                success: true
            });
        } catch (err) {
            console.error(err);
            res.json({
                error: "Ошибка сервера"
            });
        }
    }
);


// =======================
// ПОДПИСАТЬСЯ
// =======================
router.post(
    "/follow/:id",
    auth,
    async (req, res) => {
        try {
            await db.query(
                `
                    INSERT IGNORE INTO follows
                (follower_id, following_id)
                VALUES (?, ?)
                `,
                [
                    req.user.id,
                    req.params.id
                ]
            );

            res.json({
                success: true
            });
        } catch (err) {
            console.error(err);
            res.json({
                error: "Ошибка сервера"
            });
        }
    }
);


// =======================
// ОТПИСАТЬСЯ
// =======================
router.delete(
    "/follow/:id",
    auth,
    async (req, res) => {
        try {
            await db.query(
                `
                    DELETE FROM follows
                    WHERE
                        follower_id = ?
                      AND following_id = ?
                `,
                [
                    req.user.id,
                    req.params.id
                ]
            );

            res.json({
                success: true
            });
        } catch (err) {
            console.error(err);
            res.json({
                error: "Ошибка сервера"
            });
        }
    }
);


// =======================
// ПРОВЕРКА ПОДПИСКИ
// =======================
router.get(
    "/follow/check/:id",
    auth,
    async (req, res) => {
        try {
            const [rows] = await db.query(
                `
                    SELECT *
                    FROM follows
                    WHERE
                        follower_id = ?
                      AND following_id = ?
                `,
                [
                    req.user.id,
                    req.params.id
                ]
            );

            res.json({
                following: rows.length > 0
            });
        } catch (err) {
            console.error(err);
            res.json({
                error: "Ошибка сервера"
            });
        }
    }
);

export default router;