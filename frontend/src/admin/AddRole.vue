<script setup lang="ts">
import { ref } from "vue";
import { useRouter } from "vue-router";
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar";
import AppSidebar from "@/layout/Sidebar.vue";
import AppHeader  from "@/layout/Header.vue";
import { toast } from "vue-sonner";
import { Loader2, ArrowLeft, AlignLeft, Calendar, Shield, Check } from "lucide-vue-next";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { roleApi } from "@/services/api";

const router = useRouter();

// Form States
const role = ref("");
const description = ref("");
const roleDate = ref("");
const canView = ref(false);
const canAdd = ref(false);
const canCreate = ref(false);
const canEdit = ref(false);
const canDelete = ref(false);

const isSubmitting = ref(false);
const roleError = ref("");
const submitError = ref("");

function validateForm() {
  let isValid = true;
  roleError.value = "";
  submitError.value = "";

  if (!role.value) {
    roleError.value = "Please select a role.";
    isValid = false;
  }

  return isValid;
}

async function onSubmit() {
  if (!validateForm()) return;

  isSubmitting.value = true;
  try {
    const payload = {
      role: role.value,
      description: description.value.trim() || undefined,
      role_date: roleDate.value ? new Date(roleDate.value).toISOString() : undefined,
      can_view: canView.value,
      can_add: canAdd.value,
      can_create: canCreate.value,
      can_edit: canEdit.value,
      can_delete: canDelete.value,
    };

    await roleApi.createPermission(payload);
    toast.success("Role configurations created successfully.");
    router.push("/roles");
  } catch (error: any) {
    console.error("Failed to create role permissions:", error);
    submitError.value = error.response?.data?.message || "An error occurred while creating role rules.";
    toast.error("Failed to save role configuration.");
  } finally {
    isSubmitting.value = false;
  }
}
</script>

<template>
  <SidebarProvider>
    <div class="add-role-shell">
      <AppSidebar />
      <SidebarInset class="add-role-inset">
        <AppHeader title="Create Role Rules" subtitle="Configure a new access rule configuration card" />

        <main class="add-role-body">
          <div class="form-wrapper">
            
            <div class="back-nav">
              <button class="back-btn" @click="router.push('/roles')">
                <ArrowLeft :size="15" />
                Back to Dashboard
              </button>
            </div>

            <div class="form-card">
              <div class="form-header">
                <h2 class="form-title">Authorization Setup</h2>
                <p class="form-subtitle">Assign system permissions dynamically for the chosen role group.</p>
              </div>

              <form @submit.prevent="onSubmit" class="role-form">
                
                <div v-if="submitError" class="error-alert">
                  {{ submitError }}
                </div>

                <div class="form-grid">
                  
                  <!-- Left inputs panel -->
                  <div class="inputs-panel">
                    
                    <!-- Role select -->
                    <div class="form-field">
                      <Label for="role" class="field-label">Target Role <span class="required">*</span></Label>
                      <div class="select-wrap">
                        <Shield :size="14" class="select-icon" />
                        <select 
                          id="role" 
                          v-model="role" 
                          class="form-select"
                          :class="{ 'border-destructive': roleError }"
                        >
                          <option value="">Select a user role...</option>
                          <option value="HR">Human Resources (HR)</option>
                          <option value="Mentor">Technical Mentor</option>
                          <option value="Intern">Intern Student</option>
                          <option value="Employee">Standard Employee</option>
                        </select>
                      </div>
                      <span v-if="roleError" class="field-error">{{ roleError }}</span>
                    </div>

                    <!-- Description -->
                    <div class="form-field">
                      <Label for="description" class="field-label">Rule Description</Label>
                      <div class="input-wrap align-start">
                        <AlignLeft :size="14" class="input-icon mt-3" />
                        <textarea
                          id="description"
                          v-model="description"
                          placeholder="e.g. Authorized to view reports and update attendance..."
                          class="form-textarea icon-padded"
                          rows="4"
                        ></textarea>
                      </div>
                    </div>

                    <!-- Date & Time Picker -->
                    <div class="form-field">
                      <Label for="roleDate" class="field-label">Configuration Date &amp; Time</Label>
                      <div class="input-wrap">
                        <Calendar :size="14" class="input-icon" />
                        <input
                          id="roleDate"
                          v-model="roleDate"
                          type="datetime-local"
                          class="form-input icon-padded"
                        />
                      </div>
                    </div>

                  </div>

                  <!-- Right checkbox matrix -->
                  <div class="checkbox-panel">
                    <h3 class="panel-title">Access Privileges</h3>
                    
                    <div class="privileges-matrix">
                      
                      <!-- View Checkbox Card -->
                      <div class="checkbox-card" :class="{ 'is-checked': canView }" @click="canView = !canView">
                        <div class="checkbox-control">
                          <Checkbox id="canView" :checked="canView" />
                        </div>
                        <div class="checkbox-meta">
                          <span class="meta-label">View Records</span>
                          <span class="meta-desc">Access dashboards, view lists, and read directory details.</span>
                        </div>
                      </div>

                      <!-- Add Checkbox Card -->
                      <div class="checkbox-card" :class="{ 'is-checked': canAdd }" @click="canAdd = !canAdd">
                        <div class="checkbox-control">
                          <Checkbox id="canAdd" :checked="canAdd" />
                        </div>
                        <div class="checkbox-meta">
                          <span class="meta-label">Add Records</span>
                          <span class="meta-desc">Allow creating logs, links, and minor sub-elements.</span>
                        </div>
                      </div>

                      <!-- Create Checkbox Card -->
                      <div class="checkbox-card" :class="{ 'is-checked': canCreate }" @click="canCreate = !canCreate">
                        <div class="checkbox-control">
                          <Checkbox id="canCreate" :checked="canCreate" />
                        </div>
                        <div class="checkbox-meta">
                          <span class="meta-label">Create Members</span>
                          <span class="meta-desc">Allow registering new user profiles and onboarding accounts.</span>
                        </div>
                      </div>

                      <!-- Edit Checkbox Card -->
                      <div class="checkbox-card" :class="{ 'is-checked': canEdit }" @click="canEdit = !canEdit">
                        <div class="checkbox-control">
                          <Checkbox id="canEdit" :checked="canEdit" />
                        </div>
                        <div class="checkbox-meta">
                          <span class="meta-label">Edit Records</span>
                          <span class="meta-desc">Allow modifications and updating core file records.</span>
                        </div>
                      </div>

                      <!-- Delete Checkbox Card -->
                      <div class="checkbox-card" :class="{ 'is-checked': canDelete }" @click="canDelete = !canDelete">
                        <div class="checkbox-control">
                          <Checkbox id="canDelete" :checked="canDelete" />
                        </div>
                        <div class="checkbox-meta">
                          <span class="meta-label">Delete Directory</span>
                          <span class="meta-desc">Allow permanent removal of user accounts and records.</span>
                        </div>
                      </div>

                    </div>
                  </div>

                </div>

                <!-- Actions row -->
                <div class="form-actions">
                  <Button
                    type="button"
                    variant="outline"
                    class="cancel-btn"
                    @click="router.push('/roles')"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    class="submit-btn"
                    :disabled="isSubmitting"
                  >
                    <Loader2 v-if="isSubmitting" :size="16" class="spin-icon" />
                    <Check v-else :size="16" />
                    Save Role Rule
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

.add-role-shell {
  display: flex;
  height: 100vh;
  width: 100vw;
  overflow: hidden;
  background: #ffffff;
  font-family: 'Outfit', system-ui, sans-serif;
}

.add-role-inset {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;
  overflow: hidden;
}

.add-role-body {
  flex: 1;
  overflow-y: auto;
  padding: 1.5rem 1.75rem 2rem;
  background: #fbfbfc;
}

.form-wrapper {
  max-width: 960px;
  width: 100%;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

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
  font-weight: 500;
  color: #64748b;
  cursor: pointer;
  padding: 0;
  transition: color 0.15s ease;
}

.back-btn:hover {
  color: #0f172a;
}

.form-card {
  background: #ffffff;
  border: 1px solid rgba(0, 0, 0, 0.08);
  border-radius: 20px;
  padding: 2rem;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.02);
}

.form-header {
  margin-bottom: 2rem;
  border-bottom: 1px solid #f1f5f9;
  padding-bottom: 1.25rem;
}

.form-title {
  font-size: 18px;
  font-weight: 700;
  color: #0f172a;
  margin: 0 0 6px;
}

.form-subtitle {
  font-size: 13px;
  color: #64748b;
  margin: 0;
}

.role-form {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.form-grid {
  display: grid;
  grid-template-columns: 1fr 1.25fr;
  gap: 2.5rem;
}

.inputs-panel {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

.checkbox-panel {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.panel-title {
  font-size: 14.5px;
  font-weight: 700;
  color: #334155;
  margin: 0;
}

/* Fields Styling */
.form-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.field-label {
  font-size: 12.5px;
  font-weight: 600;
  color: #475569;
}

.required {
  color: #ef4444;
  margin-left: 2px;
}

.input-wrap, .select-wrap {
  position: relative;
  display: flex;
  align-items: center;
  width: 100%;
}

.input-wrap.align-start {
  align-items: flex-start;
}

.input-icon, .select-icon {
  position: absolute;
  left: 12px;
  color: #94a3b8;
  pointer-events: none;
}

/* Form Controls */
.form-input, .form-select, .form-textarea {
  width: 100%;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  font-size: 13px;
  font-family: inherit;
  color: #1e293b;
  background: #ffffff;
  transition: all 0.15s ease-in-out;
}

.form-input {
  height: 38px;
}

.form-textarea {
  padding: 10px 12px;
  resize: vertical;
}

.form-select {
  height: 38px;
  padding: 0 32px 0 36px;
  appearance: none;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%2394a3b8' stroke-width='2.5'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' d='M19.5 8.25l-7.5 7.5-7.5-7.5'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: calc(100% - 12px) center;
  background-size: 12px;
}

.icon-padded {
  padding-left: 36px !important;
}

.form-input:focus, .form-select:focus, .form-textarea:focus {
  border-color: #0f172a;
  outline: none;
  box-shadow: 0 0 0 2px rgba(15, 23, 42, 0.05);
}

.field-error {
  font-size: 11.5px;
  font-weight: 500;
  color: #ef4444;
  margin-top: 2px;
}

.error-alert {
  background: #fef2f2;
  border: 1px solid #fca5a5;
  color: #b91c1c;
  padding: 10px 14px;
  border-radius: 10px;
  font-size: 12.5px;
  font-weight: 500;
}

/* Privileges Checkbox Card view */
.privileges-matrix {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.checkbox-card {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 12px 14px;
  background: #ffffff;
  border: 1px solid rgba(0, 0, 0, 0.06);
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.15s ease;
}

.checkbox-card:hover {
  background: #f8fafc;
  border-color: rgba(0, 0, 0, 0.12);
}

.checkbox-card.is-checked {
  border-color: #000000;
  background: rgba(0, 0, 0, 0.01);
}

.checkbox-control {
  padding-top: 2px;
}

.checkbox-meta {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.meta-label {
  font-size: 13px;
  font-weight: 600;
  color: #1e293b;
}

.meta-desc {
  font-size: 11px;
  color: #64748b;
  line-height: 1.4;
}

/* Footer Actions */
.form-actions {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 10px;
  border-top: 1px solid #f1f5f9;
  padding-top: 1.5rem;
  margin-top: 1rem;
}

.cancel-btn {
  height: 38px;
  border-radius: 10px;
  font-size: 13px;
  font-weight: 500;
  padding: 0 16px;
  color: #475569;
  border-color: #e2e8f0;
}

.cancel-btn:hover {
  background: #f8fafc;
}

.submit-btn {
  height: 38px;
  border-radius: 10px;
  font-size: 13px;
  font-weight: 600;
  padding: 0 18px;
  background: #000000;
  color: #ffffff;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  border: none;
  cursor: pointer;
  transition: opacity 0.15s ease;
}

.submit-btn:hover {
  opacity: 0.9;
  background: #1e293b;
}

.spin-icon {
  animation: spin 1s linear infinite;
}

@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}
</style>
