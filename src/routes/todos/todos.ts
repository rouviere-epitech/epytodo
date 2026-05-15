import { Router } from "express";
import { db } from "../../config/db";
import { auth, AuthRequest } from "../../middleware/auth";
import Todo from "../../types/Todo";
import { ResultSetHeader } from "mysql2";

const router = Router();

const TODO_SELECT = `
    SELECT id, title, description,
        DATE_FORMAT(created_at, '%Y-%m-%d %H:%i:%s') as created_at,
        DATE_FORMAT(due_time, '%Y-%m-%d %H:%i:%s') as due_time,
        user_id, status
    FROM todo
`;

router.post("/", auth, async (req: AuthRequest, res) => {
    const { title, description, due_time, user_id, status } = req.body;

    if (!title || !description || !due_time) {
        return res.status(400).json({ msg: "Bad parameter" });
    }

    try {
        const todoUserId = user_id ?? req.user!.id;

        const [{ insertId: todoId }] = await db.query<ResultSetHeader>(
            `INSERT INTO todo (title, description, due_time, status, user_id)
             VALUES (?, ?, ?, ?, ?)`,
            [title, description, due_time, status || "todo", todoUserId],
        );

        const [todos] = await db.query<Todo[]>(`${TODO_SELECT} WHERE id = ?`, [
            todoId,
        ]);

        res.status(201).json(todos[0]);
    } catch (error) {
        console.error(error);
        res.status(500).json({ msg: "Internal server error" });
    }
});

router.get("/:id", auth, async (req: AuthRequest, res) => {
    const todoId = req.params.id;
    try {
        const [todos] = await db.query<Todo[]>(`${TODO_SELECT} WHERE id = ?`, [
            todoId,
        ]);
        if (todos.length === 0)
            return res.status(404).json({ msg: "Not found" });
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
        const [existingTodos] = await db.query<Todo[]>(
            `${TODO_SELECT} WHERE id = ?`,
            [todoId],
        );

        if (existingTodos.length === 0)
            return res.status(404).json({ msg: "Not found" });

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
                todoId,
            ],
        );

        const [updatedTodos] = await db.query<Todo[]>(`${TODO_SELECT} WHERE id = ?`, [
            todoId,
        ]);

        res.json(updatedTodos[0]);
    } catch (error) {
        console.error(error);
        res.status(500).json({ msg: "Internal server error" });
    }
});

router.delete("/:id", auth, async (req: AuthRequest, res) => {
    const todoId = req.params.id;

    try {
        const [todos] = await db.query<Todo[]>(`${TODO_SELECT} WHERE id = ?`, [
            todoId,
        ]);

        if (todos.length === 0)
            return res.status(404).json({ msg: "Not found" });

        await db.query("DELETE FROM todo WHERE id = ?", [todoId]);

        res.json({ msg: `Successfully deleted record number: ${todoId}` });
    } catch (error) {
        console.error(error);
        res.status(500).json({ msg: "Internal server error" });
    }
});

router.get("/", auth, async (req: AuthRequest, res) => {
    try {
        const [todos] = await db.query<Todo[]>(TODO_SELECT);

        res.json(todos);
    } catch (error) {
        console.error(error);
        res.status(500).json({ msg: "Internal server error" });
    }
});

export default router;
