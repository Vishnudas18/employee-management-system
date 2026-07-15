<script setup lang="ts">
import { ref, computed, onMounted } from "vue";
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

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

import {
  Search,
  Plus,
  Trash2,
  Edit2,
  Mail,
  User,
  Lock,
  X,
  Loader2,
} from "lucide-vue-next";

import { hrApi } from "@/services/api";

// ── State variables ──────────────────────────────────────────────────────────
interface HRUser {
  user_id: number;
  full_name: string;
  email: string;
  role: string;
}

const hrs = ref<HRUser[]>([]);
const isLoading = ref(true);
const errorMessage = ref("");
const searchQuery = ref("");

// Form modal state
const isModalOpen = ref(false);
const isEditing = ref(false);
const currentHrId = ref<number | null>(null);

// Form fields
const name = ref("");
const email = ref("");
const password = ref("");
const formSubmitting = ref(false);
const formError = ref("");

const nameError = ref("");
const emailError = ref("");
const passwordError = ref("");

// ── Fetch HR List ────────────────────────────────────────────────────────────
async function fetchHrs() {
  isLoading.value = true;
  errorMessage.value = "";
  try {
    const response = await hrApi.getAll();
    hrs.value = response.data || [];
  } catch (error) {
    console.error("Failed to load HR team:", error);
    errorMessage.value = "Unable to retrieve HR directories. Please try again later.";
  } finally {
    isLoading.value = false;
  }
}

onMounted(() => {
  fetchHrs();
});

// ── Search Logic ─────────────────────────────────────────────────────────────
const filteredHrs = computed(() => {
  return hrs.value.filter((user) => {
    const nameMatch = (user.full_name || "").toLowerCase().includes(searchQuery.value.toLowerCase());
    const emailMatch = (user.email || "").toLowerCase().includes(searchQuery.value.toLowerCase());
    return nameMatch || emailMatch;
  });
});

// ── Modal Form Controls ──────────────────────────────────────────────────────
function openAddModal() {
  isEditing.value = false;
  currentHrId.value = null;
  name.value = "";
  email.value = "";
  password.value = "";
  clearErrors();
  isModalOpen.value = true;
}

function openEditModal(user: HRUser) {
  isEditing.value = true;
  currentHrId.value = user.user_id;
  name.value = user.full_name;
  email.value = user.email;
  password.value = ""; // optional update
  clearErrors();
  isModalOpen.value = true;
}

function closeModal() {
  isModalOpen.value = false;
  clearErrors();
}

function clearErrors() {
  formError.value = "";
  nameError.value = "";
  emailError.value = "";
  passwordError.value = "";
}

// ── Form Validation ──────────────────────────────────────────────────────────
function validateForm() {
  let isValid = true;
  clearErrors();

  if (!name.value.trim()) {
    nameError.value = "Full Name is required.";
    isValid = false;
  }

  if (!email.value.trim()) {
    emailError.value = "Email address is required.";
    isValid = false;
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value)) {
    emailError.value = "Enter a valid email address.";
    isValid = false;
  }

  // Password only required during profile creation
  if (!isEditing.value) {
    if (!password.value) {
      passwordError.value = "Password is required.";
      isValid = false;
    } else if (password.value.length < 6) {
      passwordError.value = "Password must be at least 6 characters.";
      isValid = false;
    }
  } else if (password.value && password.value.length < 6) {
    passwordError.value = "Password must be at least 6 characters.";
    isValid = false;
  }

  return isValid;
}

// ── Save Form (Create / Update) ──────────────────────────────────────────────
async function handleSave() {
  if (!validateForm()) return;

  formSubmitting.value = true;
  formError.value = "";

  try {
    const payload = {
      name: name.value.trim(),
      email: email.value.trim(),
      password: password.value || undefined,
    };

    if (isEditing.value && currentHrId.value !== null) {
      const response = await hrApi.update(currentHrId.value, payload);
      // Sync local state
      const idx = hrs.value.findIndex(h => h.user_id === currentHrId.value);
      if (idx !== -1 && response.data) {
        hrs.value[idx] = response.data;
      }
    } else {
      const response = await hrApi.create(payload);
      if (response.data) {
        hrs.value.push(response.data);
      }
    }
    closeModal();
  } catch (error: any) {
    console.error("Save failure:", error);
    formError.value = error.response?.data?.message || "Failed to save records.";
  } finally {
    formSubmitting.value = false;
  }
}

// ── Delete HR user ───────────────────────────────────────────────────────────
function handleDelete(id: number) {
  toast.warning("Confirm Deletion", {
    description: "Are you sure you want to delete this HR profile?",
    action: {
      label: "Delete",
      onClick: async () => {
        try {
          await hrApi.remove(id);
          hrs.value = hrs.value.filter(h => h.user_id !== id);
          toast.success("HR profile deleted successfully.");
        } catch (error) {
          console.error("Delete failure:", error);
          toast.error("Could not remove HR manager. Please try again.");
        }
      }
    }
  });
}
</script>

<template>
  <PageWrapper
    title="HR Management"
    subtitle="Manage system operators and HR credentials"
  >

        <!-- Main Body -->
        <main class="hr-body">
          <!-- Toolbar -->
          <div class="toolbar-section">
            <div class="search-box">
              <Search :size="16" class="search-icon" />
              <input
                v-model="searchQuery"
                type="text"
                placeholder="Search HR administrators..."
                class="search-input"
              />
            </div>
            
            <button class="add-btn" @click="openAddModal">
              <Plus :size="16" stroke-width="2.5" />
              Add HR Account
            </button>
          </div>

          <!-- Error alert -->
          <div v-if="errorMessage" class="error-alert">
            {{ errorMessage }}
            <button class="retry-btn" @click="fetchHrs">Retry</button>
          </div>

          <!-- Table Container -->
          <div class="table-card">
            <!-- Loading -->
            <div v-if="isLoading" class="loader-wrap">
              <Loader2 :size="32" class="spin-icon" />
              <p class="loader-text">Loading HR team profiles...</p>
            </div>

            <!-- Table -->
            <Table v-else class="shadcn-table">
              <TableHeader class="table-header-root">
                <TableRow class="table-header-row">
                  <TableHead class="th-cell min-w-[200px]">Full Name</TableHead>
                  <TableHead class="th-cell">Email Address</TableHead>
                  <TableHead class="th-cell">System Role</TableHead>
                  <TableHead class="th-cell text-right pr-6">Actions</TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                <TableRow
                  v-for="user in filteredHrs"
                  :key="user.user_id"
                  class="table-body-row"
                >
                  <!-- Name -->
                  <TableCell class="td-cell">
                    <div class="user-info-cell">
                      <div class="user-avatar">
                        <User :size="14" />
                      </div>
                      <span class="user-fullname">{{ user.full_name }}</span>
                    </div>
                  </TableCell>

                  <!-- Email -->
                  <TableCell class="td-cell font-medium text-slate-700">
                    <div class="email-wrap">
                      <Mail :size="11" class="meta-icon" />
                      {{ user.email }}
                    </div>
                  </TableCell>

                  <!-- Role -->
                  <TableCell class="td-cell">
                    <span class="role-pill">
                      {{ user.role }}
                    </span>
                  </TableCell>

                  <!-- Actions -->
                  <TableCell class="td-cell text-right pr-6">
                    <div class="actions-group">
                      <button
                        class="action-btn edit-btn"
                        title="Edit HR Details"
                        @click="openEditModal(user)"
                      >
                        <Edit2 :size="13" />
                      </button>
                      <button
                        class="action-btn delete-btn"
                        title="Remove HR Account"
                        @click="handleDelete(user.user_id)"
                      >
                        <Trash2 :size="13" />
                      </button>
                    </div>
                  </TableCell>
                </TableRow>

                <!-- Empty State -->
                <TableEmpty v-if="filteredHrs.length === 0" :colspan="4" class="empty-state-cell">
                  <div class="empty-wrap">
                    <User :size="24" class="empty-icon" />
                    <h3 class="empty-title">No HR accounts found</h3>
                    <p class="empty-desc">No accounts match the current query filter.</p>
                  </div>
                </TableEmpty>
              </TableBody>
            </Table>
          </div>
        </main>

      <!-- ── Dynamic Slide-over Form Modal Overlay ────────────────────────────── -->
      <Transition name="fade">
        <div v-if="isModalOpen" class="modal-overlay" @click.self="closeModal">
          <div class="modal-card">
            <div class="modal-header">
              <h2 class="modal-title">
                {{ isEditing ? 'Edit HR Details' : 'Add HR Account' }}
              </h2>
              <button class="close-btn" @click="closeModal" title="Close Panel">
                <X :size="16" />
              </button>
            </div>

            <form @submit.prevent="handleSave" class="modal-form">
              <!-- General Alert -->
              <div v-if="formError" class="form-error-alert">
                {{ formError }}
              </div>

              <!-- Name Field -->
              <div class="form-field">
                <Label for="modal-name" class="field-label">Full Name <span class="required">*</span></Label>
                <Input
                  id="modal-name"
                  v-model="name"
                  type="text"
                  placeholder="e.g. Sarah Connor"
                  class="form-input"
                  :class="{ 'border-destructive': nameError }"
                />
                <span v-if="nameError" class="field-error">{{ nameError }}</span>
              </div>

              <!-- Email Field -->
              <div class="form-field">
                <Label for="modal-email" class="field-label">Email Address <span class="required">*</span></Label>
                <div class="input-wrap">
                  <Mail :size="13" class="input-icon" />
                  <Input
                    id="modal-email"
                    v-model="email"
                    type="email"
                    placeholder="e.g. s.connor@workforce.io"
                    class="form-input icon-padded"
                    :class="{ 'border-destructive': emailError }"
                  />
                </div>
                <span v-if="emailError" class="field-error">{{ emailError }}</span>
              </div>

              <!-- Password Field -->
              <div class="form-field">
                <Label for="modal-password" class="field-label">
                  Password 
                  <span v-if="!isEditing" class="required">*</span>
                  <span v-else class="optional">(leave blank to keep current)</span>
                </Label>
                <div class="input-wrap">
                  <Lock :size="13" class="input-icon" />
                  <Input
                    id="modal-password"
                    v-model="password"
                    type="password"
                    placeholder="••••••••"
                    class="form-input icon-padded"
                    :class="{ 'border-destructive': passwordError }"
                  />
                </div>
                <span v-if="passwordError" class="field-error">{{ passwordError }}</span>
              </div>

              <div class="modal-actions">
                <Button type="button" variant="outline" class="modal-cancel" @click="closeModal">
                  Cancel
                </Button>
                <Button type="submit" class="modal-submit" :disabled="formSubmitting">
                  <Loader2 v-if="formSubmitting" :size="14" class="spin-icon" />
                  Save Record
                </Button>
              </div>
            </form>
          </div>
        </div>
      </Transition>
  </PageWrapper>
</template>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&display=swap');

/* Shell styling is now managed by PageWrapper.vue */

.hr-body {
  flex: 1;
  overflow-y: auto;
  padding: 1.5rem 1.75rem 2rem;
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
  background: #ffffff;
}

/* Toolbar */
.toolbar-section {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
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
  font-family: 'Outfit', sans-serif;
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
  font-family: 'Outfit', sans-serif;
  font-size: 13.5px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.18s ease;
}

.add-btn:hover {
  background: #27272a;
  border-color: #27272a;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

/* Table Card structure */
.table-card {
  background: #ffffff;
  border: 1px solid #e5e7eb;
  border-radius: 14px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.03);
  overflow: hidden;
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

/* Table elements */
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

.user-info-cell {
  display: flex;
  align-items: center;
  gap: 12px;
}

.user-avatar {
  width: 32px;
  height: 32px;
  border-radius: 8px;
  background: #f3f4f6;
  color: #374151;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid #e5e7eb;
}

.user-fullname {
  font-size: 13.5px;
  font-weight: 600;
  color: #111827;
}

.email-wrap {
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 12.5px;
}

.meta-icon {
  color: #9ca3af;
}

.role-pill {
  display: inline-flex;
  font-size: 11px;
  font-weight: 700;
  padding: 2.5px 8px;
  border-radius: 999px;
  background: #f3f4f6;
  color: #1f2937;
  text-transform: uppercase;
}

.actions-group {
  display: inline-flex;
  align-items: center;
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

/* Modal Overlay & Card Slide-over panels */
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.35);
  backdrop-filter: blur(4px);
  z-index: 50;
  display: flex;
  justify-content: flex-end;
}

.modal-card {
  width: 100%;
  max-width: 440px;
  height: 100%;
  background: #ffffff;
  box-shadow: -4px 0 24px rgba(0, 0, 0, 0.08);
  display: flex;
  flex-direction: column;
  padding: 2rem 1.75rem;
  border-left: 1px solid #e5e7eb;
}

.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 1.75rem;
}

.modal-title {
  font-size: 17px;
  font-weight: 700;
  color: #000000;
  margin: 0;
}

.close-btn {
  width: 28px;
  height: 28px;
  border-radius: 8px;
  border: none;
  background: transparent;
  color: #9ca3af;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.15s;
}

.close-btn:hover {
  background: #f3f4f6;
  color: #000000;
}

.modal-form {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

.form-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.field-label {
  font-size: 12.5px;
  font-weight: 600;
  color: #374151;
}

.required {
  color: #dc2626;
}

.optional {
  font-size: 11px;
  color: #9ca3af;
  font-weight: 500;
}

.input-wrap {
  position: relative;
  display: flex;
  align-items: center;
}

.input-icon {
  position: absolute;
  left: 12px;
  color: #9ca3af;
}

.form-input {
  width: 100%;
  height: 38px;
  border-radius: 8px;
  border: 1px solid #e5e7eb;
  font-family: 'Outfit', sans-serif;
  font-size: 13.5px;
  outline: none;
}

.form-input.icon-padded {
  padding-left: 36px;
}

.form-input:focus {
  border-color: #000000;
  box-shadow: 0 0 0 3px rgba(0, 0, 0, 0.05);
}

.field-error {
  font-size: 11px;
  color: #dc2626;
  font-weight: 500;
}

.form-error-alert {
  padding: 10px 12px;
  background: #fef2f2;
  border: 1px solid #fecaca;
  color: #dc2626;
  font-size: 12.5px;
  font-weight: 500;
  border-radius: 8px;
}

.modal-actions {
  margin-top: 1.5rem;
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}

.modal-cancel {
  height: 38px;
  font-family: 'Outfit', sans-serif;
  font-weight: 600;
  font-size: 13px;
}

.modal-submit {
  height: 38px;
  background: #000000;
  color: #ffffff;
  border: 1px solid #000000;
  font-family: 'Outfit', sans-serif;
  font-weight: 600;
  font-size: 13px;
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.modal-submit:hover {
  background: #27272a;
  border-color: #27272a;
}

/* Transition Animations */
.fade-enter-active, .fade-leave-active {
  transition: opacity 0.25s ease;
}
.fade-enter-from, .fade-leave-to {
  opacity: 0;
}
.fade-enter-active .modal-card, .fade-leave-active .modal-card {
  transition: transform 0.25s cubic-bezier(0.16, 1, 0.3, 1);
}
.fade-enter-from .modal-card {
  transform: translateX(100%);
}
.fade-leave-to .modal-card {
  transform: translateX(100%);
}

.spin-icon {
  animation: spin 1s linear infinite;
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
  font-size: 14px;
  font-weight: 500;
  color: #6b7280;
}

@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

/* Response media query */
@media (max-width: 640px) {
  .hr-body {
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
  }
  .add-btn {
    justify-content: center;
  }
  .modal-card {
    max-width: 100%;
  }
}
</style>
