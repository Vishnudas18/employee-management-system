import { authApi, attendanceApi } from "./api";

export interface AuthUser {
    id: number;
    name: string;
    email: string;
    role: "Admin" | "HR" | "Employee" | "Mentor" | "Intern";
}

export interface LoginResponse {
    message: string;
    token: string;
    user: AuthUser;
}

export interface LoginCredentials {
    email: string;
    password: string;
}

const TOKEN_KEY = "token";
const USER_KEY  = "user";

const authService = {

    async login(credentials: LoginCredentials): Promise<LoginResponse> {
        const response = await authApi.login(credentials);
        const data: LoginResponse = response.data;

        sessionStorage.setItem(TOKEN_KEY, data.token);
        sessionStorage.setItem(USER_KEY, JSON.stringify(data.user));

        return data;
    },

    async logout(): Promise<void> {
        const user = this.getUser();
        if (user && user.role === "Intern") {
            try {
                await attendanceApi.clockOut();
            } catch (error) {
                console.error("Auto clock out failed:", error);
            }
        }
        sessionStorage.removeItem(TOKEN_KEY);
        sessionStorage.removeItem(USER_KEY);
    },

    getToken(): string | null {
        return sessionStorage.getItem(TOKEN_KEY);
    },

    getUser(): AuthUser | null {
        const raw = sessionStorage.getItem(USER_KEY);
        if (!raw) return null;
        try {
            return JSON.parse(raw) as AuthUser;
        } catch {
            return null;
        }
    },

    isAuthenticated(): boolean {
        return !!this.getToken();
    },

    isAdmin(): boolean {
        return this.getUser()?.role === "Admin";
    }

};

export default authService;
