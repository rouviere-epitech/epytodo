export interface AuthResponse {
    token: string;
}

export interface LoginPayload {
    email: string;
    password: string;
}

export interface RegisterPayload extends LoginPayload {
    firstname: string;
    name: string;
}
