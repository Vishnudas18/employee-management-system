<script setup lang="ts">
import { computed } from "vue";
import { useRoute, useRouter } from "vue-router";
import authService from "@/services/authService";
import { toast } from "vue-sonner";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  SidebarSeparator,
} from "@/components/ui/sidebar";

import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar";

const route = useRoute();
const router = useRouter();

const currentUser = computed(() => authService.getUser());

const navMain = computed(() => {
  const role = currentUser.value?.role;

  if (role === "Admin") {
    return [
      {
        label: "Overview",
        items: [
          {
            title: "Dashboard",
            path: "/dashboard",
            icon: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/></svg>`,
          },
          {
            title: "Attendance",
            path: "/attendance",
            icon: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`,
          },
        ],
      },
      {
        label: "People",
        items: [
          {
            title: "HR Management",
            path: "/hr",
            icon: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`,
          },
          {
            title: "Mentors",
            path: "/mentors",
            icon: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z"/><path d="M6 12v5c0 2 2 3 6 3s6-1 6-3v-5"/></svg>`,
          },
          {
            title: "Interns",
            path: "/interns",
            icon: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`,
          },
        ],
      },
      {
        label: "Administration",
        items: [
          {
            title: "Roles & Security",
            path: "/roles",
            icon: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>`,
          },
          {
            title: "Audit Logs",
            path: "/audit-logs",
            icon: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>`,
          },
        ],
      }
    ];
  }

  if (role === "HR") {
    return [
      {
        label: "Overview",
        items: [
          {
            title: "Dashboard",
            path: "/dashboard",
            icon: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/></svg>`,
          },
        ],
      },
      {
        label: "Directory",
        items: [
          {
            title: "Mentors",
            path: "/mentors",
            icon: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z"/><path d="M6 12v5c0 2 2 3 6 3s6-1 6-3v-5"/></svg>`,
          },
          {
            title: "Interns",
            path: "/interns",
            icon: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`,
          },
        ],
      },
      {
        label: "Resources",
        items: [
          {
            title: "Documentation",
            path: "/documentation",
            icon: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1-2.5-2.5Z"/><path d="M6 6h10"/><path d="M6 10h10"/></svg>`,
          },
        ],
      },
      {
        label: "Settings",
        items: [
          {
            title: "Profile",
            path: "/profile",
            icon: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>`,
          },
        ],
      }
    ];
  }

  if (role === "Mentor") {
    return [
      {
        label: "Overview",
        items: [
          {
            title: "Dashboard",
            path: "/dashboard",
            icon: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/></svg>`,
          },
        ],
      },
      {
        label: "Management",
        items: [
          {
            title: "Interns",
            path: "/interns",
            icon: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`,
          },
          {
            title: "Review Submissions",
            path: "/submissions",
            icon: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.478 2 12s4.477 10 10 10z"/><path d="m9 12 2 2 4-4"/></svg>`,
          },
          {
            title: "Feedbacks",
            path: "/feedbacks",
            icon: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>`,
          },
        ],
      }
    ];
  }

  if (role === "Intern") {
    return [
      {
        label: "Overview",
        items: [
          {
            title: "Dashboard",
            path: "/dashboard",
            icon: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/></svg>`,
          },
          {
            title: "Attendance",
            path: "/attendance",
            icon: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`,
          },
        ],
      },
      {
        label: "Workspace",
        items: [
          {
            title: "Tasks",
            path: "/tasks",
            icon: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.478 2 12s4.477 10 10 10z"/><path d="M12 6v6l4 2"/></svg>`,
          },
          {
            title: "Feedbacks",
            path: "/feedbacks",
            icon: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>`,
          },
        ],
      },
      {
        label: "Settings",
        items: [
          {
            title: "Profile",
            path: "/profile",
            icon: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>`,
          },
        ],
      }
    ];
  }

  return [];
});

const userInitials = computed(() => {
  const user = currentUser.value;
  if (!user) return "US";
  return user.name.slice(0, 2).toUpperCase();
});

function isActive(path: string) {
  if (path === "/interns") {
    // Match /interns but NOT /interns/add or /interns/edit/...
    return route.path === "/interns";
  }
  return route.path === path || route.path.startsWith(path + "/");
}

async function handleLogout() {
  await authService.logout();
  toast.success("Logged out successfully");
  router.push("/");
}
</script>

<template>
  <Sidebar collapsible="offcanvas" class="sidebar-root border-r-0">

    <!-- ── Header ──────────────────────────────────────────────────────── -->
    <SidebarHeader class="px-4 pt-5 pb-4">
      <div class="flex items-center gap-3 overflow-hidden min-w-0">
        <!-- Logo mark -->
        <div
          class="flex-shrink-0 flex items-center justify-center w-8 h-8 rounded-xl"
          style="background: linear-gradient(135deg, #000000 0%, #4b5563 100%); box-shadow: 0 0 18px rgba(0,0,0,0.18);"
        >
          <svg class="w-[18px] h-[18px] text-white" viewBox="0 0 24 24" fill="none"
               stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
            <circle cx="9" cy="7" r="4"/>
            <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
            <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
          </svg>
        </div>
        <!-- Brand text (hidden when collapsed) -->
        <div class="brand-text min-w-0 overflow-hidden">
          <p class="text-[13.5px] font-bold leading-none tracking-tight text-slate-800 truncate">
            Employee Management System
          </p>
          <p class="text-[10px] font-medium text-slate-400 mt-[3px] truncate tracking-wide">
            HR Management Suite
          </p>
        </div>
      </div>
    </SidebarHeader>

    <SidebarSeparator class="mx-4 bg-slate-100" />

    <!-- ── Navigation ──────────────────────────────────────────────────── -->
    <SidebarContent class="px-2.5 py-3 gap-0">

      <SidebarGroup
        v-for="section in navMain"
        :key="section.label"
        class="p-0 mb-2"
      >
        <!-- Section label -->
        <SidebarGroupLabel
          class="section-label px-2.5 mb-1 text-[9.5px] font-bold uppercase tracking-[0.12em] text-slate-400 h-auto py-1"
        >
          {{ section.label }}
        </SidebarGroupLabel>

        <SidebarGroupContent>
          <SidebarMenu class="gap-[3px]">
            <SidebarMenuItem v-for="item in section.items" :key="item.path">
              <SidebarMenuButton
                as-child
                :is-active="isActive(item.path)"
                :tooltip="item.title"
                size="lg"
                class="nav-btn group/btn relative h-[42px] rounded-xl px-3 transition-all duration-200"
              >
                <router-link :to="item.path" class="flex items-center gap-3 w-full no-underline">
                  <!-- Violet left bar when active -->
                  <span
                    v-if="isActive(item.path)"
                    class="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-5 rounded-r-full"
                    style="background: linear-gradient(180deg, #9ca3af 0%, #000000 100%);"
                  />
                  <!-- Icon -->
                  <span
                    class="nav-icon flex items-center justify-center flex-shrink-0 w-[18px] h-[18px] transition-all duration-200 group-hover/btn:scale-110"
                    :class="isActive(item.path) ? 'text-black' : 'text-slate-400'"
                    v-html="item.icon"
                  />
                  <!-- Nav label -->
                  <span
                    class="nav-item-text text-[13px] tracking-tight transition-colors duration-200"
                    :class="isActive(item.path)
                      ? 'text-black font-semibold'
                      : 'text-slate-500 font-medium group-hover/btn:text-slate-700'"
                  >
                    {{ item.title }}
                  </span>
                  <!-- Active pulse dot -->
                  <span
                    v-if="isActive(item.path)"
                    class="ml-auto flex-shrink-0 w-[6px] h-[6px] rounded-full"
                    style="background: #000000; box-shadow: 0 0 8px rgba(0,0,0,0.3);"
                  />
                </router-link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarGroupContent>
      </SidebarGroup>

    </SidebarContent>

    <!-- ── Footer / User card ──────────────────────────────────────────── -->
    <SidebarFooter class="px-2.5 pb-4 pt-1">
      <SidebarSeparator class="mb-3 bg-slate-100" />

      <div
        class="user-card flex items-center gap-3 px-3 py-2.5 rounded-xl overflow-hidden cursor-default"
        style="background: rgba(0,0,0,0.03); border: 1px solid rgba(0,0,0,0.08);"
      >
        <!-- Avatar -->
        <Avatar class="w-8 h-8 flex-shrink-0">
          <AvatarImage src="" alt="User" />
          <AvatarFallback
            class="text-[11px] font-bold"
            style="color: #000000; background: rgba(0,0,0,0.06); border: 1px solid rgba(0,0,0,0.15);"
          >
            {{ userInitials }}
          </AvatarFallback>
        </Avatar>

        <!-- Name & email (hidden when collapsed) -->
        <div class="user-meta flex-1 min-w-0 overflow-hidden">
          <p class="text-[13px] font-semibold text-slate-700 leading-tight truncate">
            {{ currentUser?.name || "System User" }}
          </p>
          <p class="text-[10.5px] text-slate-400 leading-tight truncate mt-0.5">
            {{ currentUser?.email || "user@example.com" }}
          </p>
        </div>

        <!-- Logout -->
        <button
          @click="handleLogout"
          class="logout-btn flex-shrink-0 flex items-center justify-center w-7 h-7 rounded-lg
                 transition-all duration-200 text-slate-400 hover:text-red-500 hover:bg-red-500/10
                 border-0 bg-transparent cursor-pointer outline-none"
          title="Sign out"
        >
          <svg class="w-[14px] h-[14px]" viewBox="0 0 24 24" fill="none" stroke="currentColor"
               stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
            <polyline points="16 17 21 12 16 7"/>
            <line x1="21" y1="12" x2="9" y2="12"/>
          </svg>
        </button>
      </div>
    </SidebarFooter>

    <SidebarRail />
  </Sidebar>
</template>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&display=swap');

/* ── Base ────────────────────────────────────────────────────────────────────── */
.sidebar-root {
  font-family: 'Outfit', system-ui, sans-serif !important;
}

:deep([data-sidebar="sidebar"]) {
  background: #ffffff !important;
  border-right: 1px solid #e5e7eb !important;
  transition: width 0.25s cubic-bezier(0.4, 0, 0.2, 1) !important;
}

/* ── Brand text collapses ────────────────────────────────────────────────────── */
:deep([data-state="collapsed"]) .brand-text,
:deep([data-state="collapsed"]) .user-meta {
  display: none;
}

/* ── Section labels collapse ───────────────────────────────────────────────────── */
:deep([data-state="collapsed"]) .section-label {
  opacity: 0;
  height: 0;
  overflow: hidden;
  margin: 0;
  padding: 0;
}

/* ── Active nav button ─────────────────────────────────────────────────────────── */
:deep([data-active="true"]) .nav-btn,
.nav-btn:has(a.router-link-active) {
  background: linear-gradient(
    135deg,
    rgba(0, 0, 0, 0.05) 0%,
    rgba(0, 0, 0, 0.02) 100%
  ) !important;
  border: 1px solid rgba(0, 0, 0, 0.12) !important;
}

/* ── Hover ────────────────────────────────────────────────────────────────────── */
:deep(.nav-btn:hover:not([data-active="true"])) {
  background: rgba(0, 0, 0, 0.04) !important;
}

/* ── Rail ────────────────────────────────────────────────────────────────────── */
:deep([data-sidebar="rail"]) {
  background: transparent;
  border: none;
}

/* ── User card hides details when collapsed ───────────────────────────────────────── */
:deep([data-state="collapsed"]) .user-card {
  padding: 6px;
  justify-content: center;
  background: transparent !important;
  border-color: transparent !important;
}

/* ── Logout collapsed state ────────────────────────────────────────────────────────── */
:deep([data-state="collapsed"]) .logout-btn {
  display: none;
}

/* ── Nav text colours for light mode ──────────────────────────────────────────── */
:deep([data-sidebar="menu-button"]) {
  color: #374151;
}

:deep([data-sidebar="group-label"]) {
  color: #9ca3af !important;
}
</style>
