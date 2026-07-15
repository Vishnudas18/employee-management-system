import axios from "axios";
import type {
    AxiosInstance,
    AxiosResponse,
    InternalAxiosRequestConfig
} from "axios";

const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5001";

const api: AxiosInstance = axios.create({
    baseURL: BASE_URL,
    headers: {
        "Content-Type": "application/json"
    },
    timeout: 10000
});

api.interceptors.request.use(
    (config: InternalAxiosRequestConfig): InternalAxiosRequestConfig => {
        const token = sessionStorage.getItem("token");
        if (token && config.headers) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

api.interceptors.response.use(
    (response: AxiosResponse): AxiosResponse => response,
    (error) => {
        if (error.response?.status === 401 && !error.config?.url?.includes("/auth/login")) {
            sessionStorage.removeItem("token");
            sessionStorage.removeItem("user");
            window.location.href = "/login";
        }
        return Promise.reject(error);
    }
);

export default api;


export const internApi = {
    getAll: () => api.get("/interns"),
    getById: (id: number) => api.get(`/interns/${id}`),
    create: (data: unknown) => api.post("/interns", data),
    update: (id: number, data: unknown) => api.put(`/interns/${id}`, data),
    remove: (id: number) => api.delete(`/interns/${id}`)
};

export const departmentApi = {
    getAll: () => api.get("/departments"),
    getById: (id: number) => api.get(`/departments/${id}`),
    create: (data: unknown) => api.post("/departments", data),
    update: (id: number, data: unknown) => api.put(`/departments/${id}`, data),
    remove: (id: number) => api.delete(`/departments/${id}`)
};

export const hrApi = {
    getAll: () => api.get("/hr"),
    getById: (id: number) => api.get(`/hr/${id}`),
    create: (data: unknown) => api.post("/hr", data),
    update: (id: number, data: unknown) => api.put(`/hr/${id}`, data),
    remove: (id: number) => api.delete(`/hr/${id}`)
};

export const mentorApi = {
    getAll: () => api.get("/mentors"),
    getById: (id: number) => api.get(`/mentors/${id}`),
    create: (data: unknown) => api.post("/mentors", data),
    update: (id: number, data: unknown) => api.put(`/mentors/${id}`, data),
    remove: (id: number) => api.delete(`/mentors/${id}`)
};

export const attendanceApi = {
    getAll: () => api.get("/attendance"),
    getMyAttendance: () => api.get("/attendance/my-attendance"),
    heartbeat: () => api.post("/attendance/heartbeat"),
    clockIn: () => api.post("/attendance/clock-in"),
    clockOut: () => api.post("/attendance/clock-out")
};

export const authApi = {
    login: (credentials: { email: string; password: string }) =>
        api.post("/auth/login", credentials)
};

export const dashboardApi = {
    getStats: () => api.get("/dashboard/stats")
};

export const notificationApi = {
    getAll: () => api.get("/notifications"),
    markAllRead: () => api.put("/notifications/mark-all-read"),
    remove: (id: number) => api.delete(`/notifications/${id}`)
};

export const roleApi = {
    getPermissions: () => api.get("/roles/permissions"),
    createPermission: (data: any) => api.post("/roles/permissions", data),
    removePermission: (id: number) => api.delete(`/roles/permissions/${id}`)
};

export const auditApi = {
    getLogs: () => api.get("/audit/logs")
};

