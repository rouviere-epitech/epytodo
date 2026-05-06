import { Router } from "express";
import { db } from "../../config/db";
import { auth, AuthRequest } from "../../middleware/auth";

const router = Router();

router.get("/", auth, async (req: AuthRequest, res) => {
    try {
        const userId = req.user.id;

        const [rows] = await db.query(
            "SELECT id, email, firstname, name, created_at FROM user WHERE id = ?",
            [userId]
        );

        const users = rows as any[];

        if (users.length === 0) {
            return res.status(404).json({ msg: "Not found" });
        }

        res.json(users[0]);
    } catch (error) {
        console.error(error);
        res.status(500).json({ msg: "Internal server error" });
    }
});

router.get("/todos", auth, async (req: AuthRequest, res) => {
    try {
        const userId = req.user.id;

        const [rows] = await db.query(
            "SELECT id, title, description, created_at, due_time, status FROM todo WHERE user_id = ?",
            [userId]
        );

        res.json(rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ msg: "Internal server error" });
    }
});

export default router;