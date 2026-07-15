<script setup lang="ts">
import { ref, computed, onMounted } from "vue";
import PageWrapper from "@/layout/PageWrapper.vue";
import { toast } from "vue-sonner";
import { 
  FileText, 
  Search, 
  Filter, 
  Loader2, 
  RefreshCw, 
  Calendar, 
  User,
  Activity
} from "lucide-vue-next";
import { auditApi } from "@/services/api";

interface AuditLog {
  id: number;
  user_id?: number;
  email?: string;
  role?: string;
  action: string;
  details?: string;
  created_at: string;
}

const logs = ref<AuditLog[]>([]);
const isLoading = ref(true);
const isRefreshing = ref(false);

// Search & Filter state
const searchQuery = ref("");
const selectedRoleFilter = ref("all");
const selectedActionFilter = ref("all");

async function fetchLogs(silent = false) {
  if (!silent) isLoading.value = true;
  else isRefreshing.value = true;

  try {
    const response = await auditApi.getLogs();
    logs.value = response.data || [];
  } catch (error) {
    console.error("Failed to load audit logs:", error);
    toast.error("Unable to load system audit logs.");
  } finally {
    isLoading.value = false;
    isRefreshing.value = false;
  }
}

const filteredLogs = computed(() => {
  return logs.value.filter(log => {
    const actionText = log.action.toLowerCase();
    const detailsText = (log.details || "").toLowerCase();
    const emailText = (log.email || "").toLowerCase();
    const query = searchQuery.value.toLowerCase();

    const matchesSearch = 
      actionText.includes(query) || 
      detailsText.includes(query) || 
      emailText.includes(query);

    const matchesRole = 
      selectedRoleFilter.value === "all" || 
      log.role === selectedRoleFilter.value;

    const matchesActionType = 
      selectedActionFilter.value === "all" || 
      log.action.toLowerCase().includes(selectedActionFilter.value.toLowerCase());

    return matchesSearch && matchesRole && matchesActionType;
  });
});

// Extract unique actions to build filter options
const uniqueActionTypes = computed(() => {
  const types = new Set<string>();
  logs.value.forEach(log => {
    // Take the first word of the action, e.g. "Create", "Delete"
    const word = log.action.split(" ")[0];
    if (word) types.add(word);
  });
  return Array.from(types);
});

function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
    hour12: true
  });
}

function getRoleBadgeClass(role?: string): string {
  switch (role) {
    case "Admin": return "role-admin";
    case "HR": return "role-hr";
    case "Mentor": return "role-mentor";
    case "Intern": return "role-intern";
    default: return "role-system";
  }
}

function getActionIconClass(action: string): string {
  const act = action.toLowerCase();
  if (act.includes("create") || act.includes("onboard")) return "action-create";
  if (act.includes("delete") || act.includes("remove")) return "action-delete";
  if (act.includes("update") || act.includes("change")) return "action-update";
  if (act.includes("login")) return "action-login";
  return "action-other";
}

onMounted(() => {
  fetchLogs();
});
</script>

<template>
  <PageWrapper title="System Audit Logs" subtitle="Monitor all administrative, moderator, and user activities in real time">
    <main class="audit-body">
      <div class="audit-container">
            
            <!-- Information Banner -->
            <div class="callout-card">
              <div class="callout-icon">
                <FileText :size="20" />
              </div>
              <div class="callout-content">
                <h3 class="callout-title">Security &amp; Audit Tracking</h3>
                <p class="callout-desc">
                  This log tracks operations performed across login gateways, profile handlers, 
                  attendance logging, and system role updates. Logs are immutable and ordered by execution time.
                </p>
              </div>
            </div>

            <!-- Toolbar section -->
            <div class="toolbar-section">
              <div class="search-box">
                <Search :size="16" class="search-icon" />
                <input
                  v-model="searchQuery"
                  type="text"
                  placeholder="Search logs by action, user email or details..."
                  class="search-input"
                />
              </div>
              
              <div class="filter-controls">
                
                <!-- Role Filter -->
                <div class="select-wrap">
                  <Filter :size="14" class="filter-icon" />
                  <select v-model="selectedRoleFilter" class="filter-select">
                    <option value="all">All Roles</option>
                    <option value="Admin">Admin</option>
                    <option value="HR">HR</option>
                    <option value="Mentor">Mentor</option>
                    <option value="Intern">Intern</option>
                  </select>
                </div>

                <!-- Action Type Filter -->
                <div class="select-wrap">
                  <Activity :size="14" class="filter-icon" />
                  <select v-model="selectedActionFilter" class="filter-select">
                    <option value="all">All Action Types</option>
                    <option v-for="type in uniqueActionTypes" :key="type" :value="type">
                      {{ type }}
                    </option>
                  </select>
                </div>

                <!-- Refresh Button -->
                <button 
                  class="refresh-btn" 
                  @click="fetchLogs(true)" 
                  :disabled="isLoading || isRefreshing"
                  title="Refresh Logs"
                >
                  <RefreshCw :size="15" :class="{ 'spin-icon': isRefreshing }" />
                </button>

              </div>
            </div>

            <!-- Loading Indicator -->
            <div v-if="isLoading" class="loader-wrap">
              <Loader2 :size="32" class="spin-icon text-slate-400" />
              <p class="loader-text">Loading audit logs database...</p>
            </div>

            <!-- Empty State -->
            <div v-else-if="filteredLogs.length === 0" class="empty-state">
              <div class="empty-illustration">
                <FileText :size="48" class="text-slate-200" />
              </div>
              <h3 class="empty-title">No audit records match</h3>
              <p class="empty-desc">
                {{ searchQuery || selectedRoleFilter !== 'all' || selectedActionFilter !== 'all' ? "Try refining your search terms or filters." : "System activity log is currently empty." }}
              </p>
            </div>

            <!-- Logs Table -->
            <div v-else class="table-card">
              <div class="table-scroll">
                <table class="audit-table">
                  <thead>
                    <tr>
                      <th class="col-time">Date &amp; Time</th>
                      <th class="col-actor">Actor</th>
                      <th class="col-action">Operation</th>
                      <th class="col-details">Details</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="log in filteredLogs" :key="log.id" class="table-row">
                      <!-- Date & Time -->
                      <td class="col-time">
                        <div class="time-wrap">
                          <Calendar :size="13" class="text-slate-400" />
                          <span class="time-text">{{ formatDate(log.created_at) }}</span>
                        </div>
                      </td>

                      <!-- Actor (email + role badge) -->
                      <td class="col-actor">
                        <div class="actor-wrap">
                          <div class="actor-icon">
                            <User :size="12" />
                          </div>
                          <div class="actor-meta">
                            <span class="actor-email">{{ log.email || "System" }}</span>
                            <span class="role-badge" :class="getRoleBadgeClass(log.role)">
                              {{ log.role || "SYSTEM" }}
                            </span>
                          </div>
                        </div>
                      </td>

                      <!-- Action Name -->
                      <td class="col-action">
                        <div class="action-wrap">
                          <span class="action-indicator" :class="getActionIconClass(log.action)"></span>
                          <span class="action-text">{{ log.action }}</span>
                        </div>
                      </td>

                      <!-- Details -->
                      <td class="col-details">
                        <span class="details-text">{{ log.details || "—" }}</span>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
              
              <div class="table-footer">
                <p class="footer-text">Showing {{ filteredLogs.length }} of {{ logs.length }} logs found</p>
              </div>
            </div>

          </div>
        </main>
  </PageWrapper>
</template>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&display=swap');

.audit-shell {
  display: flex;
  height: 100vh;
  width: 100vw;
  overflow: hidden;
  background: #ffffff;
  font-family: 'Outfit', system-ui, sans-serif;
}

.audit-inset {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;
  overflow: hidden;
}

.audit-body {
  flex: 1;
  overflow-y: auto;
  padding: 1.5rem 1.75rem 2rem;
  background: #fbfbfc;
}

.audit-container {
  max-width: 1100px;
  width: 100%;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

/* Callout Banner */
.callout-card {
  display: flex;
  gap: 12px;
  background: rgba(0, 0, 0, 0.02);
  border: 1px solid rgba(0, 0, 0, 0.06);
  border-radius: 16px;
  padding: 1.25rem;
  align-items: flex-start;
}

.callout-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border-radius: 10px;
  background: #000000;
  color: #ffffff;
  flex-shrink: 0;
}

.callout-title {
  font-size: 14.5px;
  font-weight: 700;
  color: #1e293b;
  margin: 0 0 4px;
}

.callout-desc {
  font-size: 13px;
  color: #64748b;
  line-height: 1.5;
  margin: 0;
}

/* Toolbar styling */
.toolbar-section {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1.25rem;
  background: #ffffff;
  border: 1px solid rgba(0, 0, 0, 0.05);
  border-radius: 16px;
  padding: 12px 16px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.01);
}

.search-box {
  position: relative;
  display: flex;
  align-items: center;
  flex: 1;
  max-width: 460px;
}

.search-icon {
  position: absolute;
  left: 12px;
  color: #94a3b8;
  pointer-events: none;
}

.search-input {
  width: 100%;
  height: 38px;
  padding: 0 12px 0 36px;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  font-size: 13px;
  color: #1e293b;
  background: #ffffff;
  transition: all 0.15s ease-in-out;
}

.search-input:focus {
  border-color: #0f172a;
  outline: none;
}

.filter-controls {
  display: flex;
  align-items: center;
  gap: 10px;
}

.select-wrap {
  position: relative;
  display: flex;
  align-items: center;
}

.filter-icon {
  position: absolute;
  left: 12px;
  color: #94a3b8;
  pointer-events: none;
}

.filter-select {
  height: 38px;
  padding: 0 32px 0 34px;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  font-size: 13px;
  font-family: inherit;
  color: #475569;
  background-color: #ffffff;
  appearance: none;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%2394a3b8' stroke-width='2.5'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' d='M19.5 8.25l-7.5 7.5-7.5-7.5'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: calc(100% - 12px) center;
  background-size: 12px;
  cursor: pointer;
  transition: border-color 0.15s ease;
}

.filter-select:focus {
  border-color: #0f172a;
  outline: none;
}

.refresh-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 38px;
  height: 38px;
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  color: #64748b;
  cursor: pointer;
  transition: all 0.15s ease;
}

.refresh-btn:hover {
  background: #f8fafc;
  color: #0f172a;
  border-color: #cbd5e1;
}

/* Loader */
.loader-wrap {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 6rem 2rem;
  gap: 12px;
}

.spin-icon {
  animation: spin 1s linear infinite;
}

@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

.loader-text {
  font-size: 13.5px;
  font-weight: 500;
  color: #64748b;
}

/* Empty State */
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  background: #ffffff;
  border: 1px solid rgba(0, 0, 0, 0.05);
  border-radius: 20px;
  padding: 6rem 2rem;
  box-shadow: 0 4px 25px rgba(0, 0, 0, 0.015);
}

.empty-illustration {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 96px;
  height: 96px;
  border-radius: 50%;
  background: #f8fafc;
  border: 1px dashed #cbd5e1;
  margin-bottom: 1.5rem;
}

.empty-title {
  font-size: 16px;
  font-weight: 700;
  color: #0f172a;
  margin: 0 0 8px;
}

.empty-desc {
  font-size: 13px;
  color: #64748b;
  max-width: 380px;
  line-height: 1.5;
  margin: 0;
}

/* Table Card styling */
.table-card {
  background: #ffffff;
  border: 1px solid rgba(0, 0, 0, 0.08);
  border-radius: 20px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.015);
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.table-scroll {
  overflow-x: auto;
}

.audit-table {
  width: 100%;
  border-collapse: collapse;
  text-align: left;
}

.audit-table th {
  background: #f8fafc;
  padding: 14px 18px;
  font-size: 12px;
  font-weight: 700;
  color: #64748b;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  border-bottom: 1px solid #f1f5f9;
}

.audit-table td {
  padding: 14px 18px;
  border-bottom: 1px solid #f1f5f9;
  vertical-align: middle;
}

.table-row {
  transition: background 0.15s ease;
}

.table-row:hover {
  background: #f8fafc;
}

/* Columns widths & styles */
.col-time {
  white-space: nowrap;
}

.time-wrap {
  display: flex;
  align-items: center;
  gap: 8px;
}

.time-text {
  font-size: 12.5px;
  color: #475569;
  font-variant-numeric: tabular-nums;
}

.col-actor {
  min-width: 220px;
}

.actor-wrap {
  display: flex;
  align-items: center;
  gap: 10px;
}

.actor-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 26px;
  height: 26px;
  border-radius: 8px;
  background: rgba(0, 0, 0, 0.04);
  color: #64748b;
  flex-shrink: 0;
}

.actor-meta {
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.actor-email {
  font-size: 13px;
  font-weight: 600;
  color: #1e293b;
}

.role-badge {
  display: inline-flex;
  font-size: 9.5px;
  font-weight: 700;
  padding: 1px 6px;
  border-radius: 5px;
  width: fit-content;
  letter-spacing: 0.03em;
}

.role-admin { background: #fef2f2; color: #b91c1c; border: 1px solid #fee2e2; }
.role-hr { background: #eff6ff; color: #1d4ed8; border: 1px solid #dbeafe; }
.role-mentor { background: #f0fdf4; color: #15803d; border: 1px solid #dcfce7; }
.role-intern { background: #fdf6b2; color: #723b13; border: 1px solid #fde8a8; }
.role-system { background: #f1f5f9; color: #475569; border: 1px solid #e2e8f0; }

.col-action {
  white-space: nowrap;
}

.action-wrap {
  display: flex;
  align-items: center;
  gap: 8px;
}

.action-indicator {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  flex-shrink: 0;
}

.action-create { background-color: #22c55e; }
.action-delete { background-color: #ef4444; }
.action-update { background-color: #3b82f6; }
.action-login { background-color: #a855f7; }
.action-other { background-color: #64748b; }

.action-text {
  font-size: 13px;
  font-weight: 600;
  color: #0f172a;
}

.col-details {
  min-width: 280px;
}

.details-text {
  font-size: 13px;
  color: #64748b;
  line-height: 1.4;
}

/* Footer */
.table-footer {
  padding: 12px 18px;
  background: #f8fafc;
  border-top: 1px solid #f1f5f9;
}

.footer-text {
  font-size: 12px;
  color: #64748b;
  margin: 0;
}
</style>
