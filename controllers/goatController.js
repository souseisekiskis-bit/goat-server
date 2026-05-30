import { db } from "../config/db.js";

// Получить всех коз + координаты локаций
export async function getAllGoats(req, res) {
    try {
        const [rows] = await db.query(`
            SELECT
                g.id,
                g.name,
                g.habitat,
                g.features,
                g.preferences,
                g.description,
                g.photo,
                g.location_id,
                l.lat,
                l.lng
            FROM goats g
                     LEFT JOIN locations l ON g.location_id = l.id
            ORDER BY g.id DESC
        `);

        res.json(rows);
    } catch (e) {
        console.error("GOATS ERROR MESSAGE:", e.message);
        console.error("GOATS FULL ERROR:", e);
        res.status(500).json({ error: "Ошибка сервера" });
    }

}


// Получить одну козу + координаты
export async function getGoatById(req, res) {
    const { id } = req.params;

    try {
        const [rows] = await db.query(`
            SELECT 
                g.id,
                g.name,
                g.habitat,
                g.features,
                g.preferences,
                g.description,
                g.photo,
                g.location_id,
                l.name AS location_name,
                l.lat,
                l.lng
            FROM goats g
            LEFT JOIN locations l ON g.location_id = l.id
            WHERE g.id = ?
        `, [id]);

        res.json(rows[0]);
    } catch (e) {
        console.error("GOAT ERROR:", e);
        res.status(500).json({ error: "Ошибка сервера" });
    }
}

// Добавить козу
export async function addGoat(req, res) {
    const { name, habitat, features, preferences, description, photo, location_id } = req.body;

    try {
        await db.query(
            `INSERT INTO goats 
            (name, habitat, features, preferences, description, photo, location_id)
            VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [name, habitat, features, preferences, description, photo, location_id]
        );

        res.json({ success: true });
    } catch (e) {
        console.error("ADD GOAT ERROR:", e);
        res.status(500).json({ error: "Ошибка сервера" });
    }
}

// Обновить козу
export async function updateGoat(req, res) {
    const { id } = req.params;
    const { name, habitat, features, preferences, description, photo, location_id } = req.body;

    try {
        await db.query(
            `UPDATE goats SET 
                name=?, 
                habitat=?, 
                features=?, 
                preferences=?, 
                description=?, 
                photo=?, 
                location_id=?
            WHERE id=?`,
            [name, habitat, features, preferences, description, photo, location_id, id]
        );

        res.json({ success: true });
    } catch (e) {
        console.error("UPDATE GOAT ERROR:", e);
        res.status(500).json({ error: "Ошибка сервера" });
    }
}

// Удалить козу
export async function deleteGoat(req, res) {
    const { id } = req.params;

    try {
        await db.query("DELETE FROM goats WHERE id=?", [id]);
        res.json({ success: true });
    } catch (e) {
        console.error("DELETE GOAT ERROR:", e);
        res.status(500).json({ error: "Ошибка сервера" });
    }
}
