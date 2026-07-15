<script setup lang="ts">
import { ref, onMounted } from "vue";
import PageWrapper from "@/layout/PageWrapper.vue";
import { toast } from "vue-sonner";
import { User, Lock, Mail, Phone, Calendar, KeyRound, Loader2, Check } from "lucide-vue-next";
import authService, { type AuthUser } from "@/services/authService";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

const currentUser = ref<AuthUser | null>(null);
const currentPassword = ref("");
const newPassword = ref("");
const confirmPassword = ref("");
const isUpdating = ref(false);

onMounted(() => {
  currentUser.value = authService.getUser();
});

async function handleUpdatePassword() {
  if (!currentPassword.value || !newPassword.value || !confirmPassword.value) {
    toast.error("All password fields are required.");
    return;
  }

  if (newPassword.value !== confirmPassword.value) {
    toast.error("New passwords do not match.");
    return;
  }

  isUpdating.value = true;
  try {
    // In a real application, we would call an API like `authApi.updatePassword({ currentPassword, newPassword })`
    // Let's mock a short delay and show a success toast.
    await new Promise(resolve => setTimeout(resolve, 1000));
    toast.success("Security password updated successfully.");
    currentPassword.value = "";
    newPassword.value = "";
    confirmPassword.value = "";
  } catch (error) {
    console.error("Failed to update password:", error);
    toast.error("Password update failed. Please verify your current credentials.");
  } finally {
    isUpdating.value = false;
  }
}
</script>

<template>
  <PageWrapper title="Account Settings" subtitle="View profile credentials and configure security preferences">
    <main class="profile-body">
      <div class="profile-container">
            
            <div class="profile-layout">
              
              <!-- Left panel: details -->
              <div class="details-panel">
                <div class="card-header-custom">
                  <h3 class="panel-title">My Profile Details</h3>
                  <p class="panel-subtitle">Registered system identity information.</p>
                </div>

                <div class="avatar-section">
                  <div class="big-avatar">
                    {{ currentUser?.name.slice(0, 2).toUpperCase() || "US" }}
                  </div>
                  <div class="avatar-meta">
                    <h4 class="user-name">{{ currentUser?.name || "System User" }}</h4>
                    <span class="user-role-badge">{{ currentUser?.role || "USER" }}</span>
                  </div>
                </div>

                <div class="info-list">
                  <div class="info-item">
                    <div class="info-icon">
                      <Mail :size="15" />
                    </div>
                    <div class="info-meta">
                      <span class="info-label">Email Address</span>
                      <span class="info-value">{{ currentUser?.email || "—" }}</span>
                    </div>
                  </div>

                  <div class="info-item">
                    <div class="info-icon">
                      <User :size="15" />
                    </div>
                    <div class="info-meta">
                      <span class="info-label">User Account ID</span>
                      <span class="info-value">#{{ currentUser?.id || "—" }}</span>
                    </div>
                  </div>

                  <div class="info-item">
                    <div class="info-icon">
                      <Phone :size="15" />
                    </div>
                    <div class="info-meta">
                      <span class="info-label">Contact Phone</span>
                      <span class="info-value">+1 (555) 019-2834</span>
                    </div>
                  </div>

                  <div class="info-item">
                    <div class="info-icon">
                      <Calendar :size="15" />
                    </div>
                    <div class="info-meta">
                      <span class="info-label">Date Onboarded</span>
                      <span class="info-value">Oct 12, 2025</span>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Right panel: credentials form -->
              <div class="form-panel">
                <div class="card-header-custom">
                  <h3 class="panel-title">Change Password</h3>
                  <p class="panel-subtitle">Maintain security by choosing a strong, unique password.</p>
                </div>

                <form @submit.prevent="handleUpdatePassword" class="password-form">
                  <div class="form-field">
                    <Label for="currentPassword" class="field-label">Current Password</Label>
                    <div class="input-wrap">
                      <Lock :size="14" class="input-icon" />
                      <input
                        id="currentPassword"
                        v-model="currentPassword"
                        type="password"
                        placeholder="Enter current password..."
                        class="form-input icon-padded"
                      />
                    </div>
                  </div>

                  <div class="form-field">
                    <Label for="newPassword" class="field-label">New Password</Label>
                    <div class="input-wrap">
                      <KeyRound :size="14" class="input-icon" />
                      <input
                        id="newPassword"
                        v-model="newPassword"
                        type="password"
                        placeholder="Choose new password..."
                        class="form-input icon-padded"
                      />
                    </div>
                  </div>

                  <div class="form-field">
                    <Label for="confirmPassword" class="field-label">Confirm New Password</Label>
                    <div class="input-wrap">
                      <KeyRound :size="14" class="input-icon" />
                      <input
                        id="confirmPassword"
                        v-model="confirmPassword"
                        type="password"
                        placeholder="Re-type new password..."
                        class="form-input icon-padded"
                      />
                    </div>
                  </div>

                  <div class="form-actions">
                    <Button
                      type="submit"
                      class="submit-btn"
                      :disabled="isUpdating"
                    >
                      <Loader2 v-if="isUpdating" :size="15" class="spin-icon" />
                      <Check v-else :size="15" />
                      Save Password
                    </Button>
                  </div>
                </form>
              </div>

            </div>

          </div>
    </main>
  </PageWrapper>
</template>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&display=swap');

.profile-shell {
  display: flex;
  height: 100vh;
  width: 100vw;
  overflow: hidden;
  background: #ffffff;
  font-family: 'Outfit', system-ui, sans-serif;
}

.profile-inset {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;
  overflow: hidden;
}

.profile-body {
  flex: 1;
  overflow-y: auto;
  padding: 1.5rem 1.75rem 2rem;
  background: #fbfbfc;
}

.profile-container {
  max-width: 960px;
  width: 100%;
  margin: 0 auto;
}

.profile-layout {
  display: grid;
  grid-template-columns: 1.1fr 1.3fr;
  gap: 2rem;
}

.details-panel, .form-panel {
  background: #ffffff;
  border: 1px solid rgba(0, 0, 0, 0.08);
  border-radius: 20px;
  padding: 1.75rem;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.01);
  display: flex;
  flex-direction: column;
}

.card-header-custom {
  margin-bottom: 1.5rem;
  border-bottom: 1px solid #f1f5f9;
  padding-bottom: 1rem;
}

.panel-title {
  font-size: 16px;
  font-weight: 700;
  color: #0f172a;
  margin: 0 0 4px;
}

.panel-subtitle {
  font-size: 12.5px;
  color: #64748b;
  margin: 0;
}

/* Avatar details section */
.avatar-section {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 8px 12px;
  background: rgba(0,0,0,0.02);
  border-radius: 14px;
  margin-bottom: 1.25rem;
}

.big-avatar {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 54px;
  height: 54px;
  border-radius: 50%;
  background: #000000;
  color: #ffffff;
  font-size: 18px;
  font-weight: 700;
}

.avatar-meta {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.user-name {
  font-size: 15px;
  font-weight: 700;
  color: #1e293b;
  margin: 0;
}

.user-role-badge {
  display: inline-flex;
  font-size: 9.5px;
  font-weight: 700;
  color: #64748b;
  background: rgba(0,0,0,0.05);
  padding: 2px 8px;
  border-radius: 5px;
  letter-spacing: 0.03em;
  width: fit-content;
}

/* Info List */
.info-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.info-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 4px 6px;
}

.info-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  background: #f8fafc;
  border-radius: 8px;
  color: #64748b;
  border: 1px solid rgba(0,0,0,0.04);
}

.info-meta {
  display: flex;
  flex-direction: column;
}

.info-label {
  font-size: 11px;
  font-weight: 600;
  color: #94a3b8;
  text-transform: uppercase;
  letter-spacing: 0.02em;
}

.info-value {
  font-size: 13px;
  font-weight: 600;
  color: #334155;
  margin-top: 1px;
}

/* Form Styles */
.password-form {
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
  color: #475569;
}

.input-wrap {
  position: relative;
  display: flex;
  align-items: center;
  width: 100%;
}

.input-icon {
  position: absolute;
  left: 12px;
  color: #94a3b8;
  pointer-events: none;
}

.form-input {
  width: 100%;
  height: 38px;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  font-size: 13px;
  font-family: inherit;
  color: #1e293b;
  background: #ffffff;
  transition: all 0.15s ease-in-out;
}

.icon-padded {
  padding-left: 36px !important;
}

.form-input:focus {
  border-color: #0f172a;
  outline: none;
  box-shadow: 0 0 0 2px rgba(15, 23, 42, 0.05);
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  border-top: 1px solid #f1f5f9;
  padding-top: 1.25rem;
  margin-top: 4px;
}

.submit-btn {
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
  border: none;
  cursor: pointer;
}

.submit-btn:hover {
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
