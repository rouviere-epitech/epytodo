import { Router } from "express";
import { db } from "../../config/db";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../../types/User";
import { ResultSetHeader } from "mysql2";

const router = Router();

router.post("/register", async (req, res) => {
    const { email, name, firstname, password } = req.body;

    if (!email || !name || !firstname || !password)
        return res.status(400).json({ msg: "Bad parameter" });

    try {
        const [existing] = await db.query<User[]>(
            "SELECT * FROM user WHERE email = ?",
            [email],
        );

        if (existing.length > 0)
            return res.status(409).json({ msg: "Account already exists" });

        const hashedPassword = await bcrypt.hash(password, 10);

        const [{ insertId: userId }] = await db.query<ResultSetHeader>(
            "INSERT INTO user (email, password, name, firstname) VALUES (?, ?, ?, ?)",
            [email, hashedPassword, name, firstname],
        );

        const token = jwt.sign({ id: userId }, process.env.SECRET as string, {
            expiresIn: "1h",
        });

        res.json({ token });
    } catch (error) {
        console.error(error);
        res.status(500).json({ msg: "Internal server error" });
    }
});

router.post("/login", async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ msg: "Bad parameter" });
    }

    try {
        const [users] = await db.query<User[]>(
            "SELECT * FROM user WHERE email = ?",
            [email],
        );

        if (users.length === 0)
            return res.status(401).json({ msg: "Invalid Credentials" });

        const user = users[0];

        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch)
            return res.status(401).json({ msg: "Invalid Credentials" });

        const token = jwt.sign({ id: user.id }, process.env.SECRET as string, {
            expiresIn: "1h",
        });

        res.json({ token });
    } catch (error) {
        console.error(error);
        res.status(500).json({ msg: "Internal server error" });
    }
});

export default router;
