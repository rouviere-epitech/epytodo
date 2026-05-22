import express from "express";
import dotenv from "dotenv";
import authRoutes from "./routes/auth/auth";
import userRoutes from "./routes/user/user";
import todosRoutes from "./routes/todos/todos";
import { notFound } from "./middleware/notFound";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use((req, res, next) => {
    const origin = req.header("Origin");

    if (origin) {
        res.header("Access-Control-Allow-Origin", origin);
        res.header("Vary", "Origin");
    }

    res.header("Access-Control-Allow-Headers", "Content-Type, Authorization");
    res.header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");

    if (req.method === "OPTIONS") {
        return res.sendStatus(204);
    }

    next();
});
app.use(express.json());
app.use("/", authRoutes);
app.use("/user", userRoutes);
app.use("/users", userRoutes);
app.use("/todos", todosRoutes);

app.get("/", (req, res) => {
    res.send("API is running");
});

app.use(notFound);

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});