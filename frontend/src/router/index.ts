import { createRouter, createWebHistory } from "vue-router";

const router = createRouter({
    history: createWebHistory(import.meta.env.BASE_URL),
    routes: [
        {
            path: "/",
            name: "login",
            component: () => import("@/pages/LoginPage.vue"),
        },
        {
            path: "/dashboard",
            name: "dashboard",
            component: () => import("@/admin/Dashboard.vue"),
        },
        {
            path: "/roles",
            name: "roles",
            component: () => import("@/admin/Roles.vue"),
        },
        {
            path: "/roles/add",
            name: "add-role",
            component: () => import("@/admin/AddRole.vue"),
        },
        {
            path: "/audit-logs",
            name: "audit-logs",
            component: () => import("@/admin/AuditLogs.vue"),
        },
        {
            path: "/interns",
            name: "interns",
            component: () => import("@/admin/interns/Interns.vue"),
        },
        {
            path: "/interns/add",
            name: "add-intern",
            component: () => import("@/admin/interns/AddIntern.vue"),
        },
        {
            path: "/interns/edit/:id",
            name: "edit-intern",
            component: () => import("@/admin/interns/EditIntern.vue"),
        },
        {
            path: "/hr",
            name: "hr-page",
            component: () => import("@/admin/HrPage.vue"),
        },
        {
            path: "/mentors",
            name: "mentors-page",
            component: () => import("@/admin/Mentors.vue"),
        },
        {
            path: "/attendance",
            name: "attendance-page",
            component: () => import("@/admin/Attendance.vue"),
        },
        {
            path: "/documentation",
            name: "documentation-page",
            component: () => import("@/pages/Documentation.vue"),
        },
        {
            path: "/profile",
            name: "profile-page",
            component: () => import("@/pages/Profile.vue"),
        },
        {
            path: "/submissions",
            name: "submissions-page",
            component: () => import("@/pages/Submissions.vue"),
        },
        {
            path: "/feedbacks",
            name: "feedbacks-page",
            component: () => import("@/pages/Feedbacks.vue"),
        },
        {
            path: "/tasks",
            name: "tasks-page",
            component: () => import("@/pages/Tasks.vue"),
        },
        {
            // Catch-all: redirect unknown routes back to login
            path: "/:pathMatch(.*)*",
            redirect: "/",
        },
    ],
});

export default router;
