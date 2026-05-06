import { Router } from "express";
import { db } from "../../config/db";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const router = Router();

router.post("/register", async (req, res) => {
    const { email, name, firstname, password } = req.body;

    if (!email || !name || !firstname || !password) {
        return res.status(400).json({ msg: "Bad parameter" });
    }

    try {
        // check si user existe
        const [existing] = await db.query(
            "SELECT * FROM user WHERE email = ?",
            [email]
        );

        if ((existing as any[]).length > 0) {
            return res.status(409).json({ msg: "Account already exists" });
        }

        // hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // insert user
        const [result] = await db.query(
            "INSERT INTO user (email, password, name, firstname) VALUES (?, ?, ?, ?)",
            [email, hashedPassword, name, firstname]
        );

        const userId = (result as any).insertId;

        // create token
        const token = jwt.sign(
            { id: userId },
            process.env.SECRET as string,
            { expiresIn: "1h" }
        );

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
        const [rows] = await db.query(
            "SELECT * FROM user WHERE email = ?",
            [email]
        );

        const users = rows as any[];

        if (users.length === 0) {
            return res.status(401).json({ msg: "Invalid Credentials" });
        }

        const user = users[0];

        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            return res.status(401).json({ msg: "Invalid Credentials" });
        }

        const token = jwt.sign(
            { id: user.id },
            process.env.SECRET as string,
            { expiresIn: "1h" }
        );

        res.json({ token });
    } catch (error) {
        console.error(error);
        res.status(500).json({ msg: "Internal server error" });
    }
});

export default router;