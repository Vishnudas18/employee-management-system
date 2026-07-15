<script setup lang="ts">
import { ref, computed, onMounted } from "vue";
import { useRouter } from "vue-router";
import PageWrapper from "@/layout/PageWrapper.vue";
import { toast } from "vue-sonner";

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
  Search,
  Plus,
  Trash2,
  Edit2,
  Mail,
  Building2,
  Filter,
  User,
  Loader2,
} from "lucide-vue-next";

import { internApi } from "@/services/api";
import authService from "@/services/authService";

const router = useRouter();
const currentUser = authService.getUser();
const role = currentUser?.role;
const canManage = computed(() => role === "Admin" || role === "HR");

// ── State variables ──────────────────────────────────────────────────────────
interface Intern {
  intern_id: number;
  name: string;
  email: string;
  phone?: string;
  salary_status?: 'Paid' | 'Unpaid';
  department_id?: number;
  department?: string;
}

const interns = ref<Intern[]>([]);
const isLoading = ref(true);
const isDeleting = ref<number | null>(null);
const errorMessage = ref("");
const searchQuery = ref("");
const selectedDepartment = ref("all");

// ── Fetch Employees ──────────────────────────────────────────────────────────
async function fetchInterns() {
  isLoading.value = true;
  errorMessage.value = "";
  try {
    const response = await internApi.getAll();
    interns.value = response.data || [];
  } catch (error) {
    console.error("Failed to load interns:", error);
    errorMessage.value = "Unable to retrieve intern data. Please try again later.";
  } finally {
    isLoading.value = false;
  }
}

function handleDelete(id: number) {
  toast.warning("Confirm Deletion", {
    description: "Are you sure you want to delete this intern?",
    action: {
      label: "Delete",
      onClick: async () => {
        isDeleting.value = id;
        try {
          await internApi.remove(id);
          interns.value = interns.value.filter(intern => intern.intern_id !== id);
          toast.success("Intern profile deleted successfully.");
        } catch (error) {
          console.error("Failed to delete intern:", error);
          toast.error("Could not remove intern. Please try again.");
        } finally {
          isDeleting.value = null;
        }
      }
    }
  });
}

onMounted(() => {
  fetchInterns();
});

// ── Filter and Search Logic ──────────────────────────────────────────────────
const filteredInterns = computed(() => {
  return interns.value.filter((intern) => {
    const name = (intern.name || "").toLowerCase();
    const email = (intern.email || "").toLowerCase();
    const dept = (intern.department || "").toLowerCase();
    const matchesSearch =
      name.includes(searchQuery.value.toLowerCase()) ||
      email.includes(searchQuery.value.toLowerCase()) ||
      dept.includes(searchQuery.value.toLowerCase());

    const matchesDept =
      selectedDepartment.value === "all" ||
      dept === selectedDepartment.value.toLowerCase();

    return matchesSearch && matchesDept;
  });
});

// Get unique departments for the dropdown filter
const departmentOptions = computed(() => {
  const depts = new Set<string>();
  interns.value.forEach(intern => {
    if (intern.department) depts.add(intern.department);
  });
  return Array.from(depts);
});

// Export CSV handler
function handleExportCsv() {
  if (filteredInterns.value.length === 0) return;
  const headers = ["ID", "Name", "Email", "Department", "Status"];
  const rows = filteredInterns.value.map(intern => [
    intern.intern_id,
    intern.name,
    intern.email,
    intern.department || "N/A",
    "Active"
  ]);

  const csvContent = [headers.join(","), ...rows.map(e => e.join(","))].join("\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = Object.assign(document.createElement("a"), {
    href: url,
    download: `workforce_interns_${new Date().toISOString().split("T")[0]}.csv`
  });
  link.click();
  URL.revokeObjectURL(url);
}
</script>

<template>
  <PageWrapper
    title="Interns"
    subtitle="Manage intern directory and records"
    @export-csv="handleExportCsv"
  >

        <!-- Main Body -->
        <main class="interns-body">
          <!-- Toolbar (Search & Filter) -->
          <div class="toolbar-section">
            <div class="search-box">
              <Search :size="16" class="search-icon" />
              <input
                v-model="searchQuery"
                type="text"
                placeholder="Search by name, email, role or department..."
                class="search-input"
              />
            </div>
            
            <div class="filter-controls">
              <div class="select-wrap">
                <Filter :size="14" class="filter-icon" />
                <select v-model="selectedDepartment" class="filter-select">
                  <option value="all">All Departments</option>
                  <option v-for="dept in departmentOptions" :key="dept" :value="dept">
                    {{ dept }}
                  </option>
                </select>
              </div>

              <button v-if="canManage" class="add-btn" @click="router.push('/interns/add')">
                <Plus :size="16" stroke-width="2.5" />
                Add Intern
              </button>
            </div>
          </div>

          <!-- Error Alert -->
          <div v-if="errorMessage" class="error-alert">
            {{ errorMessage }}
            <button class="retry-btn" @click="fetchInterns">Try Again</button>
          </div>

          <!-- Table Container -->
          <div class="table-card">
            <!-- Loading Indicator -->
            <div v-if="isLoading" class="loader-wrap">
              <Loader2 :size="32" class="spin-icon" />
              <p class="loader-text">Loading intern directory...</p>
            </div>

            <!-- Main Table -->
            <Table v-else class="shadcn-table">
              <TableHeader class="table-header-root">
                <TableRow class="table-header-row">
                  <TableHead class="th-cell min-w-[200px]">Intern</TableHead>
                  <TableHead class="th-cell">Department</TableHead>
                  <TableHead class="th-cell">Payment</TableHead>
                  <TableHead v-if="canManage" class="th-cell text-right pr-6">Actions</TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                <TableRow
                  v-for="intern in filteredInterns"
                  :key="intern.intern_id"
                  class="table-body-row"
                >
                  <!-- Col 1: Avatar & Basic Info -->
                  <TableCell class="td-cell">
                    <div class="employee-info-cell">
                      <div class="emp-avatar">
                        <User :size="14" />
                      </div>
                      <div class="emp-meta">
                        <span class="emp-fullname">
                          {{ intern.name }}
                        </span>
                        <span class="emp-email">
                          <Mail :size="11" class="meta-icon" />
                          {{ intern.email }}
                        </span>
                      </div>
                    </div>
                  </TableCell>

                  <!-- Col 2: Department -->
                  <TableCell class="td-cell">
                    <div class="dept-badge">
                      <Building2 :size="11" class="meta-icon" />
                      {{ intern.department || "Unassigned" }}
                    </div>
                  </TableCell>

                  <!-- Col 4: Salary Payment Status -->
                  <TableCell class="td-cell">
                    <span :class="['status-pill', intern.salary_status === 'Paid' ? 'paid' : 'unpaid']">
                      {{ intern.salary_status || 'Unpaid' }}
                    </span>
                  </TableCell>

                  <!-- Col 5: Actions -->
                  <TableCell v-if="canManage" class="td-cell text-right pr-6">
                    <div class="actions-group">
                      <button
                        class="action-btn edit-btn"
                        title="Edit Intern Details"
                        @click="router.push(`/interns/edit/${intern.intern_id}`)"
                      >
                        <Edit2 :size="13" />
                      </button>
                      <button
                        class="action-btn delete-btn"
                        title="Remove Intern"
                        :disabled="isDeleting === intern.intern_id"
                        @click="handleDelete(intern.intern_id)"
                      >
                        <Loader2 v-if="isDeleting === intern.intern_id" :size="13" class="spin-icon" />
                        <Trash2 v-else :size="13" />
                      </button>
                    </div>
                  </TableCell>
                </TableRow>

                <!-- Empty State -->
                <TableEmpty v-if="filteredInterns.length === 0" :colspan="canManage ? 4 : 3" class="empty-state-cell">
                  <div class="empty-wrap">
                    <User :size="24" class="empty-icon" />
                    <h3 class="empty-title">No interns found</h3>
                    <p class="empty-desc">We couldn't find matches for your current query.</p>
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

/* Shell styling is now managed by PageWrapper.vue */

/* ── Main Body Container ─────────────────────────────────────────────────────── */
.interns-body {
  flex: 1;
  overflow-y: auto;
  padding: 1.5rem 1.75rem 2rem;
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
  scrollbar-width: thin;
  scrollbar-color: rgba(0, 0, 0, 0.15) transparent;
  background: #ffffff;
}

/* ── Toolbar (Search / Filters / Add Button) ─────────────────────────────────── */
.toolbar-section {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  flex-wrap: wrap;
}

.search-box {
  position: relative;
  flex: 1;
  min-width: 280px;
  max-width: 480px;
}

.search-icon {
  position: absolute;
  left: 12px;
  top: 50%;
  transform: translateY(-50%);
  color: #9ca3af;
  pointer-events: none;
}

.search-input {
  width: 100%;
  height: 38px;
  padding: 0 12px 0 36px;
  border-radius: 10px;
  border: 1px solid #e5e7eb;
  background: #f9fafb;
  font-family: 'Outfit', system-ui, sans-serif;
  font-size: 13.5px;
  color: #1f2937;
  outline: none;
  transition: all 0.2s ease;
}

.search-input:focus {
  border-color: #000000;
  background: #ffffff;
  box-shadow: 0 0 0 3px rgba(0, 0, 0, 0.05);
}

.filter-controls {
  display: flex;
  align-items: center;
  gap: 8px;
}

.select-wrap {
  position: relative;
  display: flex;
  align-items: center;
}

.filter-icon {
  position: absolute;
  left: 12px;
  color: #6b7280;
  pointer-events: none;
}

.filter-select {
  height: 38px;
  padding: 0 32px 0 32px;
  border-radius: 10px;
  border: 1px solid #e5e7eb;
  background: #f9fafb;
  font-family: 'Outfit', system-ui, sans-serif;
  font-size: 13.5px;
  color: #374151;
  outline: none;
  cursor: pointer;
  appearance: none;
  transition: all 0.2s ease;
}

.filter-select:focus {
  border-color: #000000;
  background: #ffffff;
  box-shadow: 0 0 0 3px rgba(0, 0, 0, 0.05);
}

/* Styled arrow for select dropdown */
.select-wrap::after {
  content: "▾";
  position: absolute;
  right: 12px;
  color: #6b7280;
  pointer-events: none;
  font-size: 12px;
}

.add-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  height: 38px;
  padding: 0 16px;
  border-radius: 10px;
  border: 1px solid #000000;
  background: #000000;
  color: #ffffff;
  font-family: 'Outfit', system-ui, sans-serif;
  font-size: 13.5px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.18s ease;
  outline: none;
  white-space: nowrap;
}

.add-btn:hover {
  background: #27272a;
  border-color: #27272a;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

/* ── Error message block ─────────────────────────────────────────────────────── */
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
  font-family: 'Outfit', sans-serif;
  font-size: 12px;
  transition: all 0.15s;
}

.retry-btn:hover {
  background: #dc2626;
  color: #ffffff;
}

/* ── Table Card/Container ─────────────────────────────────────────────────────── */
.table-card {
  background: #ffffff;
  border: 1px solid #e5e7eb;
  border-radius: 14px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.03);
  overflow: hidden;
}

/* ── Loading Animation Wrap ──────────────────────────────────────────────────── */
.loader-wrap {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 4.5rem 2rem;
  gap: 12px;
}

.spin-icon {
  animation: spin 1s linear infinite;
  color: #000000;
}

.loader-text {
  font-size: 14px;
  font-weight: 500;
  color: #6b7280;
}

/* ── shadcn-vue custom style wrappers ─────────────────────────────────────────── */
.shadcn-table {
  width: 100%;
  border-collapse: collapse;
}

.table-header-root {
  background: #f9fafb;
}

.table-header-row {
  border-bottom: 1px solid #e5e7eb;
}

.th-cell {
  height: 44px;
  font-size: 11.5px;
  font-weight: 700;
  color: #4b5563;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  text-align: left;
  padding: 0 16px;
}

.table-body-row {
  border-bottom: 1px solid #f3f4f6;
  transition: background 0.15s ease;
}

.table-body-row:hover {
  background: #f9fafb;
}

.td-cell {
  padding: 12px 16px;
  vertical-align: middle;
}

/* Employee cell layout */
.employee-info-cell {
  display: flex;
  align-items: center;
  gap: 12px;
}

.emp-avatar {
  width: 32px;
  height: 32px;
  border-radius: 8px;
  background: #f3f4f6;
  color: #374151;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  border: 1px solid #e5e7eb;
}

.emp-meta {
  display: flex;
  flex-direction: column;
}

.emp-fullname {
  font-size: 13.5px;
  font-weight: 600;
  color: #111827;
  line-height: 1.25;
}

.emp-email {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 11.5px;
  color: #6b7280;
  margin-top: 2px;
}

.meta-icon {
  flex-shrink: 0;
}

/* Badges and Wrappers */
.dept-badge {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  font-weight: 600;
  color: #374151;
}

.role-wrap {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 12.5px;
}

.status-pill {
  display: inline-flex;
  align-items: center;
  font-size: 11px;
  font-weight: 700;
  padding: 2.5px 8px;
  border-radius: 999px;
  text-transform: capitalize;
}

.status-pill.paid {
  background: #f0fdf4;
  color: #166534;
  border: 1px solid #bbf7d0;
}

.status-pill.unpaid {
  background: #fffbeb;
  color: #92400e;
  border: 1px solid #fde68a;
}

/* Actions */
.actions-group {
  display: inline-flex;
  align-items: center;
  justify-content: flex-end;
  gap: 6px;
}

.action-btn {
  width: 28px;
  height: 28px;
  border-radius: 8px;
  border: 1px solid #e5e7eb;
  background: #ffffff;
  color: #4b5563;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.15s ease;
  outline: none;
}

.action-btn:hover {
  background: #f9fafb;
}

.edit-btn:hover {
  color: #000000;
  border-color: #000000;
  background: rgba(0, 0, 0, 0.03);
}

.delete-btn:hover {
  color: #dc2626;
  border-color: #fca5a5;
  background: #fef2f2;
}

.action-btn:disabled {
  opacity: 0.5;
  pointer-events: none;
}

/* Empty State */
.empty-state-cell {
  padding: 4rem 1.5rem;
}

.empty-wrap {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
}

.empty-icon {
  color: #9ca3af;
  margin-bottom: 8px;
}

.empty-title {
  font-size: 14.5px;
  font-weight: 700;
  color: #1f2937;
  margin: 0;
}

.empty-desc {
  font-size: 12px;
  color: #6b7280;
  margin: 4px 0 0;
}

/* Spin Animation */
@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

/* ── Responsive Interns Media Queries ───────────────────────────────────────── */
@media (max-width: 640px) {
  .interns-body {
    padding: 1rem 1rem 1.5rem;
    gap: 1rem;
  }
  .toolbar-section {
    flex-direction: column;
    align-items: stretch;
    gap: 0.75rem;
  }
  .search-box {
    max-width: 100%;
    min-width: 100%;
  }
  .filter-controls {
    justify-content: space-between;
    width: 100%;
  }
  .select-wrap {
    flex: 1;
  }
  .filter-select {
    width: 100%;
  }
  .add-btn {
    flex-shrink: 0;
  }
}
</style>

