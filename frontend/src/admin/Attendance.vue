<script setup lang="ts">
import { ref, computed, onMounted, onBeforeUnmount } from "vue";
import PageWrapper from "@/layout/PageWrapper.vue";
import { toast } from "vue-sonner";
import authService from "@/services/authService";
import { attendanceApi } from "@/services/api";

import {
  Table,
  TableHeader,
  TableRow,
  TableHead,
  TableBody,
  TableCell,
  TableEmpty,
} from "@/components/ui/table";

import {
  Clock,
  Search,
  Calendar,
  User,
  RefreshCw,
  LogOut,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Filter,
} from "lucide-vue-next";

// ── Types ────────────────────────────────────────────────────────────────────
interface AttendanceRecord {
  attendance_id: number;
  user_id: number;
  date: string;
  clock_in: string;
  clock_out: string | null;
  status: "Present" | "Half Day" | "Absent" | "Clocked In" | "Clocked Out";
  total_hours: string;
  full_name?: string;
  email?: string;
  role?: string;
}

// ── State variables ──────────────────────────────────────────────────────────
const currentUser = authService.getUser();
const role = currentUser?.role || "Intern";

const attendanceList = ref<AttendanceRecord[]>([]);
const isLoading = ref(true);
const errorMessage = ref("");
const searchQuery = ref("");
const roleFilter = ref("all");
const isClockingOut = ref(false);

// Live update timer for the current day's elapsed hours
const todayRecord = computed(() => {
  if (role !== "Intern") return null;
  const todayStr = new Date().toLocaleDateString();
  return attendanceList.value.find(
    (r) => new Date(r.date).toLocaleDateString() === todayStr
  );
});

const canClockOut = computed(() => {
  if (!todayRecord.value || !todayRecord.value.clock_in) return false;
  const clockInTime = new Date(todayRecord.value.clock_in).getTime();
  const now = new Date().getTime();
  const diffHours = (now - clockInTime) / (1000 * 60 * 60);
  return diffHours >= 9.0;
});

// Periodic heartbeat to auto-update active session on page
let heartbeatInterval: any = null;

// ── Fetch Attendance Data ────────────────────────────────────────────────────
async function fetchAttendance() {
  isLoading.value = true;
  errorMessage.value = "";
  try {
    if (role === "Admin") {
      const response = await attendanceApi.getAll();
      attendanceList.value = response.data || [];
    } else {
      const response = await attendanceApi.getMyAttendance();
      attendanceList.value = response.data || [];
    }
  } catch (error) {
    console.error("Failed to load attendance records:", error);
    errorMessage.value = "Unable to retrieve attendance logs. Please try again.";
  } finally {
    isLoading.value = false;
  }
}

// ── Manual Clock Out ─────────────────────────────────────────────────────────
function handleClockOut() {
  toast.warning("Confirm Clock Out", {
    description: "Are you sure you want to clock out for today?",
    action: {
      label: "Clock Out",
      onClick: async () => {
        isClockingOut.value = true;
        try {
          await attendanceApi.clockOut();
          await fetchAttendance();
          toast.success("Clocked out successfully.");
        } catch (error) {
          console.error("Clock out failed:", error);
          toast.error("Could not complete clock out. Please try again.");
        } finally {
          isClockingOut.value = false;
        }
      }
    }
  });
}

// ── Send Heartbeat to server ────────────────────────────────────────────────
async function sendSessionHeartbeat() {
  if (role !== "Intern") return;
  try {
    await attendanceApi.heartbeat();
    // Refresh records silently in background to update UI stats
    const response = await attendanceApi.getMyAttendance();
    attendanceList.value = response.data || [];
  } catch (error) {
    console.error("Heartbeat sync failure:", error);
  }
}

// ── Filters & Search ─────────────────────────────────────────────────────────
const filteredRecords = computed(() => {
  return attendanceList.value.filter((record) => {
    // Search filter
    const nameMatch = record.full_name
      ? record.full_name.toLowerCase().includes(searchQuery.value.toLowerCase())
      : true;
    const emailMatch = record.email
      ? record.email.toLowerCase().includes(searchQuery.value.toLowerCase())
      : true;
    
    // Role filter
    let roleMatch = true;
    if (roleFilter.value !== "all") {
      roleMatch = record.role ? record.role.toLowerCase() === roleFilter.value.toLowerCase() : false;
    }

    return (nameMatch || emailMatch) && roleMatch;
  });
});

// ── Admin/HR stats ───────────────────────────────────────────────────────────
const stats = computed(() => {
  const todayStr = new Date().toLocaleDateString();
  const todayRecords = attendanceList.value.filter(
    (r) => new Date(r.date).toLocaleDateString() === todayStr
  );

  return {
    present: todayRecords.filter((r) => r.status === "Present").length,
    halfDay: todayRecords.filter((r) => r.status === "Half Day").length,
    absent: todayRecords.filter((r) => r.status === "Absent").length,
  };
});

onMounted(() => {
  fetchAttendance();
  
  // Send a heartbeat every 3 minutes to auto-track session duration
  if (role === "Intern") {
    sendSessionHeartbeat();
    heartbeatInterval = setInterval(sendSessionHeartbeat, 180000); 
  }
});

onBeforeUnmount(() => {
  if (heartbeatInterval) {
    clearInterval(heartbeatInterval);
  }
});

// ── Helpers ──────────────────────────────────────────────────────────────────
function formatDate(dateStr: string) {
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-US", {
    weekday: "short",
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function formatTime(timeStr: string | null) {
  if (!timeStr) return "--:--";
  const t = new Date(timeStr);
  return t.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}
</script>

<template>
  <PageWrapper
    title="Time & Attendance"
    subtitle="Track session active hours and daily attendance status"
  >
    <main class="attendance-body">
      
      <!-- ── Section 1: Intern Current Day Widget ────────────────── -->
      <div v-if="role === 'Intern'" class="today-widget-grid">
        <div class="today-card">
          <div class="card-glow"></div>
          <div class="today-card-header">
            <div class="header-info">
              <Calendar :size="18" class="text-slate-400" />
              <span class="widget-date">{{ formatDate(new Date().toISOString()) }}</span>
            </div>
            <span :class="['status-badge-lg', todayRecord?.status?.toLowerCase() || 'absent']">
              Today: {{ todayRecord?.status || 'Absent' }}
            </span>
          </div>

          <div class="widget-metrics">
            <div class="metric">
              <span class="metric-label">Clock In</span>
              <span class="metric-val text-emerald-600 font-semibold">
                {{ formatTime(todayRecord?.clock_in || null) }}
              </span>
            </div>
            <div class="metric-divider"></div>
            <div class="metric">
              <span class="metric-label">Clock Out / Active</span>
              <span class="metric-val text-blue-600 font-semibold">
                {{ todayRecord?.clock_out ? formatTime(todayRecord.clock_out) : '--:--' }}
              </span>
            </div>
            <div class="metric-divider"></div>
            <div class="metric">
              <span class="metric-label">Active Hours</span>
              <span class="metric-val text-slate-800 font-bold">
                {{ todayRecord?.total_hours || '0.00' }} hrs
              </span>
            </div>
          </div>

          <div class="widget-action-footer">
            <p class="auto-marking-alert">
              <Clock :size="12" class="spin-icon text-amber-500" />
              Intern Policy: Attendance marks <strong>Present</strong> automatically once logged in for <strong>9+ hours</strong>.
            </p>

            <button 
              v-if="todayRecord && todayRecord.status === 'Clocked In'" 
              class="clockout-btn" 
              @click="handleClockOut" 
              :disabled="isClockingOut || !canClockOut"
              :title="!canClockOut ? 'Checkout will be enabled after 9 hours of active session' : 'Submit attendance'"
            >
              <Loader2 v-if="isClockingOut" :size="14" class="spin-icon" />
              <LogOut v-else :size="14" />
              Checkout
            </button>
          </div>
        </div>
      </div>

      <!-- ── Section 2: Admin Today Dashboard Stats ────────────────── -->
      <div v-if="role === 'Admin'" class="stats-overview-grid">
        <!-- Present -->
        <div class="stat-card border-l-4 border-l-emerald-500">
          <div class="stat-info">
            <span class="stat-label">Active / Present Today</span>
            <span class="stat-number text-emerald-600">{{ stats.present }}</span>
          </div>
          <div class="stat-avatar bg-emerald-50 text-emerald-600">
            <CheckCircle2 :size="20" />
          </div>
        </div>

        <!-- Half Day -->
        <div class="stat-card border-l-4 border-l-amber-500">
          <div class="stat-info">
            <span class="stat-label">Half Day Today</span>
            <span class="stat-number text-amber-600">{{ stats.halfDay }}</span>
          </div>
          <div class="stat-avatar bg-amber-50 text-amber-600">
            <Clock :size="20" />
          </div>
        </div>

        <!-- Absent -->
        <div class="stat-card border-l-4 border-l-rose-500">
          <div class="stat-info">
            <span class="stat-label">Absent / Pending Today</span>
            <span class="stat-number text-rose-600">{{ stats.absent }}</span>
          </div>
          <div class="stat-avatar bg-rose-50 text-rose-600">
            <AlertCircle :size="20" />
          </div>
        </div>
      </div>

      <!-- ── Section 3: Toolbar (Filter & Search) ────────────────── -->
      <div class="toolbar-section">
        <div class="search-box">
          <Search :size="16" class="search-icon" />
          <input
            v-model="searchQuery"
            type="text"
            :placeholder="role === 'Admin' ? 'Search interns by name/email...' : 'Search logs by date...'"
            class="search-input"
          />
        </div>

        <!-- Role Filter (Only Admin sees this) -->
        <div v-if="role === 'Admin'" class="filter-box">
          <Filter :size="14" class="filter-icon" />
          <select v-model="roleFilter" class="filter-select">
            <option value="all">All Interns</option>
            <option value="intern">Interns</option>
          </select>
        </div>

        <button class="refresh-btn" @click="fetchAttendance" title="Refresh Logs">
          <RefreshCw :size="14" />
        </button>
      </div>

      <!-- Error Alert -->
      <div v-if="errorMessage" class="error-alert">
        {{ errorMessage }}
        <button class="retry-btn" @click="fetchAttendance">Retry</button>
      </div>

      <!-- ── Section 4: Table Container ────────────────────────────── -->
      <div class="table-card">
        <div v-if="isLoading" class="loader-wrap">
          <Loader2 :size="32" class="spin-icon" />
          <p class="loader-text">Loading attendance logs...</p>
        </div>

        <Table v-else class="shadcn-table">
          <TableHeader class="table-header-root">
            <TableRow class="table-header-row">
              <TableHead class="th-cell">Date</TableHead>
              <TableHead v-if="role === 'Admin'" class="th-cell min-w-[200px]">Intern</TableHead>
              <TableHead v-if="role === 'Admin'" class="th-cell">Role</TableHead>
              <TableHead class="th-cell">Clock In</TableHead>
              <TableHead class="th-cell">Clock Out</TableHead>
              <TableHead class="th-cell">Total Hours</TableHead>
              <TableHead class="th-cell">Status</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            <TableRow
              v-for="record in filteredRecords"
              :key="record.attendance_id"
              class="table-body-row"
            >
              <!-- Date -->
              <TableCell class="td-cell font-medium text-slate-800">
                {{ formatDate(record.date) }}
              </TableCell>

              <!-- Name & Email (Admin Only) -->
              <TableCell v-if="role === 'Admin'" class="td-cell">
                <div class="user-info-cell">
                  <div class="user-avatar">
                    <User :size="13" />
                  </div>
                  <div class="user-details">
                    <span class="user-name">{{ record.full_name }}</span>
                    <span class="user-email">{{ record.email }}</span>
                  </div>
                </div>
              </TableCell>

              <!-- Role (Admin Only) -->
              <TableCell v-if="role === 'Admin'" class="td-cell">
                <span :class="['role-pill', record.role?.toLowerCase()]">
                  {{ record.role }}
                </span>
              </TableCell>

              <!-- Clock In -->
              <TableCell class="td-cell text-emerald-600 font-medium">
                {{ formatTime(record.clock_in) }}
              </TableCell>

              <!-- Clock Out -->
              <TableCell class="td-cell text-blue-600 font-medium">
                {{ record.clock_out ? formatTime(record.clock_out) : 'Active Session' }}
              </TableCell>

              <!-- Total Hours -->
              <TableCell class="td-cell font-semibold text-slate-700">
                {{ record.total_hours }} hrs
              </TableCell>

              <!-- Status -->
              <TableCell class="td-cell">
                <span :class="['status-pill', record.status.toLowerCase()]">
                  {{ record.status }}
                </span>
              </TableCell>
            </TableRow>

            <!-- Empty state -->
            <TableEmpty v-if="filteredRecords.length === 0" :colspan="role === 'Admin' || role === 'HR' ? 7 : 5" class="empty-state-cell">
              <div class="empty-wrap">
                <Clock :size="24" class="empty-icon text-slate-400" />
                <h3 class="empty-title">No attendance records</h3>
                <p class="empty-desc">No logs found for the current search filter.</p>
              </div>
            </TableEmpty>
          </TableBody>
        </Table>
      </div>

    </main>
  </PageWrapper>
</template>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&display=swap');

.attendance-body {
  flex: 1;
  overflow-y: auto;
  padding: 1.5rem 1.75rem 2rem;
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
  background: #ffffff;
  font-family: 'Outfit', sans-serif;
}

/* Today Widget Card */
.today-widget-grid {
  width: 100%;
}

.today-card {
  position: relative;
  overflow: hidden;
  background: linear-gradient(135deg, #ffffff 0%, #f8fafc 100%);
  border: 1px solid #e2e8f0;
  border-radius: 16px;
  padding: 1.5rem;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.02);
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

.card-glow {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 4px;
  background: linear-gradient(90deg, #10b981 0%, #3b82f6 100%);
}

.today-card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.header-info {
  display: flex;
  align-items: center;
  gap: 8px;
}

.widget-date {
  font-size: 15px;
  font-weight: 600;
  color: #1e293b;
}

.status-badge-lg {
  display: inline-flex;
  align-items: center;
  font-size: 12px;
  font-weight: 700;
  padding: 4px 12px;
  border-radius: 999px;
  text-transform: uppercase;
  letter-spacing: 0.02em;
}

.status-badge-lg.present {
  background: #ecfdf5;
  color: #059669;
  border: 1px solid #a7f3d0;
}

.status-badge-lg.half\ day {
  background: #fffbeb;
  color: #d97706;
  border: 1px solid #fde68a;
}

.status-badge-lg.absent {
  background: #fff5f5;
  color: #e11d48;
  border: 1px solid #fecdd3;
}

.status-badge-lg.clocked\ in {
  background: #eff6ff;
  color: #1d4ed8;
  border: 1px solid #bfdbfe;
}

.status-badge-lg.clocked\ out {
  background: #f1f5f9;
  color: #475569;
  border: 1px solid #cbd5e1;
}

.widget-metrics {
  display: flex;
  align-items: center;
  justify-content: space-around;
  background: #ffffff;
  border: 1px solid #f1f5f9;
  border-radius: 12px;
  padding: 1rem;
}

.metric {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
}

.metric-label {
  font-size: 11px;
  font-weight: 600;
  color: #64748b;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.metric-val {
  font-size: 18px;
}

.metric-divider {
  width: 1px;
  height: 32px;
  background: #e2e8f0;
}

.widget-action-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
}

.auto-marking-alert {
  font-size: 12.5px;
  color: #475569;
  margin: 0;
  display: flex;
  align-items: center;
  gap: 6px;
}

.clockout-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  height: 36px;
  padding: 0 16px;
  border-radius: 10px;
  border: 1px solid #0f172a;
  background: #0f172a;
  color: #ffffff;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.18s ease;
}

.clockout-btn:hover {
  background: #334155;
  border-color: #334155;
}

.clockout-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

/* Stats Overview Grid (Admin/HR Only) */
.stats-overview-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 1.25rem;
}

.stat-card {
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 14px;
  padding: 1.25rem;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.02);
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.stat-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.stat-label {
  font-size: 12.5px;
  font-weight: 600;
  color: #64748b;
}

.stat-number {
  font-size: 24px;
  font-weight: 800;
}

.stat-avatar {
  width: 40px;
  height: 40px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
}

/* Toolbar */
.toolbar-section {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
}

.search-box {
  position: relative;
  flex: 1;
  max-width: 420px;
}

.search-icon {
  position: absolute;
  left: 12px;
  top: 50%;
  transform: translateY(-50%);
  color: #94a3b8;
  pointer-events: none;
}

.search-input {
  width: 100%;
  height: 38px;
  padding: 0 12px 0 36px;
  border-radius: 10px;
  border: 1px solid #e2e8f0;
  background: #f8fafc;
  font-size: 13.5px;
  color: #1e293b;
  outline: none;
  transition: all 0.2s ease;
}

.search-input:focus {
  border-color: #0f172a;
  background: #ffffff;
  box-shadow: 0 0 0 3px rgba(15, 23, 42, 0.05);
}

.filter-box {
  position: relative;
  display: flex;
  align-items: center;
}

.filter-icon {
  position: absolute;
  left: 12px;
  color: #64748b;
  pointer-events: none;
}

.filter-select {
  height: 38px;
  padding: 0 28px 0 32px;
  border-radius: 10px;
  border: 1px solid #e2e8f0;
  background: #f8fafc;
  font-size: 13px;
  font-weight: 600;
  color: #334155;
  outline: none;
  cursor: pointer;
  appearance: none;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%2364748b' stroke-width='2.5'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' d='M19.5 8.25l-7.5 7.5-7.5-7.5'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 10px center;
  background-size: 12px;
}

.refresh-btn {
  width: 38px;
  height: 38px;
  border-radius: 10px;
  border: 1px solid #e2e8f0;
  background: #ffffff;
  color: #475569;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.15s;
}

.refresh-btn:hover {
  background: #f8fafc;
  color: #0f172a;
  border-color: #cbd5e1;
}

/* Error banner */
.error-alert {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  background: #fef2f2;
  border: 1px solid #fecaca;
  border-radius: 10px;
  color: #dc2626;
  font-size: 13.5px;
  font-weight: 500;
}

.retry-btn {
  padding: 4px 12px;
  border-radius: 6px;
  border: 1px solid #dc2626;
  background: transparent;
  color: #dc2626;
  font-weight: 600;
  cursor: pointer;
}

.retry-btn:hover {
  background: #dc2626;
  color: #ffffff;
}

/* Table Card Structure */
.table-card {
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 14px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.02);
  overflow: hidden;
}

.shadcn-table {
  width: 100%;
  border-collapse: collapse;
}

.table-header-root {
  background: #f8fafc;
}

.table-header-row {
  border-bottom: 1px solid #e2e8f0;
}

.th-cell {
  height: 44px;
  font-size: 11.5px;
  font-weight: 700;
  color: #475569;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  text-align: left;
  padding: 0 16px;
}

.table-body-row {
  border-bottom: 1px solid #f1f5f9;
  transition: background 0.15s ease;
}

.table-body-row:hover {
  background: #f8fafc;
}

.td-cell {
  padding: 12px 16px;
  vertical-align: middle;
}

.user-info-cell {
  display: flex;
  align-items: center;
  gap: 10px;
}

.user-avatar {
  width: 28px;
  height: 28px;
  border-radius: 6px;
  background: #f1f5f9;
  color: #475569;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid #e2e8f0;
}

.user-details {
  display: flex;
  flex-direction: column;
}

.user-name {
  font-size: 13.5px;
  font-weight: 600;
  color: #0f172a;
}

.user-email {
  font-size: 11px;
  color: #64748b;
}

.role-pill {
  display: inline-flex;
  font-size: 10px;
  font-weight: 700;
  padding: 2px 6px;
  border-radius: 999px;
  text-transform: uppercase;
}

.role-pill.employee {
  background: #eff6ff;
  color: #2563eb;
}

.role-pill.intern {
  background: #f5f3ff;
  color: #7c3aed;
}

.status-pill {
  display: inline-flex;
  font-size: 10.5px;
  font-weight: 700;
  padding: 2.5px 8px;
  border-radius: 999px;
  text-transform: uppercase;
}

.status-pill.present {
  background: #d1fae5;
  color: #065f46;
}

.status-pill.half\ day {
  background: #fef3c7;
  color: #92400e;
}

.status-pill.absent {
  background: #fee2e2;
  color: #991b1b;
}

.status-pill.clocked\ in {
  background: #dbeafe;
  color: #1e40af;
}

.status-pill.clocked\ out {
  background: #e2e8f0;
  color: #334155;
}

/* Loader */
.loader-wrap {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 5rem 2rem;
  gap: 12px;
}

.loader-text {
  font-size: 13.5px;
  font-weight: 500;
  color: #64748b;
}

.spin-icon {
  animation: spin 1s linear infinite;
}

/* Empty State */
.empty-wrap {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 4rem 2rem;
  gap: 8px;
}

.empty-icon {
  margin-bottom: 4px;
}

.empty-title {
  font-size: 14.5px;
  font-weight: 700;
  color: #334155;
  margin: 0;
}

.empty-desc {
  font-size: 12.5px;
  color: #64748b;
  margin: 0;
}

@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

@media (max-width: 640px) {
  .attendance-body {
    padding: 1rem 1rem 1.5rem;
    gap: 1rem;
  }
  .toolbar-section {
    flex-direction: column;
    align-items: stretch;
  }
  .search-box {
    max-width: 100%;
  }
  .widget-action-footer {
    flex-direction: column;
    align-items: stretch;
  }
  .clockout-btn {
    justify-content: center;
  }
}
</style>
