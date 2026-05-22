<script setup lang="ts">
import type { Todo } from '~/types/todo';

const { todo, isDragging, isDeleting } = defineProps<{
    todo: Todo;
    isDragging: boolean;
    isDeleting?: boolean;
}>();

const emit = defineEmits<{
    (event: "edit", todo: Todo): void;
    (event: "delete", todo: Todo): void;
    (event: "drag-start", todo: Todo): void;
    (event: "drag-end"): void;
}>();

const dueDateFormatter = new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
});


const formatDueTime = (value: string) => {
    if (!value) return "";

    const normalized = value.includes("T") ? value : value.replace(" ", "T");
    const date = new Date(normalized);

    if (Number.isNaN(date.getTime())) return value;
    return dueDateFormatter.format(date);
};

</script>

<template>
    <UCard :key="todo.id" :class="[
        'cursor-grab active:cursor-grabbing',
        isDragging ? 'opacity-60' : '',
    ]" draggable="true" @dragstart="$emit('drag-start', todo)" @dragend="$emit('drag-end')">
        <template #header>
            <div class="flex items-start justify-between gap-3">
                <h3 class="text-sm font-semibold text-gray-900 dark:text-white">
                    {{ todo.title }}
                </h3>
                <UBadge color="primary" variant="subtle">{{ todo.status }}</UBadge>
            </div>
        </template>

        <p class="text-sm text-gray-600 dark:text-gray-300">
            {{ todo.description }}
        </p>

        <time :datetime="todo.due_time" class="mt-2 block text-xs text-gray-500 dark:text-gray-400">
            Due {{ formatDueTime(todo.due_time) }}
        </time>

        <div class="mt-4 flex flex-wrap items-center gap-2">
            <UButton color="neutral" variant="ghost" size="sm" icon="i-lucide-pencil" @click="$emit('edit', todo)">
                Edit
            </UButton>

            <UButton color="error" variant="ghost" size="sm" icon="i-lucide-trash-2" :loading="isDeleting"
                @click="$emit('delete', todo)">
                Delete
            </UButton>
        </div>
    </UCard>

</template>