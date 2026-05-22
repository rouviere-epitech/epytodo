import type { AcceptableValue, SelectItem } from "@nuxt/ui";

export interface TodoPayload {
    title: string;
    description: string;
    due_time: string;
    status: string;
    user_id?: number;
}

export interface Todo extends TodoPayload {
    id: number;
    created_at: string;
    user_id: number;
}

export type TodoStatus = Exclude<SelectItem, AcceptableValue> & {value: string};