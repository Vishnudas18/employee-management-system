<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from "vue";
import { useRouter } from "vue-router";
import authService from "@/services/authService";
import { toast } from "vue-sonner";
import { notificationApi } from "@/services/api";

import {
  Bell,
  Download,
  User,
  Check,
  LogOut,
  Settings,
  ChevronDown,
  X,
  CircleAlert,
  Info,
} from "lucide-vue-next";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { SidebarTrigger } from "@/components/ui/sidebar";

// ── Props ────────────────────────────────────────────────────────────────────
const props = withDefaults(defineProps<{
  title?: string;
  subtitle?: string;
  onExportCsv?: () => void;
}>(), {
  title: "Dashboard",
  subtitle: "Welcome back, Admin",
});

const emit = defineEmits<{
  exportCsv: [];
}>();

const router = useRouter();

const currentUser = computed(() => authService.getUser());

// ── Date ─────────────────────────────────────────────────────────────────────
const now = new Date();
const formattedDate = computed(() =>
  now.toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  })
);

// ── Notifications ─────────────────────────────────────────────────────────────
interface NotificationItem {
  id: number;
  type: "info" | "warning" | "success";
  title: string;
  message: string;
  read: boolean;
  time: string;
}

const notifications = ref<NotificationItem[]>([]);

const unreadCount = computed(() => notifications.value.filter((n) => !n.read).length);

function formatTimeAgo(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);
  
  if (seconds < 60) return "just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hr ago`;
  const days = Math.floor(hours / 24);
  if (days === 1) return "yesterday";
  return `${days} days ago`;
}

async function fetchNotifications() {
  try {
    const response = await notificationApi.getAll();
    if (response.data) {
      notifications.value = response.data.map((n: any) => ({
        id: n.id,
        type: n.type || "info",
        title: n.title,
        message: n.message,
        read: n.read,
        time: formatTimeAgo(n.created_at)
      }));
    }
  } catch (error) {
    console.error("Failed to load notifications:", error);
  }
}

async function markAllRead() {
  try {
    await notificationApi.markAllRead();
    await fetchNotifications();
  } catch (error) {
    console.error("Failed to mark all notifications as read:", error);
  }
}

async function dismissNotification(id: number) {
  try {
    await notificationApi.remove(id);
    await fetchNotifications();
  } catch (error) {
    console.error("Failed to dismiss notification:", error);
  }
}

let intervalId: any;
onMounted(() => {
  fetchNotifications();
  intervalId = setInterval(fetchNotifications, 15000);
});

onUnmounted(() => {
  if (intervalId) clearInterval(intervalId);
});

// ── Export CSV ────────────────────────────────────────────────────────────────
function handleExportCsv() {
  emit("exportCsv");
}

// ── Logout ────────────────────────────────────────────────────────────────────
async function handleLogout() {
  await authService.logout();
  toast.success("Logged out successfully");
  router.push("/");
}

// ── Notification icon colours ─────────────────────────────────────────────────
const notifStyles = {
  info:    { dot: "bg-black",   icon: "text-black",   bg: "bg-black/10"   },
  warning: { dot: "bg-amber-400",  icon: "text-amber-400",  bg: "bg-amber-500/10"  },
  success: { dot: "bg-emerald-400",icon: "text-emerald-400",bg: "bg-emerald-500/10"},
} as const;
</script>

<template>
  <header class="header-root">
    <div class="header-left-group">
      <SidebarTrigger class="sidebar-trigger-btn" />
      <!-- ── Left: title + date ──────────────────────────────────────────────── -->
      <div class="header-left">
        <h1 class="page-title">{{ props.title }}</h1>
        <div class="date-pill">
          <svg class="date-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor"
               stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
            <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
            <line x1="16" y1="2" x2="16" y2="6"/>
            <line x1="8" y1="2" x2="8" y2="6"/>
            <line x1="3" y1="10" x2="21" y2="10"/>
          </svg>
          <span class="date-text">{{ formattedDate }}</span>
        </div>
      </div>
    </div>

    <!-- ── Right: actions ─────────────────────────────────────────────────── -->
    <div class="header-right">

      <!-- Export CSV button -->
      <button class="export-btn" @click="handleExportCsv" title="Export CSV">
        <Download class="btn-icon" :size="15" :stroke-width="2" />
        <span class="btn-label">Export CSV</span>
      </button>

      <!-- Notification bell -->
      <DropdownMenu>
        <DropdownMenuTrigger as-child>
          <button class="icon-btn notif-btn" :class="{ 'has-badge': unreadCount > 0 }" title="Notifications">
            <Bell :size="17" :stroke-width="1.9" />
            <span v-if="unreadCount > 0" class="notif-badge">{{ unreadCount }}</span>
          </button>
        </DropdownMenuTrigger>

        <DropdownMenuContent
          align="end"
          class="notif-panel w-[340px] p-0 overflow-hidden"
          :side-offset="8"
        >
          <!-- Panel header -->
          <div class="notif-header">
            <span class="notif-header-title">Notifications</span>
            <button v-if="unreadCount > 0" class="mark-read-btn" @click.stop="markAllRead">
              <Check :size="11" :stroke-width="2.5" />
              Mark all read
            </button>
          </div>

          <!-- List -->
          <div class="notif-list">
            <div
              v-for="n in notifications"
              :key="n.id"
              class="notif-item"
              :class="{ unread: !n.read }"
            >
              <!-- Icon -->
              <div class="notif-icon-wrap" :class="notifStyles[n.type].bg">
                <Info v-if="n.type === 'info'"    :size="13" :class="notifStyles[n.type].icon" :stroke-width="2.2" />
                <CircleAlert v-else-if="n.type === 'warning'" :size="13" :class="notifStyles[n.type].icon" :stroke-width="2.2" />
                <Check v-else                      :size="13" :class="notifStyles[n.type].icon" :stroke-width="2.5" />
              </div>
              <!-- Text -->
              <div class="notif-body">
                <div class="notif-row">
                  <span class="notif-title">{{ n.title }}</span>
                  <span v-if="!n.read" class="unread-dot" :class="notifStyles[n.type].dot" />
                </div>
                <p class="notif-msg">{{ n.message }}</p>
                <span class="notif-time">{{ n.time }}</span>
              </div>
              <!-- Dismiss -->
              <button class="notif-dismiss" @click.stop="dismissNotification(n.id)">
                <X :size="12" :stroke-width="2.2" />
              </button>
            </div>

            <p v-if="notifications.length === 0" class="notif-empty">
              All caught up! No notifications.
            </p>
          </div>
        </DropdownMenuContent>
      </DropdownMenu>

      <!-- Divider -->
      <div class="vr" />

      <!-- Profile dropdown -->
      <DropdownMenu>
        <DropdownMenuTrigger as-child>
          <button class="profile-trigger" title="Account">
            <div class="avatar-ring">
              <div class="avatar-inner">
                <User :size="15" :stroke-width="2" />
              </div>
            </div>
            <div class="profile-info">
              <span class="profile-name">{{ currentUser?.name || "System User" }}</span>
              <span class="profile-role">{{ currentUser?.role || "User" }}</span>
            </div>
            <ChevronDown class="chevron" :size="13" :stroke-width="2.5" />
          </button>
        </DropdownMenuTrigger>

        <DropdownMenuContent align="end" class="profile-panel w-[210px]" :side-offset="8">
          <DropdownMenuLabel class="profile-panel-header px-3 py-2.5">
            <p class="text-[13px] font-semibold text-slate-800 leading-tight">
              {{ currentUser?.name || "System User" }}
            </p>
            <p class="text-[11px] text-slate-500 mt-0.5">
              {{ currentUser?.email || "user@example.com" }}
            </p>
          </DropdownMenuLabel>
          <DropdownMenuSeparator class="bg-slate-100 my-1" />
          <DropdownMenuItem class="profile-item">
            <User :size="14" :stroke-width="1.9" class="mr-2.5 text-slate-400" />
            My Profile
          </DropdownMenuItem>
          <DropdownMenuItem class="profile-item">
            <Settings :size="14" :stroke-width="1.9" class="mr-2.5 text-slate-400" />
            Settings
          </DropdownMenuItem>
          <DropdownMenuSeparator class="bg-slate-100 my-1" />
          <DropdownMenuItem class="profile-item logout-item" @click="handleLogout">
            <LogOut :size="14" :stroke-width="1.9" class="mr-2.5 text-slate-500" />
            Sign Out
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

    </div>
  </header>
</template>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&display=swap');

/* ── Root ────────────────────────────────────────────────────────────────────── */
.header-root {
  font-family: 'Outfit', system-ui, sans-serif;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding: 0 1.75rem;
  height: 64px;
  background: #ffffff;
  border-bottom: 1px solid #e5e7eb;
  box-shadow: 0 1px 4px rgba(0,0,0,0.04);
  position: sticky;
  top: 0;
  z-index: 40;
}

.sidebar-trigger-btn {
  display: inline-flex;
  margin-right: 12px;
  width: 36px;
  height: 36px;
  border-radius: 10px;
  border: 1px solid #e2e8f0;
  background: #f8fafc;
  color: #64748b;
  cursor: pointer;
  align-items: center;
  justify-content: center;
  transition: all 0.18s ease;
  outline: none;
}

.sidebar-trigger-btn:hover {
  background: #f1f5f9;
  border-color: #cbd5e1;
  color: #334155;
}

.header-left-group {
  display: flex;
  align-items: center;
  min-width: 0;
}

/* ── Left ────────────────────────────────────────────────────────────────── */
.header-left {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.page-title {
  font-size: 1rem;
  font-weight: 700;
  color: #1e293b;
  letter-spacing: -0.025em;
  margin: 0;
  line-height: 1.2;
}

.date-pill {
  display: flex;
  align-items: center;
  gap: 5px;
}

.date-icon {
  width: 11px;
  height: 11px;
  color: #94a3b8;
  flex-shrink: 0;
}

.date-text {
  font-size: 11px;
  font-weight: 500;
  color: #64748b;
  white-space: nowrap;
  letter-spacing: 0.01em;
}

/* ── Right ───────────────────────────────────────────────────────────────── */
.header-right {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}

.vr {
  width: 1px;
  height: 22px;
  background: #e2e8f0;
  margin: 0 4px;
}

/* ── Export CSV button ───────────────────────────────────────────────────── */
.export-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 0 14px;
  height: 34px;
  border-radius: 10px;
  border: 1px solid #d1d5db;
  background: #f3f4f6;
  color: #000000;
  font-family: 'Outfit', system-ui, sans-serif;
  font-size: 12.5px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.18s ease;
  outline: none;
  white-space: nowrap;
}

.export-btn:hover {
  background: #e5e7eb;
  border-color: #9ca3af;
  color: #000000;
  box-shadow: 0 0 14px rgba(0,0,0,0.08);
}

.btn-icon {
  flex-shrink: 0;
}

/* ── Icon buttons (bell) ─────────────────────────────────────────────────── */
.icon-btn {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border-radius: 10px;
  border: 1px solid #e2e8f0;
  background: #f8fafc;
  color: #64748b;
  cursor: pointer;
  transition: all 0.18s ease;
  outline: none;
}

.icon-btn:hover {
  background: #f1f5f9;
  border-color: #cbd5e1;
  color: #334155;
}

.notif-badge {
  position: absolute;
  top: 5px;
  right: 5px;
  min-width: 15px;
  height: 15px;
  padding: 0 3px;
  border-radius: 9999px;
  background: #000000;
  color: #fff;
  font-size: 9px;
  font-weight: 700;
  font-family: 'Outfit', system-ui, sans-serif;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1.5px solid #fff;
  line-height: 1;
}

/* ── Notification panel ──────────────────────────────────────────────────── */
:deep(.notif-panel) {
  background: #ffffff !important;
  border: 1px solid #e2e8f0 !important;
  box-shadow: 0 24px 48px rgba(0, 0, 0, 0.08) !important;
  border-radius: 14px !important;
}

.notif-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 16px 10px;
  border-bottom: 1px solid #f1f5f9;
}

.notif-header-title {
  font-size: 13px;
  font-weight: 700;
  color: #0f172a;
  letter-spacing: -0.01em;
}

.mark-read-btn {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 11px;
  font-weight: 600;
  font-family: 'Outfit', system-ui, sans-serif;
  color: #000000;
  background: none;
  border: none;
  cursor: pointer;
  padding: 2px 6px;
  border-radius: 6px;
  transition: background 0.15s;
}

.mark-read-btn:hover {
  background: #f3f4f6;
}

.notif-list {
  max-height: 320px;
  overflow-y: auto;
  padding: 6px 0;
  scrollbar-width: thin;
  scrollbar-color: #cbd5e1 transparent;
}

.notif-item {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 10px 14px;
  transition: background 0.15s;
  position: relative;
}

.notif-item:hover {
  background: #f8fafc;
}

.notif-item.unread {
  background: #f9fafb;
}

.notif-icon-wrap {
  flex-shrink: 0;
  width: 28px;
  height: 28px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-top: 1px;
}

.notif-body {
  flex: 1;
  min-width: 0;
}

.notif-row {
  display: flex;
  align-items: center;
  gap: 6px;
}

.notif-title {
  font-size: 12.5px;
  font-weight: 600;
  color: #1e293b;
  letter-spacing: -0.01em;
  line-height: 1.3;
}

.unread-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  flex-shrink: 0;
}

.notif-msg {
  font-size: 11.5px;
  color: #64748b;
  margin: 2px 0 4px;
  line-height: 1.5;
}

.notif-time {
  font-size: 10.5px;
  font-weight: 500;
  color: #94a3b8;
}

.notif-dismiss {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  border-radius: 6px;
  border: none;
  background: transparent;
  color: #cbd5e1;
  cursor: pointer;
  transition: all 0.15s;
  margin-top: 2px;
}

.notif-dismiss:hover {
  background: #fee2e2;
  color: #ef4444;
}

.notif-empty {
  text-align: center;
  padding: 24px 16px;
  font-size: 12.5px;
  color: #94a3b8;
}

/* ── Profile trigger ─────────────────────────────────────────────────────── */
.profile-trigger {
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 4px 10px 4px 4px;
  border-radius: 12px;
  border: 1px solid #e2e8f0;
  background: #f8fafc;
  cursor: pointer;
  transition: all 0.18s ease;
  outline: none;
}

.profile-trigger:hover {
  background: #f1f5f9;
  border-color: #cbd5e1;
}

.avatar-ring {
  width: 28px;
  height: 28px;
  border-radius: 8px;
  padding: 1.5px;
  background: linear-gradient(135deg, #000000, #4b5563);
  flex-shrink: 0;
}

.avatar-inner {
  width: 100%;
  height: 100%;
  border-radius: 6.5px;
  background: #f3f4f6;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #000000;
}

.profile-info {
  display: flex;
  flex-direction: column;
  gap: 1px;
  text-align: left;
}

.profile-name {
  font-size: 12.5px;
  font-weight: 600;
  color: #0f172a;
  line-height: 1.2;
  letter-spacing: -0.01em;
}

.profile-role {
  font-size: 10px;
  font-weight: 500;
  color: #64748b;
  line-height: 1.2;
}

.chevron { color: #94a3b8; }

/* ── Profile panel ───────────────────────────────────────────────────────── */
:deep(.profile-panel) {
  background: #ffffff !important;
  border: 1px solid #e5e7eb !important;
  box-shadow: 0 16px 40px rgba(0,0,0,0.08) !important;
  border-radius: 14px !important;
  font-family: 'Outfit', system-ui, sans-serif !important;
}

:deep(.profile-panel-header) p:first-child { color: #0f172a !important; }
:deep(.profile-panel-header) p:last-child  { color: #64748b !important; }

:deep(.profile-item) {
  font-size: 13px !important;
  font-weight: 500 !important;
  color: #334155 !important;
  border-radius: 8px !important;
  margin: 0 6px !important;
  padding: 8px 10px !important;
  cursor: pointer !important;
  font-family: 'Outfit', system-ui, sans-serif !important;
  transition: all 0.15s !important;
}

:deep(.profile-item[data-highlighted]),
:deep(.profile-item:focus),
:deep(.profile-item:hover) {
  background: #f3f4f6 !important;
  color: #000000 !important;
}

:deep(.logout-item) {
  color: #000000 !important;
}

:deep(.logout-item[data-highlighted]),
:deep(.logout-item:focus),
:deep(.logout-item:hover) {
  background: rgba(0,0,0,0.06) !important;
  color: #000000 !important;
}

/* ── Responsive Header Media Queries ────────────────────────────────────── */
@media (max-width: 640px) {
  .header-root {
    padding: 0 1rem;
  }
  .btn-label {
    display: none;
  }
  .export-btn {
    padding: 0 10px;
  }
  .profile-info {
    display: none;
  }
  .chevron {
    display: none;
  }
  .profile-trigger {
    padding: 4px;
  }
}

@media (max-width: 480px) {
  .date-pill {
    display: none;
  }
}
</style>
