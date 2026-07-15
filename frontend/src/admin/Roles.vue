<script setup lang="ts">
import { ref, computed, onMounted } from "vue";
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar";
import AppSidebar from "@/layout/Sidebar.vue";
import AppHeader  from "@/layout/Header.vue";
import { toast } from "vue-sonner";
import { Shield, Plus, Search, Filter, Loader2, Calendar, ShieldCheck, ShieldAlert, Trash2 } from "lucide-vue-next";
import { roleApi } from "@/services/api";

interface RolePermission {
  id: number;
  role: string;
  description?: string;
  role_date?: string;
  can_view: boolean;
  can_add: boolean;
  can_create: boolean;
  can_edit: boolean;
  can_delete: boolean;
}

const permissions = ref<RolePermission[]>([]);
const isLoading = ref(true);
const isDeletingId = ref<number | null>(null);

// Search & Filter
const searchQuery = ref("");
const selectedRoleFilter = ref("all");

async function fetchPermissions() {
  isLoading.value = true;
  try {
    const response = await roleApi.getPermissions();
    permissions.value = response.data || [];
  } catch (error) {
    console.error("Failed to load permissions:", error);
    toast.error("Unable to load role security matrix.");
  } finally {
    isLoading.value = false;
  }
}

function handleDeleteCard(id: number) {
  toast.warning("Confirm Deletion", {
    description: "Are you sure you want to delete this role configuration?",
    action: {
      label: "Delete",
      onClick: async () => {
        isDeletingId.value = id;
        try {
          await roleApi.removePermission(id);
          permissions.value = permissions.value.filter(p => p.id !== id);
          toast.success("Role configuration deleted successfully.");
        } catch (error) {
          console.error("Failed to delete role permission card:", error);
          toast.error("Could not remove configuration.");
        } finally {
          isDeletingId.value = null;
        }
      }
    }
  });
}

const filteredPermissions = computed(() => {
  return permissions.value.filter(p => {
    const roleText = (roleNamesMap[p.role] || p.role).toLowerCase();
    const descText = (p.description || "").toLowerCase();
    const query = searchQuery.value.toLowerCase();

    const matchesSearch = roleText.includes(query) || descText.includes(query);
    const matchesFilter = selectedRoleFilter.value === "all" || p.role === selectedRoleFilter.value;

    return matchesSearch && matchesFilter;
  });
});

const roleNamesMap: Record<string, string> = {
  HR: "Human Resources",
  Mentor: "Technical Mentor",
  Intern: "Intern Student",
  Employee: "Standard Employee"
};

function formatDate(dateStr?: string): string {
  if (!dateStr) return "N/A";
  const date = new Date(dateStr);
  return date.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true
  });
}

onMounted(() => {
  fetchPermissions();
});
</script>

<template>
  <SidebarProvider>
    <div class="roles-shell">
      <AppSidebar />
      <SidebarInset class="roles-inset">
        <AppHeader title="Roles & Security" subtitle="Configure Role-Based Access Control (RBAC) rules" />

        <main class="roles-body">
          <div class="roles-container">
            
            <!-- Toolbar section -->
            <div class="toolbar-section">
              <div class="search-box">
                <Search :size="16" class="search-icon" />
                <input
                  v-model="searchQuery"
                  type="text"
                  placeholder="Search by role or description..."
                  class="search-input"
                />
              </div>
              
              <div class="filter-controls">
                <div class="select-wrap">
                  <Filter :size="14" class="filter-icon" />
                  <select v-model="selectedRoleFilter" class="filter-select">
                    <option value="all">All Roles</option>
                    <option value="HR">HR Only</option>
                    <option value="Mentor">Mentor Only</option>
                    <option value="Intern">Intern Only</option>
                    <option value="Employee">Employee Only</option>
                  </select>
                </div>

                <router-link to="/roles/add" class="add-btn">
                  <Plus :size="16" stroke-width="2.5" />
                  Add Role
                </router-link>
              </div>
            </div>

            <!-- Loading Indicator -->
            <div v-if="isLoading" class="loader-wrap">
              <Loader2 :size="32" class="spin-icon text-slate-400" />
              <p class="loader-text">Loading authorization cards...</p>
            </div>

            <!-- Empty State / Blank list page -->
            <div v-else-if="filteredPermissions.length === 0" class="empty-state">
              <div class="empty-illustration">
                <Shield :size="48" class="text-slate-200" />
              </div>
              <h3 class="empty-title">No role configurations found</h3>
              <p class="empty-desc">
                {{ searchQuery || selectedRoleFilter !== 'all' ? "Try refining your search query or role filter." : "Create your first role configuration card to set up access permissions." }}
              </p>
              <router-link v-if="!searchQuery && selectedRoleFilter === 'all'" to="/roles/add" class="empty-add-btn">
                <Plus :size="16" stroke-width="2.5" />
                Add Your First Role
              </router-link>
            </div>

            <!-- Cards Grid view -->
            <div v-else class="roles-grid">
              <div 
                v-for="perm in filteredPermissions" 
                :key="perm.id" 
                class="role-card"
                :class="{ 'is-deleting': isDeletingId === perm.id }"
              >
                
                <!-- Header -->
                <div class="card-header">
                  <div class="header-left">
                    <span class="role-badge">{{ perm.role }}</span>
                    <h3 class="role-title">{{ roleNamesMap[perm.role] || perm.role }}</h3>
                  </div>
                  <button 
                    class="delete-card-btn" 
                    title="Delete Card"
                    :disabled="isDeletingId !== null"
                    @click="handleDeleteCard(perm.id)"
                  >
                    <Loader2 v-if="isDeletingId === perm.id" :size="14" class="spin-icon" />
                    <Trash2 v-else :size="14" />
                  </button>
                </div>

                <!-- Description -->
                <p class="role-desc">
                  {{ perm.description || "No description provided." }}
                </p>

                <!-- Date & Time info -->
                <div class="date-info">
                  <Calendar :size="12" class="date-icon" />
                  <span class="date-text">{{ formatDate(perm.role_date) }}</span>
                </div>

                <!-- Access Status Badges -->
                <div class="permissions-badges">
                  <span class="badge-label">Active Permissions:</span>
                  <div class="badges-wrap">
                    
                    <!-- View Badge -->
                    <span class="perm-badge" :class="perm.can_view ? 'enabled' : 'disabled'">
                      <ShieldCheck v-if="perm.can_view" :size="11" />
                      <ShieldAlert v-else :size="11" />
                      View
                    </span>

                    <!-- Add Badge -->
                    <span class="perm-badge" :class="perm.can_add ? 'enabled' : 'disabled'">
                      <ShieldCheck v-if="perm.can_add" :size="11" />
                      <ShieldAlert v-else :size="11" />
                      Add
                    </span>

                    <!-- Create Badge -->
                    <span class="perm-badge" :class="perm.can_create ? 'enabled' : 'disabled'">
                      <ShieldCheck v-if="perm.can_create" :size="11" />
                      <ShieldAlert v-else :size="11" />
                      Create
                    </span>

                    <!-- Edit Badge -->
                    <span class="perm-badge" :class="perm.can_edit ? 'enabled' : 'disabled'">
                      <ShieldCheck v-if="perm.can_edit" :size="11" />
                      <ShieldAlert v-else :size="11" />
                      Edit
                    </span>

                    <!-- Delete Badge -->
                    <span class="perm-badge" :class="perm.can_delete ? 'enabled' : 'disabled'">
                      <ShieldCheck v-if="perm.can_delete" :size="11" />
                      <ShieldAlert v-else :size="11" />
                      Delete
                    </span>

                  </div>
                </div>

              </div>
            </div>

          </div>
        </main>
      </SidebarInset>
    </div>
  </SidebarProvider>
</template>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&display=swap');

.roles-shell {
  display: flex;
  height: 100vh;
  width: 100vw;
  overflow: hidden;
  background: #ffffff;
  font-family: 'Outfit', system-ui, sans-serif;
}

.roles-inset {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;
  overflow: hidden;
}

.roles-body {
  flex: 1;
  overflow-y: auto;
  padding: 1.5rem 1.75rem 2rem;
  background: #fbfbfc;
}

.roles-container {
  max-width: 1024px;
  width: 100%;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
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
  max-width: 420px;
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

.add-btn {
  height: 38px;
  border-radius: 10px;
  font-size: 13px;
  font-weight: 600;
  padding: 0 16px;
  background: #000000;
  color: #ffffff;
  border: none;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  text-decoration: none;
  cursor: pointer;
  transition: opacity 0.15s ease;
}

.add-btn:hover {
  opacity: 0.9;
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

/* Empty State / Blank page design */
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
  margin: 0 0 1.5rem;
}

.empty-add-btn {
  height: 38px;
  border-radius: 10px;
  font-size: 13px;
  font-weight: 600;
  padding: 0 16px;
  background: #000000;
  color: #ffffff;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  text-decoration: none;
  transition: opacity 0.15s ease;
}

.empty-add-btn:hover {
  opacity: 0.9;
}

/* Grid layout of Cards */
.roles-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 1.5rem;
}

.role-card {
  background: #ffffff;
  border: 1px solid rgba(0, 0, 0, 0.08);
  border-radius: 20px;
  padding: 1.5rem;
  display: flex;
  flex-direction: column;
  gap: 1rem;
  transition: all 0.2s ease-in-out;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.015);
  position: relative;
}

.role-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.04);
}

.role-card.is-deleting {
  opacity: 0.5;
  pointer-events: none;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
}

.header-left {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.role-badge {
  display: inline-flex;
  font-size: 10px;
  font-weight: 700;
  color: #000000;
  background: rgba(0, 0, 0, 0.05);
  padding: 2px 8px;
  border-radius: 6px;
  width: fit-content;
  letter-spacing: 0.05em;
}

.role-title {
  font-size: 16px;
  font-weight: 700;
  color: #0f172a;
  margin: 0;
}

.delete-card-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border-radius: 8px;
  border: none;
  background: transparent;
  color: #94a3b8;
  cursor: pointer;
  transition: all 0.15s ease;
}

.delete-card-btn:hover {
  color: #ef4444;
  background: #fef2f2;
}

.role-desc {
  font-size: 12.5px;
  color: #475569;
  line-height: 1.5;
  margin: 0;
  min-height: 38px;
}

/* Date info */
.date-info {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 11.5px;
  color: #94a3b8;
}

.date-icon {
  color: #94a3b8;
}

/* Permissions layout */
.permissions-badges {
  display: flex;
  flex-direction: column;
  gap: 8px;
  border-top: 1px dashed rgba(0, 0, 0, 0.06);
  padding-top: 12px;
}

.badge-label {
  font-size: 11px;
  font-weight: 600;
  color: #64748b;
  text-transform: uppercase;
  letter-spacing: 0.03em;
}

.badges-wrap {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.perm-badge {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 11px;
  font-weight: 600;
  padding: 3px 8px;
  border-radius: 8px;
  border: 1px solid transparent;
}

.perm-badge.enabled {
  background: #f0fdf4;
  border-color: #bbf7d0;
  color: #15803d;
}

.perm-badge.disabled {
  background: #f8fafc;
  border-color: #e2e8f0;
  color: #94a3b8;
  text-decoration: line-through;
  opacity: 0.7;
}
</style>
