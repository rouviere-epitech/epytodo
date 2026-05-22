<script setup lang="ts">
    const { login, loading } = useAuth();
    const error = ref("");
    const state = reactive({
        email: "",
        password: "",
    });

    const onSubmit = async () => {
        error.value = "";

        try {
            await login(state);
            await navigateTo("/todos");
        } catch (e) {
            error.value = getApiErrorMessage(e);
        }
    };
</script>

<template>
    <main class="min-h-screen bg-gray-50 px-4 py-8 dark:bg-gray-950">
        <div class="mx-auto grid w-full max-w-md place-items-center">
            <UCard class="w-full">
                <template #header>
                    <div class="space-y-1">
                        <p class="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
                            Todo manager
                        </p>
                        <h1 class="text-2xl font-semibold text-gray-900 dark:text-white">Log in</h1>
                    </div>
                </template>

                <form class="space-y-4" @submit.prevent="onSubmit">
                    <UAlert v-if="error" color="error" variant="soft" icon="i-lucide-circle-alert" :title="error" />

                    <UFormField label="Email" name="email" required>
                        <UInput v-model="state.email" type="email" autocomplete="email" placeholder="you@example.com"
                            icon="i-lucide-mail" class="w-full" required />
                    </UFormField>

                    <UFormField label="Password" name="password" required>
                        <UInput v-model="state.password" type="password" autocomplete="current-password"
                            placeholder="Your password" icon="i-lucide-lock" class="w-full" required />
                    </UFormField>

                    <UButton type="submit" block icon="i-lucide-log-in" :loading="loading">
                        Log in
                    </UButton>
                </form>

                <template #footer>
                    <p class="text-sm text-gray-600 dark:text-gray-300">
                        No account yet?
                        <ULink to="/register" class="font-medium">Create one</ULink>
                    </p>
                </template>
            </UCard>
        </div>
    </main>
</template>
