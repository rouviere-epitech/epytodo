import type { AuthResponse, LoginPayload, RegisterPayload, User } from "~/types/api";

export const useAuth = () => {
    const { apiFetch, token } = useApi();
    const user = useState<User | null>("auth:user", () => null);
    const loading = useState("auth:loading", () => false);

    const fetchUser = async () => {
        if (!token.value) {
            user.value = null;
            return null;
        }

        user.value = await apiFetch<User>("/user");
        return user.value;
    };

    const setSession = async (response: AuthResponse) => {
        token.value = response.token;
        await fetchUser();
    };

    const login = async (payload: LoginPayload) => {
        loading.value = true;

        try {
            await setSession(await apiFetch<AuthResponse>("/login", {
                method: "POST",
                body: payload,
            }));
        } finally {
            loading.value = false;
        }
    };

    const register = async (payload: RegisterPayload) => {
        loading.value = true;

        try {
            await setSession(await apiFetch<AuthResponse>("/register", {
                method: "POST",
                body: payload,
            }));
        } finally {
            loading.value = false;
        }
    };

    const logout = async () => {
        token.value = null;
        user.value = null;
        await navigateTo("/login");
    };

    return {
        user,
        token,
        loading,
        fetchUser,
        login,
        register,
        logout,
    };
};
