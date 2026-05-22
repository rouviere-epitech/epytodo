export default defineNuxtRouteMiddleware((to) => {
    const token = useCookie<string | null>("auth_token");
    const authRoutes = ["/login", "/register"];

    if (to.path === "/") {
        return navigateTo(token.value ? "/todos" : "/login");
    }

    if (!token.value && !authRoutes.includes(to.path)) {
        return navigateTo("/login");
    }

    if (token.value && authRoutes.includes(to.path)) {
        return navigateTo("/todos");
    }
});
