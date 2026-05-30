import express from "express";
import multer from "multer";

const router = express.Router();

const storage = multer.diskStorage({
    destination: "uploads/goats",
    filename: (req, file, cb) => {
        cb(null, Date.now() + "-" + file.originalname);
    }
});

const upload = multer({ storage });

router.post("/goat-photo", upload.single("photo"), (req, res) => {
    res.json({ url: "/goats/" + req.file.filename });
});

export default router;
