<script setup lang="ts">
const { register, loading } = useAuth();
const error = ref("");
const state = reactive({
    firstname: "",
    name: "",
    email: "",
    password: "",
});

const onSubmit = async () => {
    error.value = "";

    try {
        await register(state);
        await navigateTo("/todos");
    } catch (err) {
        error.value = getApiErrorMessage(err);
    }
};
</script>

<template>
    <main class="min-h-screen bg-gray-50 px-4 py-8 dark:bg-gray-950">
        <div class="mx-auto grid w-full max-w-lg place-items-center">
            <UCard class="w-full">
                <template #header>
                    <div class="space-y-1">
                        <p class="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
                            Todo manager
                        </p>
                        <h1 class="text-2xl font-semibold text-gray-900 dark:text-white">Create account</h1>
                    </div>
                </template>

                <form class="space-y-4" @submit.prevent="onSubmit">
                    <UAlert
                        v-if="error"
                        color="error"
                        variant="soft"
                        icon="i-lucide-circle-alert"
                        :title="error"
                    />

                    <div class="grid gap-3 sm:grid-cols-2">
                        <UFormField label="First name" name="firstname" required>
                            <UInput v-model="state.firstname" autocomplete="given-name" class="w-full" required />
                        </UFormField>

                        <UFormField label="Name" name="name" required>
                            <UInput v-model="state.name" autocomplete="family-name" class="w-full" required />
                        </UFormField>
                    </div>

                    <UFormField label="Email" name="email" required>
                        <UInput
                            v-model="state.email"
                            type="email"
                            autocomplete="email"
                            placeholder="you@example.com"
                            icon="i-lucide-mail"
                            class="w-full"
                            required
                        />
                    </UFormField>

                    <UFormField label="Password" name="password" required>
                        <UInput
                            v-model="state.password"
                            type="password"
                            autocomplete="new-password"
                            placeholder="Choose a password"
                            icon="i-lucide-lock"
                            class="w-full"
                            required
                        />
                    </UFormField>

                    <UButton
                        type="submit"
                        block
                        icon="i-lucide-user-plus"
                        :loading="loading"
                    >
                        Register
                    </UButton>
                </form>

                <template #footer>
                    <p class="text-sm text-gray-600 dark:text-gray-300">
                        Already registered?
                        <ULink to="/login" class="font-medium">Log in</ULink>
                    </p>
                </template>
            </UCard>
        </div>
    </main>
</template>
