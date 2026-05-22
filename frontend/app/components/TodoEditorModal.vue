<script setup lang="ts">
import type { TodoPayload } from '~/types/todo';


type TodoModalSubmitPayload = {
    action: "submit";
    values: TodoPayload;
};

const { open = false, mode = "create", initialValues = { status: "todo" } } = defineProps<{
    open?: boolean;
    mode?: "create" | "edit";
    initialValues?: Partial<TodoPayload>;
}>();

const emit = defineEmits<{
    (event: "update:open", value: boolean): void;
    (event: "close", value?: TodoModalSubmitPayload): void;
    (event: "after:leave"): void;
}>();

const isOpen = computed({
    get: () => open,
    set: (value) => emit("update:open", value),
});

const form = reactive<TodoPayload>({
    title: initialValues.title ?? "",
    description: initialValues.description ?? "",
    due_time: initialValues.due_time ?? "",
    status: initialValues.status ?? "todo",
});

const modalTitle = computed(() => (mode === "edit" ? "Edit task" : "New task"));
const modalDescription = computed(() =>
    mode === "edit"
        ? "Update this task and keep your board in sync."
        : "Create a task and drop it across columns as work moves.",
);
const submitLabel = computed(() => (mode === "edit" ? "Save task" : "Add task"));

const onSubmit = () => {
    emit("close", {
        action: "submit",
        values: {
            ...form,
        },
    });
};
</script>

<template>
    <UModal v-model:open="isOpen" :title="modalTitle" :description="modalDescription" :ui="{ content: 'sm:max-w-lg' }"
        @after:leave="emit('after:leave')">
        <template #body>
            <form id="todo-editor-form" class="space-y-4" @submit.prevent="onSubmit">
                <UFormField label="Title" name="title" required>
                    <UInput v-model="form.title" class="w-full" required />
                </UFormField>

                <UFormField label="Description" name="description" required>
                    <UTextarea v-model="form.description" class="w-full" :rows="4" required />
                </UFormField>

                <UFormField label="Due date" name="due_time" required>
                    <UInput v-model="form.due_time" type="datetime-local" class="w-full" required />
                </UFormField>

                <UFormField label="Status" name="status" required>
                    <USelect v-model="form.status" :items="TODO_STATUSES" class="w-full" />
                </UFormField>
            </form>
        </template>

        <template #footer="{ close }">
            <div class="flex w-full justify-end gap-2">
                <UButton color="neutral" variant="ghost" @click="close()">
                    Cancel
                </UButton>

                <UButton type="submit" form="todo-editor-form" icon="i-lucide-save">
                    {{ submitLabel }}
                </UButton>
            </div>
        </template>
    </UModal>
</template>
