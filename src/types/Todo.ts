import { RowDataPacket } from "mysql2";

export default interface Todo extends RowDataPacket {
    id: number;
    title: string;
    description: string;
    created_at: Date;
    due_time: Date;
    status: string;
    user_id: number;
}
