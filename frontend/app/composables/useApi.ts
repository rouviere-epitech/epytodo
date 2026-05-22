import type { FetchError } from "ofetch";

export const getApiErrorMessage = (error: unknown) => {
    const fetchError = error as FetchError<{ msg?: string; message?: string }>;

    return (
        fetchError.data?.msg ||
        fetchError.data?.message ||
        fetchError.message ||
        "Something went wrong"
    );
};

export const useApi = () => {
    const config = useRuntimeConfig();
    const token = useCookie<string | null>("auth_token", {
        maxAge: 60 * 60,
        sameSite: "lax",
    });

    const apiFetch = <T>(
        path: string,
        options: Parameters<typeof $fetch<T>>[1] = {},
    ) => {
        const headers = new Headers(
            options?.headers as HeadersInit | undefined,
        );

        if (token.value) {
            headers.set("Authorization", `Bearer ${token.value}`);
        }

        return $fetch<T>(path, {
            baseURL: config.public.apiBase,
            ...options,
            headers,
        });
    };

    return {
        apiFetch,
        token,
    };
};
