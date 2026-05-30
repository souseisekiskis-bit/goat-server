import jwt from "jsonwebtoken";

export default function auth(req, res, next) {
    const header = req.headers.authorization;

    if (!header) {
        return res.json({ error: "Нет токена" });
    }

    const token = header.split(" ")[1];

    if (!token) {
        return res.json({ error: "Нет токена" });
    }

    try {
        const decoded = jwt.verify(token, "SUPER_SECRET_KEY");
        req.user = decoded;
        next();
    } catch (err) {
        return res.json({ error: "Неверный токен" });
    }
}
