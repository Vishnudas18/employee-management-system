<script setup lang="ts">
import { ref, onMounted } from "vue";
import { useRouter } from "vue-router";
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar";
import AppSidebar from "@/layout/Sidebar.vue";
import AppHeader  from "@/layout/Header.vue";
import authService from "@/services/authService";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Loader2, ArrowLeft, UserPlus, Briefcase, Phone, Mail, Lock } from "lucide-vue-next";

import { internApi, departmentApi } from "@/services/api";

const router = useRouter();

interface Department {
  department_id: number;
  department_name: string;
}

const name = ref("");
const email = ref("");
const password = ref("");
const phone = ref("");
const salaryStatus = ref<"Paid" | "Unpaid">("Unpaid");
const departmentId = ref<number | "">("");

const departments = ref<Department[]>([]);
const isLoadingDepts = ref(false);
const isSubmitting = ref(false);

const nameError = ref("");
const emailError = ref("");
const passwordError = ref("");
const submitError = ref("");

// ── Load Departments ─────────────────────────────────────────────────────────
async function fetchDepartments() {
  isLoadingDepts.value = true;
  try {
    const response = await departmentApi.getAll();
    departments.value = response.data || [];
  } catch (error) {
    console.error("Failed to load departments:", error);
  } finally {
    isLoadingDepts.value = false;
  }
}

onMounted(() => {
  const user = authService.getUser();
  if (user?.role !== "Admin" && user?.role !== "HR") {
    router.push("/interns");
    return;
  }
  fetchDepartments();
});

// ── Form Validation & Submission ─────────────────────────────────────────────
function validateForm() {
  let isValid = true;
  nameError.value = "";
  emailError.value = "";
  passwordError.value = "";

  if (!name.value.trim()) {
    nameError.value = "Full Name is required.";
    isValid = false;
  }

  if (!email.value.trim()) {
    emailError.value = "Email Address is required.";
    isValid = false;
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value)) {
    emailError.value = "Enter a valid email address.";
    isValid = false;
  }

  if (!password.value) {
    passwordError.value = "Password is required.";
    isValid = false;
  } else if (password.value.length < 6) {
    passwordError.value = "Password must be at least 6 characters.";
    isValid = false;
  }

  return isValid;
}

async function onSubmit() {
  if (!validateForm()) return;

  isSubmitting.value = true;
  submitError.value = "";

  try {
    const payload = {
      name: name.value.trim(),
      email: email.value.trim(),
      password: password.value,
      phone: phone.value.trim() || undefined,
      salary_status: salaryStatus.value,
      department_id: departmentId.value !== "" ? Number(departmentId.value) : undefined,
    };

    await internApi.create(payload);
    router.push("/interns");
  } catch (error: any) {
    console.error("Failed to create intern:", error);
    submitError.value = error.response?.data?.message || "An error occurred while creating the intern record.";
  } finally {
    isSubmitting.value = false;
  }
}
</script>

<template>
  <SidebarProvider>
    <div class="add-emp-shell">
      <!-- Sidebar -->
      <AppSidebar />

      <!-- Main Column -->
      <SidebarInset class="add-emp-inset">
        <!-- Header -->
        <AppHeader
          title="Add Intern"
          subtitle="Register a new intern"
        />

        <!-- Form Body container -->
        <main class="add-emp-body">
          <div class="form-wrapper">
            <!-- Back navigation header button -->
            <div class="back-nav">
              <button class="back-btn" @click="router.push('/interns')">
                <ArrowLeft :size="15" />
                Back to Directory
              </button>
            </div>

            <!-- Form Card -->
            <div class="form-card">
              <div class="form-header">
                <h2 class="form-title">Intern Profile Creation</h2>
                <p class="form-subtitle">Enter details below to generate a new intern and system user account.</p>
              </div>

              <!-- Main Submission form -->
              <form @submit.prevent="onSubmit" class="emp-form">
                <!-- Validation / Server error notification -->
                <div v-if="submitError" class="error-alert">
                  {{ submitError }}
                </div>

                <div class="form-grid">
                  <!-- Section 1: General Details -->
                  <div class="form-section">
                    <h3 class="section-title">General Info</h3>
                    
                    <div class="form-field">
                      <Label for="name" class="field-label">Full Name <span class="required">*</span></Label>
                      <div class="input-wrap">
                        <Input
                          id="name"
                          v-model="name"
                          type="text"
                          placeholder="e.g. John Doe"
                          class="form-input"
                          :class="{ 'border-destructive': nameError }"
                        />
                      </div>
                      <span v-if="nameError" class="field-error">{{ nameError }}</span>
                    </div>

                    <div class="form-field">
                      <Label for="phone" class="field-label">Phone Number</Label>
                      <div class="input-wrap">
                        <Phone :size="14" class="input-icon" />
                        <Input
                          id="phone"
                          v-model="phone"
                          type="tel"
                          placeholder="e.g. +1 (555) 000-0000"
                          class="form-input icon-padded"
                        />
                      </div>
                    </div>

                    <div class="form-field">
                      <Label for="department" class="field-label">Department</Label>
                      <div class="select-wrap">
                        <Briefcase :size="14" class="select-icon" />
                        <select
                          id="department"
                          v-model="departmentId"
                          class="form-select"
                        >
                          <option value="">Select a department...</option>
                          <option
                            v-for="dept in departments"
                            :key="dept.department_id"
                            :value="dept.department_id"
                          >
                            {{ dept.department_name }}
                          </option>
                        </select>
                      </div>
                    </div>
                  </div>

                  <!-- Section 2: Account details -->
                  <div class="form-section">
                    <h3 class="section-title">Account & Credentials</h3>

                    <div class="form-field">
                      <Label for="email" class="field-label">Email Address <span class="required">*</span></Label>
                      <div class="input-wrap">
                        <Mail :size="14" class="input-icon" />
                        <Input
                          id="email"
                          v-model="email"
                          type="email"
                          placeholder="e.g. j.doe@workforce.io"
                          class="form-input icon-padded"
                          :class="{ 'border-destructive': emailError }"
                        />
                      </div>
                      <span v-if="emailError" class="field-error">{{ emailError }}</span>
                    </div>

                    <div class="form-field">
                      <Label for="password" class="field-label">User Password <span class="required">*</span></Label>
                      <div class="input-wrap">
                        <Lock :size="14" class="input-icon" />
                        <Input
                          id="password"
                          v-model="password"
                          type="password"
                          placeholder="••••••••"
                          class="form-input icon-padded"
                          :class="{ 'border-destructive': passwordError }"
                        />
                      </div>
                      <span v-if="passwordError" class="field-error">{{ passwordError }}</span>
                    </div>



                    <div class="form-field">
                      <Label for="salaryStatus" class="field-label">Payment Status</Label>
                      <div class="select-wrap">
                        <select id="salaryStatus" v-model="salaryStatus" class="form-select no-icon">
                          <option value="Unpaid">Unpaid</option>
                          <option value="Paid">Paid</option>
                        </select>
                      </div>
                    </div>
                  </div>
                </div>

                <!-- Footer buttons wrapper -->
                <div class="form-actions">
                  <Button
                    type="button"
                    variant="outline"
                    class="cancel-btn"
                    @click="router.push('/interns')"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    class="submit-btn"
                    :disabled="isSubmitting"
                  >
                    <Loader2 v-if="isSubmitting" :size="16" class="spin-icon" />
                    <UserPlus v-else :size="16" />
                    Save Intern
                  </Button>
                </div>
              </form>
            </div>
          </div>
        </main>
      </SidebarInset>
    </div>
  </SidebarProvider>
</template>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&display=swap');

.add-emp-shell {
  display: flex;
  height: 100vh;
  width: 100vw;
  overflow: hidden;
  background: #ffffff;
  font-family: 'Outfit', system-ui, sans-serif;
}

.add-emp-inset {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;
  overflow: hidden;
}

.add-emp-body {
  flex: 1;
  overflow-y: auto;
  padding: 1.5rem 1.75rem 2rem;
  background: #ffffff;
  display: flex;
  flex-direction: column;
}

.form-wrapper {
  max-width: 820px;
  width: 100%;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

/* ── Back button row ── */
.back-nav {
  display: flex;
  align-items: center;
}

.back-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  background: transparent;
  border: none;
  font-size: 13px;
  font-weight: 600;
  color: #6b7280;
  cursor: pointer;
  padding: 4px 8px;
  border-radius: 6px;
  transition: all 0.15s ease;
  outline: none;
}

.back-btn:hover {
  color: #000000;
  background: rgba(0, 0, 0, 0.04);
}

/* ── Form Card ── */
.form-card {
  background: #ffffff;
  border: 1px solid #e5e7eb;
  border-radius: 16px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.03);
  padding: 1.75rem 2rem;
}

.form-header {
  border-bottom: 1px solid #f3f4f6;
  padding-bottom: 1.25rem;
  margin-bottom: 1.5rem;
}

.form-title {
  font-size: 18px;
  font-weight: 700;
  color: #000000;
  margin: 0;
}

.form-subtitle {
  font-size: 12.5px;
  color: #6b7280;
  margin: 4px 0 0;
  line-height: 1.4;
}

/* ── Form Grid ── */
.form-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 2rem;
}

.form-section {
  display: flex;
  flex-direction: column;
  gap: 1.15rem;
}

.section-title {
  font-size: 13.5px;
  font-weight: 700;
  color: #000000;
  margin: 0 0 0.25rem;
  letter-spacing: 0.01em;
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

/* ── Inputs and Icons ── */
.input-wrap {
  position: relative;
  display: flex;
  align-items: center;
}

.input-icon {
  position: absolute;
  left: 12px;
  color: #9ca3af;
  pointer-events: none;
}

.form-input {
  width: 100%;
  height: 38px;
  font-family: 'Outfit', sans-serif;
  font-size: 13.5px;
  border-radius: 8px;
  border: 1px solid #e5e7eb;
  transition: all 0.2s ease;
  background: #ffffff;
}

.form-input.icon-padded {
  padding-left: 36px;
}

.form-input:focus {
  border-color: #000000;
  box-shadow: 0 0 0 3px rgba(0, 0, 0, 0.05);
}

/* ── Select Dropdown ── */
.select-wrap {
  position: relative;
  display: flex;
  align-items: center;
}

.select-icon {
  position: absolute;
  left: 12px;
  color: #9ca3af;
  pointer-events: none;
}

.form-select {
  width: 100%;
  height: 38px;
  padding: 0 32px 0 36px;
  border-radius: 8px;
  border: 1px solid #e5e7eb;
  background: #ffffff;
  font-family: 'Outfit', sans-serif;
  font-size: 13.5px;
  color: #374151;
  outline: none;
  cursor: pointer;
  appearance: none;
  transition: all 0.2s ease;
}

.form-select.no-icon {
  padding-left: 12px;
}

.form-select:focus {
  border-color: #000000;
  box-shadow: 0 0 0 3px rgba(0, 0, 0, 0.05);
}

.select-wrap::after {
  content: "▾";
  position: absolute;
  right: 12px;
  color: #9ca3af;
  pointer-events: none;
  font-size: 12px;
}

/* Errors & Alerts */
.field-error {
  font-size: 11px;
  color: #dc2626;
  font-weight: 500;
  margin-top: 1px;
}

.error-alert {
  padding: 10px 12px;
  background: #fef2f2;
  border: 1px solid #fecaca;
  border-radius: 8px;
  color: #dc2626;
  font-size: 12.5px;
  font-weight: 500;
  margin-bottom: 1.25rem;
}

/* ── Actions ── */
.form-actions {
  border-top: 1px solid #f3f4f6;
  margin-top: 2rem;
  padding-top: 1.25rem;
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}

.cancel-btn {
  height: 38px;
  border-radius: 8px;
  border: 1px solid #e5e7eb;
  font-family: 'Outfit', sans-serif;
  font-size: 13px;
  font-weight: 600;
  color: #374151;
  transition: all 0.15s ease;
}

.cancel-btn:hover {
  background: #f9fafb;
  border-color: #d1d5db;
}

.submit-btn {
  height: 38px;
  border-radius: 8px;
  border: 1px solid #000000;
  background: #000000;
  color: #ffffff;
  font-family: 'Outfit', sans-serif;
  font-size: 13.5px;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
  transition: all 0.18s ease;
}

.submit-btn:hover {
  background: #27272a;
  border-color: #27272a;
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.1);
}

.submit-btn:disabled {
  opacity: 0.6;
  pointer-events: none;
}

.spin-icon {
  animation: spin 1s linear infinite;
}

@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

/* ── Responsiveness ── */
@media (max-width: 640px) {
  .form-card {
    padding: 1.25rem 1.5rem;
  }
  .form-grid {
    grid-template-columns: 1fr;
    gap: 1.5rem;
  }
  .form-actions {
    flex-direction: column-reverse;
  }
  .cancel-btn, .submit-btn {
    width: 100%;
    justify-content: center;
  }
}
</style>
