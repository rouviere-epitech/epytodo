import express from "express";
import dotenv from "dotenv";
import { db } from "./config/db";
import authRoutes from "./routes/auth/auth";
import { auth } from "./middleware/auth";
import userRoutes from "./routes/user/user";
import todosRoutes from "./routes/todos/todos";
import { notFound } from "./middleware/notFound";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use("/auth", authRoutes);
app.use("/user", userRoutes);
app.use("/todos", todosRoutes);
app.use(notFound);


app.get("/", (req, res) => {
    res.send("API is running");
});

app.get("/test-db", async (req, res) => {
    try {
        const [rows] = await db.query("SELECT 1 as test");
        res.json(rows);
    } catch (error: unknown) {
        console.error(error);
        res.status(500).json({ msg: "Internal server error" });
    }
});

app.get("/protected", auth, (req, res) => {
    res.json({ msg: "You are authenticated" });
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});