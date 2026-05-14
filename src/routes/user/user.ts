import { Router } from "express";
import { db } from "../../config/db";
import { auth, AuthRequest } from "../../middleware/auth";
import bcrypt from "bcryptjs";

const router = Router();

router.get("/", auth, async (req: AuthRequest, res) => {
    try {
        const userId = req.user.id;

        const [rows] = await db.query(
            "SELECT id, email, password, created_at, firstname, name FROM user WHERE id = ?",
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
            "SELECT id, title, description, created_at, due_time, user_id, status FROM todo WHERE user_id = ?",
            [userId]
        );

        res.json(rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ msg: "Internal server error" });
    }
});

router.get("/:identifier", auth, async (req: AuthRequest, res) => {
    const rawIdentifier = req.params.identifier;
    const identifier = Array.isArray(rawIdentifier) ? rawIdentifier[0] : rawIdentifier;

    if (!identifier) {
        return res.status(400).json({ msg: "Bad parameter" });
    }

    try {
        const isId = /^\d+$/.test(identifier);
        const query = isId
            ? "SELECT id, email, password, created_at, firstname, name FROM user WHERE id = ?"
            : "SELECT id, email, password, created_at, firstname, name FROM user WHERE email = ?";

        const [rows] = await db.query(query, [identifier]);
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

router.put("/:id", auth, async (req: AuthRequest, res) => {
    const userId = req.params.id;
    const { email, password, firstname, name } = req.body;

    if (!email || !password || !firstname || !name) {
        return res.status(400).json({ msg: "Bad parameter" });
    }

    try {
        const [existingRows] = await db.query("SELECT id FROM user WHERE id = ?", [userId]);
        const existingUsers = existingRows as any[];

        if (existingUsers.length === 0) {
            return res.status(404).json({ msg: "Not found" });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        await db.query(
            "UPDATE user SET email = ?, password = ?, firstname = ?, name = ? WHERE id = ?",
            [email, hashedPassword, firstname, name, userId]
        );

        const [rows] = await db.query(
            "SELECT id, email, password, created_at, firstname, name FROM user WHERE id = ?",
            [userId]
        );

        const users = rows as any[];
        res.json(users[0]);
    } catch (error) {
        console.error(error);
        res.status(500).json({ msg: "Internal server error" });
    }
});

router.delete("/:id", auth, async (req: AuthRequest, res) => {
    const userId = req.params.id;

    try {
        const [existingRows] = await db.query("SELECT id FROM user WHERE id = ?", [userId]);
        const existingUsers = existingRows as any[];

        if (existingUsers.length === 0) {
            return res.status(404).json({ msg: "Not found" });
        }

        await db.query("DELETE FROM todo WHERE user_id = ?", [userId]);
        await db.query("DELETE FROM user WHERE id = ?", [userId]);

        res.json({ msg: `Successfully deleted record number: ${userId}` });
    } catch (error) {
        console.error(error);
        res.status(500).json({ msg: "Internal server error" });
    }
});

export default router;