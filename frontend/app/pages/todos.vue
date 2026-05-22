<script setup lang="ts">
import TodoEditorModal from "~/components/TodoEditorModal.vue";
import type { Todo, TodoPayload, TodoStatus } from "~/types/todo";

type TodoModalSubmitPayload = {
    action: "submit";
    values: TodoPayload;
};

const { user, fetchUser, logout } = useAuth();
const { todos, loading, saving, fetchTodos, createTodo, updateTodo, deleteTodo } = useTodos();
const overlay = useOverlay();
const todoEditorModal = overlay.create(TodoEditorModal);

const error = ref("");
const deletingId = ref<number | null>(null);
const draggingTodoId = ref<number | null>(null);
const dragOverStatus = ref<string | null>(null);
const updatingStatusId = ref<number | null>(null);

const groupedTodos = computed<(TodoStatus & { todos: Todo[] })[]>(() =>
    TODO_STATUSES.map((status: TodoStatus) => ({
        ...status,
        todos: todos.value.filter((todo) => todo.status === status?.value),
    })),
);


const isSubmitPayload = (value: unknown): value is TodoModalSubmitPayload => (
    typeof value === "object"
    && value !== null
    && "action" in value
    && (value as { action: string }).action === "submit"
);


const createFromModal = async (payload: TodoPayload) => {
    error.value = "";

    try {
        await createTodo(payload);
    } catch (err) {
        error.value = getApiErrorMessage(err);
    }
};

const updateFromModal = async (todo: Todo, payload: TodoPayload) => {
    error.value = "";

    try {
        await updateTodo({
            ...todo,
            ...payload,
        });
    } catch (err) {
        error.value = getApiErrorMessage(err);
    }
};

const openCreateModal = async () => {
    const result = await todoEditorModal.open({
        mode: "create",
        initialValues: {
            status: "todo",
        },
    }).result;

    if (!isSubmitPayload(result)) return;
    await createFromModal(result.values);
};

const editTodo = async (todo: Todo) => {
    const result = await todoEditorModal.open({
        mode: "edit",
        initialValues: {
            title: todo.title,
            description: todo.description,
            due_time: toInputDateTime(todo.due_time),
            status: todo.status,
        },
    }).result;

    if (!isSubmitPayload(result)) return;
    await updateFromModal(todo, result.values);
};

const changeStatus = async ({ todo, status }: { todo: Todo; status: string }) => {
    if (todo.status === status) return;

    error.value = "";
    updatingStatusId.value = todo.id;

    try {
        await updateTodo({
            ...todo,
            due_time: toInputDateTime(todo.due_time),
            status,
        });
    } catch (err) {
        error.value = getApiErrorMessage(err);
    }
    updatingStatusId.value = null;
};

const onDragStart = (todo: Todo) => {
    draggingTodoId.value = todo.id;
};

const onDragEnd = () => {
    draggingTodoId.value = null;
    dragOverStatus.value = null;
};

const onDragOverColumn = (status: string) => {
    dragOverStatus.value = status;
};

const onDropToColumn = async (status: string) => {
    const draggedId = draggingTodoId.value;
    onDragEnd();

    if (!draggedId) return;

    const todo = todos.value.find((item) => item.id === draggedId);

    if (!todo || todo.status === status) return;
    await changeStatus({ todo, status });
};

const removeTodo = async (todo: Todo) => {
    error.value = "";
    deletingId.value = todo.id;

    try {
        await deleteTodo(todo.id);
    } catch (err) {
        error.value = getApiErrorMessage(err);
    } finally {
        deletingId.value = null;
    }
};

onMounted(async () => {
    try {
        await Promise.all([fetchUser(), fetchTodos()]);
    } catch (err) {
        error.value = getApiErrorMessage(err);
    }
});
</script>

<template>
    <main class="min-h-screen bg-gray-50 px-4 py-6 dark:bg-gray-950 sm:px-6 lg:px-8">
        <div class="mx-auto flex w-full max-w-7xl flex-col gap-6">
            <header class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div class="space-y-1">
                    <p class="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
                        Todo manager
                    </p>
                    <h1 class="text-2xl font-semibold text-gray-900 dark:text-white">Tasks</h1>
                </div>

                <div class="flex items-center gap-3">
                    <span v-if="user" class="hidden text-sm font-medium text-gray-600 dark:text-gray-300 sm:inline">
                        {{ user.firstname }} {{ user.name }}
                    </span>

                    <UButton color="neutral" variant="subtle" icon="i-lucide-log-out" @click="logout">
                        Log out
                    </UButton>
                </div>
            </header>

            <UAlert v-if="error" color="error" variant="soft" icon="i-lucide-circle-alert" :title="error" />

            <section class="grid gap-4 md:grid-cols-2 xl:grid-cols-3" :aria-busy="loading">
                <template v-if="loading">
                    <div v-for="column in TODO_STATUSES" :key="column.value"
                        class="rounded-lg border border-gray-200 bg-white/80 p-3 dark:border-gray-800 dark:bg-gray-900/60">
                        <div class="mb-3 flex items-center justify-between">
                            <USkeleton class="h-5 w-20" />
                            <USkeleton class="h-5 w-8" />
                        </div>

                        <div class="space-y-3">
                            <USkeleton class="h-28 w-full" />
                            <USkeleton class="h-28 w-full" />
                        </div>
                    </div>
                </template>

                <template v-else>
                    <section v-for="column in groupedTodos" :key="column.value" :class="[
                        'rounded-lg border border-gray-200 bg-white/80 p-3 transition dark:border-gray-800 dark:bg-gray-900/60',
                        dragOverStatus === column.value ? 'border-primary-500 ring-2 ring-primary-500/60' : '',
                    ]" @dragover.prevent="onDragOverColumn(column.value)" @dragleave="dragOverStatus = null"
                        @drop.prevent="onDropToColumn(column.value)">
                        <header class="flex items-center justify-between gap-3">
                            <div class="flex items-center gap-2">
                                <h2 class="text-sm font-semibold text-gray-800 dark:text-gray-100">
                                    {{ column.label }}
                                </h2>
                                <UBadge color="neutral" variant="subtle">
                                    {{ column.todos.length }}
                                </UBadge>
                            </div>
                            <span class="text-xs text-gray-500 dark:text-gray-400">Drop here</span>
                        </header>

                        <div class="mt-3 min-h-24 space-y-3">
                            <div v-if="column.todos.length === 0"
                                class="rounded-md border border-dashed border-gray-300 p-4 text-center text-sm text-gray-500 dark:border-gray-700 dark:text-gray-400">
                                No tasks yet.
                            </div>

                            <TodoCard v-for="todo in column.todos" :key="todo.id" :todo="todo"
                                :is-dragging="draggingTodoId === todo.id" :is-deleting="deletingId === todo.id"
                                @edit="editTodo" @delete="removeTodo" @drag-start="onDragStart" @drag-end="onDragEnd" />
                        </div>
                    </section>
                </template>
            </section>
        </div>

        <UButton class="fixed bottom-6 right-6 z-40 shadow-lg" size="xl" icon="i-lucide-plus" :loading="saving"
            @click="openCreateModal">
            New task
        </UButton>
    </main>
</template>
