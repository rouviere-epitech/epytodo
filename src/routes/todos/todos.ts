import { Router } from "express";
import { db } from "../../config/db";
import { auth, AuthRequest } from "../../middleware/auth";

const router = Router();

router.post("/", auth, async (req: AuthRequest, res) => {
    const { title, description, due_time, user_id, status } = req.body;

    if (!title || !description || !due_time) {
        return res.status(400).json({ msg: "Bad parameter" });
    }

    try {
        const todoUserId = user_id ?? req.user.id;

        const [result] = await db.query(
            `INSERT INTO todo (title, description, due_time, status, user_id)
             VALUES (?, ?, ?, ?, ?)`,
            [
                title,
                description,
                due_time,
                status || "todo",
                todoUserId
            ]
        );

        const todoId = (result as any).insertId;

        const [rows] = await db.query(
            "SELECT * FROM todo WHERE id = ?",
            [todoId]
        );

        const todos = rows as any[];

        res.status(201).json(todos[0]);
    } catch (error) {
        console.error(error);
        res.status(500).json({ msg: "Internal server error" });
    }
});

router.get("/:id", auth, async (req: AuthRequest, res) => {
    const todoId = req.params.id;

    try {
        const [rows] = await db.query(
            "SELECT * FROM todo WHERE id = ?",
            [todoId]
        );

        const todos = rows as any[];

        if (todos.length === 0) {
            return res.status(404).json({ msg: "Not found" });
        }

        res.json(todos[0]);
    } catch (error) {
        console.error(error);
        res.status(500).json({ msg: "Internal server error" });
    }
});

router.put("/:id", auth, async (req: AuthRequest, res) => {
    const todoId = req.params.id;

    const { title, description, due_time, user_id, status } = req.body;

    if (!title || !description || !due_time || !status) {
        return res.status(400).json({ msg: "Bad parameter" });
    }

    try {
        const [existingRows] = await db.query(
            "SELECT * FROM todo WHERE id = ?",
            [todoId]
        );

        const existingTodos = existingRows as any[];

        if (existingTodos.length === 0) {
            return res.status(404).json({ msg: "Not found" });
        }

        // update
        await db.query(
            `UPDATE todo
             SET title = ?, description = ?, due_time = ?, status = ?, user_id = ?
             WHERE id = ?`,
            [
                title,
                description,
                due_time,
                status,
                user_id ?? existingTodos[0].user_id,
                todoId
            ]
        );

        // récupérer version updated
        const [updatedRows] = await db.query(
            "SELECT * FROM todo WHERE id = ?",
            [todoId]
        );

        const updatedTodos = updatedRows as any[];

        res.json(updatedTodos[0]);
    } catch (error) {
        console.error(error);
        res.status(500).json({ msg: "Internal server error" });
    }
});


router.delete("/:id", auth, async (req: AuthRequest, res) => {
    const todoId = req.params.id;

    try {
        const [rows] = await db.query(
            "SELECT * FROM todo WHERE id = ?",
            [todoId]
        );

        const todos = rows as any[];

        if (todos.length === 0) {
            return res.status(404).json({ msg: "Not found" });
        }

        await db.query(
            "DELETE FROM todo WHERE id = ?",
            [todoId]
        );

        res.json({ msg: `Successfully deleted record number: ${todoId}` });
    } catch (error) {
        console.error(error);
        res.status(500).json({ msg: "Internal server error" });
    }
});

router.get("/", auth, async (req: AuthRequest, res) => {
    try {
        const [rows] = await db.query(
            "SELECT * FROM todo"
        );

        res.json(rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ msg: "Internal server error" });
    }
});

export default router;