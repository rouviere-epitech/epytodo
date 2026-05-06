import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

export interface AuthRequest extends Request {
    user?: any;
}

export const auth = (req: AuthRequest, res: Response, next: NextFunction) => {
    const header = req.header("Authorization");

    if (!header) {
        return res.status(401).json({ msg: "No token, authorization denied" });
    }

    const token = header.split(" ")[1];

    if (!token) {
        return res.status(401).json({ msg: "No token, authorization denied" });
    }

    try {
        const decoded = jwt.verify(token, process.env.SECRET as string);
        req.user = decoded;
        next();
    } catch (error) {
        return res.status(401).json({ msg: "Token is not valid" });
    }
};