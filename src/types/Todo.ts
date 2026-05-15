import { RowDataPacket } from "mysql2";

export default interface Todo extends RowDataPacket {
    id: number;
    title: string;
    description: string;
    created_at: string;
    due_time: string;
    status: string;
    user_id: number;
}
