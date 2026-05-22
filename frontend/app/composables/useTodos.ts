import type { Todo, TodoPayload, TodoStatus } from "~/types/todo";

export const TODO_STATUSES: TodoStatus[] = [
    { label: "Todo", value: "todo" },
    { label: "In progress", value: "in progress" },
    { label: "Done", value: "done" },
];

export const toApiDateTime = (value: string) => {
    if (!value) return value;

    const normalized = value.replace("T", " ");
    return normalized.length === 16 ? `${normalized}:00` : normalized;
};

export const toInputDateTime = (value: string) => {
    if (!value) return "";

    return value.replace(" ", "T").slice(0, 16);
};

export const useTodos = () => {
    const { apiFetch } = useApi();
    const todos = useState<Todo[]>("todos:list", () => []);
    const loading = useState("todos:loading", () => false);
    const saving = useState("todos:saving", () => false);

    const fetchTodos = async () => {
        loading.value = true;

        try {
            todos.value = await apiFetch<Todo[]>("/user/todos");
        } finally {
            loading.value = false;
        }
    };

    const createTodo = async (payload: TodoPayload) => {
        saving.value = true;

        try {
            const todo = await apiFetch<Todo>("/todos", {
                method: "POST",
                body: {
                    ...payload,
                    due_time: toApiDateTime(payload.due_time),
                },
            });

            todos.value = [todo, ...todos.value];
            return todo;
        } finally {
            saving.value = false;
        }
    };

    const updateTodo = async (todo: Todo) => {
        saving.value = true;

        try {
            const updated = await apiFetch<Todo>(`/todos/${todo.id}`, {
                method: "PUT",
                body: {
                    title: todo.title,
                    description: todo.description,
                    due_time: toApiDateTime(todo.due_time),
                    status: todo.status,
                    user_id: todo.user_id,
                },
            });

            todos.value = todos.value.map((item) => (item.id === updated.id ? updated : item));
            return updated;
        } finally {
            saving.value = false;
        }
    };

    const deleteTodo = async (id: number) => {
        await apiFetch(`/todos/${id}`, {
            method: "DELETE",
        });

        todos.value = todos.value.filter((todo) => todo.id !== id);
    };

    return {
        todos,
        loading,
        saving,
        fetchTodos,
        createTodo,
        updateTodo,
        deleteTodo,
    };
};
