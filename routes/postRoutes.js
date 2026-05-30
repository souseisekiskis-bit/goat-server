import express from "express";
import multer from "multer";
import fs from "fs";
import path from "path";
import { db } from "../config/db.js";
import auth from "../middleware/auth.js";

const router = express.Router();


// ======================
// UPLOAD
// ======================

const storage = multer.diskStorage({
    destination: "uploads/posts/",
    filename: (req, file, cb) => {
        cb(
            null,
            Date.now() +
            "-" +
            file.originalname
        );
    }
});

const upload = multer({
    storage
});


// ======================
// ВСЕ ПОСТЫ
// ======================

router.get("/", async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT
                posts.*,
                users.login,
                users.avatar
            FROM posts
                     JOIN users
                          ON users.id = posts.user_id
            ORDER BY posts.created_at DESC
        `);

        for (let post of rows) {
            const [comments] =
                await db.query(`
                    SELECT
                        comments.*,
                        users.login
                    FROM comments
                             JOIN users
                                  ON users.id = comments.user_id
                    WHERE comments.post_id=?
                    ORDER BY comments.created_at ASC
                `, [post.id]);

            post.comments = comments;
        }

        res.json(rows);

    } catch (err) {
        console.error(err);

        res.status(500).json({
            error: "Ошибка загрузки"
        });
    }
});


// ======================
// ПОСТЫ ПОЛЬЗОВАТЕЛЯ
// ======================

router.get("/user/:id", async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT
                posts.*,
                users.login,
                users.avatar
            FROM posts
                     JOIN users
                          ON users.id = posts.user_id
            WHERE posts.user_id=?
            ORDER BY posts.created_at DESC
        `, [req.params.id]);

        res.json(rows);

    } catch (err) {
        console.error(err);

        res.status(500).json({
            error: "Ошибка загрузки"
        });
    }
});


// ======================
// СОЗДАТЬ ПОСТ
// ======================

router.post(
    "/",
    auth,
    upload.single("image"),
    async (req, res) => {
        try {
            const { text } = req.body;

            const image =
                req.file
                    ? req.file.filename
                    : null;

            const [result] =
                await db.query(`
                    INSERT INTO posts
                    (
                        user_id,
                        text,
                        image
                    )
                    VALUES (?, ?, ?)
                `, [
                    req.user.id,
                    text,
                    image
                ]);

            // если есть фото -> копируем в gallery
            if (image) {
                const oldPath =
                    path.join(
                        "uploads/posts",
                        image
                    );

                const newPath =
                    path.join(
                        "uploads/gallery",
                        image
                    );

                // если папки gallery нет → создать
                if (
                    !fs.existsSync(
                        "uploads/gallery"
                    )
                ) {
                    fs.mkdirSync(
                        "uploads/gallery",
                        {
                            recursive: true
                        }
                    );
                }

                fs.copyFileSync(
                    oldPath,
                    newPath
                );

                await db.query(`
                    INSERT INTO gallery
                    (
                        user_id,
                        image
                    )
                    VALUES (?, ?)
                `, [
                    req.user.id,
                    image
                ]);
            }

            res.json({
                success: true
            });

        } catch (err) {
            console.error(err);

            res.status(500).json({
                error: "Ошибка создания поста"
            });
        }
    }
);


// ======================
// РЕДАКТИРОВАТЬ
// ======================

router.put("/:id", auth, async (req, res) => {
    try {
        const { text } = req.body;

        await db.query(`
            UPDATE posts
            SET text=?
            WHERE id=?
              AND user_id=?
        `, [
            text,
            req.params.id,
            req.user.id
        ]);

        res.json({
            success: true
        });

    } catch (err) {
        console.error(err);
    }
});


// ======================
// УДАЛИТЬ
// ======================

router.delete("/:id", auth, async (req, res) => {
    try {
        await db.query(`
            DELETE FROM posts
            WHERE id=?
              AND user_id=?
        `, [
            req.params.id,
            req.user.id
        ]);

        res.json({
            success: true
        });

    } catch (err) {
        console.error(err);
    }
});


// ======================
// ЛАЙК
// ======================

router.post("/:id/like", auth, async (req, res) => {
    try {
        const postId = req.params.id;
        const userId = req.user.id;

        const [existing] =
            await db.query(`
                SELECT *
                FROM likes
                WHERE post_id=?
                  AND user_id=?
            `, [
                postId,
                userId
            ]);

        if (
            existing.length > 0
        ) {
            await db.query(`
                DELETE FROM likes
                WHERE post_id=?
                  AND user_id=?
            `, [
                postId,
                userId
            ]);

            await db.query(`
                UPDATE posts
                SET likes=likes-1
                WHERE id=?
            `, [postId]);

        } else {
            await db.query(`
                INSERT INTO likes
                (
                    post_id,
                    user_id
                )
                VALUES (?, ?)
            `, [
                postId,
                userId
            ]);

            await db.query(`
                UPDATE posts
                SET likes=likes+1
                WHERE id=?
            `, [postId]);
        }

        const [rows] =
            await db.query(`
                SELECT likes
                FROM posts
                WHERE id=?
            `, [postId]);

        res.json({
            likes:
            rows[0].likes
        });

    } catch (err) {
        console.error(err);
    }
});


// ======================
// КОММЕНТАРИИ
// ======================

router.post("/:id/comment", auth, async (req, res) => {
    try {
        await db.query(`
            INSERT INTO comments
            (
                post_id,
                user_id,
                text
            )
            VALUES (?, ?, ?)
        `, [
            req.params.id,
            req.user.id,
            req.body.text
        ]);

        const [comments] =
            await db.query(`
                SELECT
                    comments.*,
                    users.login
                FROM comments
                         JOIN users
                              ON users.id = comments.user_id
                WHERE comments.post_id=?
            `, [req.params.id]);

        res.json(
            comments
        );

    } catch (err) {
        console.error(err);
    }
});

export default router;