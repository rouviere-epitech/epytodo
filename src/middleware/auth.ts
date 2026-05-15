import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

interface UserPayload extends jwt.JwtPayload {
    id: number;
}

export interface AuthRequest extends Request {
    user?: UserPayload;
}

export const auth = (req: AuthRequest, res: Response, next: NextFunction) => {
    const header = req.header("Authorization");

    if (!header)
        return res.status(401).json({ msg: "No token, authorization denied" });

    const parts = header.trim().split(/\s+/);

    if (parts.length !== 2)
        return res.status(401).json({ msg: "No token, authorization denied" });

    const [format, token] = parts;

    if (format.toLowerCase() !== "bearer")
        return res.status(401).json({ msg: "No token, authorization denied" });

    if (!token)
        return res.status(401).json({ msg: "No token, authorization denied" });

    try {
        const decoded = jwt.verify(token, process.env.SECRET as string);

        if (typeof decoded !== "object" || !("id" in decoded))
            return res.status(401).json({ msg: "Token is not valid" });

        req.user = decoded as UserPayload;

        next();
    } catch (error) {
        return res.status(401).json({ msg: "Token is not valid" });
    }
};
