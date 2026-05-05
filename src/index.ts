import express from "express";
import { db } from "./config/db";

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

app.get("/", (req, res) => {
    res.send("API is running");
});

app.get("/test-db", async (req, res) => {
    try {
        const [rows] = await db.query("SELECT 1 as test");
        res.json(rows);
    } catch (error) {
        res.status(500).json({ msg: "DB error", error });
    }
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});