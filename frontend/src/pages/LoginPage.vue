<script setup lang="ts">
import { ref } from "vue";
import { useRouter } from "vue-router";
import { useForm } from "vee-validate";
import authService from "@/services/authService";
import { toast } from "vue-sonner";

import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

const router = useRouter();
const showPassword = ref(false);
const isLoading = ref(false);
const serverError = ref("");

useForm({
  initialValues: { email: "", password: "" },
  validationSchema: {
    email(value: string) {
      if (!value) return "Email is required.";
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return "Enter a valid email address.";
      return true;
    },
    password(value: string) {
      if (!value) return "Password is required.";
      if (value.length < 6) return "Password must be at least 6 characters.";
      return true;
    },
  },
});

async function onSubmit(values: Record<string, string>) {
  serverError.value = "";
  isLoading.value = true;
  try {
    await authService.login({ email: values.email, password: values.password });
    toast.success("Login successful");
    router.push("/dashboard");
  } catch (err: any) {
    const errorMsg = err?.response?.data?.message || "Invalid credentials. Please try again.";
    serverError.value = errorMsg;
    toast.error(errorMsg);
  } finally {
    isLoading.value = false;
  }
}
</script>

<template>
  <div class="login-root">

    <!-- ── Left brand panel ── -->
    <aside class="left-panel">
      <div class="left-inner">
        <div class="brand">
          <div class="brand-icon">
            <svg viewBox="0 0 24 24" fill="none">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"
                stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              <circle cx="9" cy="7" r="4" stroke="currentColor" stroke-width="2"/>
              <path d="M23 21v-2a4 4 0 0 0-3-3.87" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
              <path d="M16 3.13a4 4 0 0 1 0 7.75" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
            </svg>
          </div>
          <span class="brand-name">WorkForce Pro</span>
        </div>

        <div class="hero">
          <h1>
            Manage your team<br/>
            with <span class="accent">confidence.</span>
          </h1>
          <p>One platform for HR, payroll, performance,<br/>and everything in between.</p>
        </div>

        <ul class="features">
          <li>
            <span class="check">✓</span>
            Role-based access control
          </li>
          <li>
            <span class="check">✓</span>
            256-bit end-to-end encryption
          </li>
          <li>
            <span class="check">✓</span>
            Real-time analytics &amp; reporting
          </li>
        </ul>
      </div>
    </aside>

    <!-- ── Right form panel ── -->
    <main class="right-panel">
      <div class="form-card">

        <!-- Header -->
        <div class="form-header">
          <div class="form-logo">
            <svg viewBox="0 0 24 24" fill="none">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"
                stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              <circle cx="9" cy="7" r="4" stroke="currentColor" stroke-width="2"/>
              <path d="M23 21v-2a4 4 0 0 0-3-3.87" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
              <path d="M16 3.13a4 4 0 0 1 0 7.75" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
            </svg>
          </div>
          <h2 class="form-title">Welcome back</h2>
          <p class="form-sub">Sign in to your account</p>
        </div>

        <!-- Server error -->
        <Transition name="err">
          <div v-if="serverError" class="server-error" role="alert">
            <svg viewBox="0 0 20 20" fill="currentColor" class="err-icon">
              <path fill-rule="evenodd"
                d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                clip-rule="evenodd"/>
            </svg>
            {{ serverError }}
          </div>
        </Transition>

        <!-- shadcn Form -->
        <Form class="form-body" @submit="onSubmit">

          <!-- Email field -->
          <FormField name="email" v-slot="{ componentField }">
            <FormItem>
              <FormLabel class="field-label">Email address</FormLabel>
              <FormControl>
                <div class="input-wrap">
                  <svg class="input-icon" viewBox="0 0 20 20" fill="currentColor">
                    <path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z"/>
                    <path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z"/>
                  </svg>
                  <Input
                    v-bind="componentField"
                    id="email"
                    type="email"
                    placeholder="you@company.com"
                    autocomplete="email"
                    :disabled="isLoading"
                    class="form-input padded-left"
                  />
                </div>
              </FormControl>
              <FormMessage class="field-error" />
            </FormItem>
          </FormField>

          <!-- Password field -->
          <FormField name="password" v-slot="{ componentField }">
            <FormItem>
              <div class="label-row">
                <FormLabel class="field-label">Password</FormLabel>
                <a href="#" class="forgot-link">Forgot password?</a>
              </div>
              <FormControl>
                <div class="input-wrap">
                  <svg class="input-icon" viewBox="0 0 20 20" fill="currentColor">
                    <path fill-rule="evenodd"
                      d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z"
                      clip-rule="evenodd"/>
                  </svg>
                  <Input
                    v-bind="componentField"
                    id="password"
                    :type="showPassword ? 'text' : 'password'"
                    placeholder="••••••••••"
                    autocomplete="current-password"
                    :disabled="isLoading"
                    class="form-input padded-left padded-right"
                  />
                  <button
                    type="button"
                    class="eye-btn"
                    @click="showPassword = !showPassword"
                    tabindex="-1"
                    :aria-label="showPassword ? 'Hide password' : 'Show password'"
                  >
                    <svg v-if="!showPassword" viewBox="0 0 20 20" fill="currentColor">
                      <path d="M10 12a2 2 0 100-4 2 2 0 000 4z"/>
                      <path fill-rule="evenodd"
                        d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z"
                        clip-rule="evenodd"/>
                    </svg>
                    <svg v-else viewBox="0 0 20 20" fill="currentColor">
                      <path fill-rule="evenodd"
                        d="M3.707 2.293a1 1 0 00-1.414 1.414l14 14a1 1 0 001.414-1.414l-1.473-1.473A10.014 10.014 0 0019.542 10C18.268 5.943 14.478 3 10 3a9.958 9.958 0 00-4.512 1.074l-1.78-1.781zm4.261 4.26l1.514 1.515a2.003 2.003 0 012.45 2.45l1.514 1.514a4 4 0 00-5.478-5.478z"
                        clip-rule="evenodd"/>
                      <path d="M12.454 16.697L9.75 13.992a4 4 0 01-3.742-3.741L2.335 6.578A9.98 9.98 0 00.458 10c1.274 4.057 5.064 7 9.542 7 .847 0 1.669-.105 2.454-.303z"/>
                    </svg>
                  </button>
                </div>
              </FormControl>
              <FormMessage class="field-error" />
            </FormItem>
          </FormField>

          <!-- Submit -->
          <Button
            id="login-submit"
            type="submit"
            :disabled="isLoading"
            class="submit-btn"
          >
            <svg v-if="isLoading" class="spinner" viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="3" class="spinner-track"/>
              <path fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" class="spinner-arc"/>
            </svg>
            <span>{{ isLoading ? "Signing in…" : "Sign In" }}</span>
            <svg v-if="!isLoading" class="arrow-icon" viewBox="0 0 20 20" fill="currentColor">
              <path fill-rule="evenodd"
                d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z"
                clip-rule="evenodd"/>
            </svg>
          </Button>

        </Form>

        <p class="footer-note">
          © {{ new Date().getFullYear() }} WorkForce Pro · All rights reserved
        </p>
      </div>
    </main>

  </div>
</template>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700&display=swap');

/* ── Root ── */
.login-root {
  display: flex;
  height: 100vh;
  width: 100vw;
  overflow: hidden;
  font-family: 'Outfit', system-ui, sans-serif;
  background: #ffffff;
}

/* ══════════════════════════════
   LEFT PANEL (Brand description)
   Uses a clean monochrome light gray grid aesthetic
   ══════════════════════════════ */
.left-panel {
  flex: 0 0 44%;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #f9fafb;
  background-image: radial-gradient(rgba(0, 0, 0, 0.08) 1px, transparent 1px);
  background-size: 20px 20px;
  border-right: 1px solid #e5e7eb;
}

.left-inner {
  padding: 3rem 3.5rem;
  max-width: 440px;
}

/* Brand */
.brand {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  margin-bottom: 3.5rem;
}

.brand-icon {
  width: 1.75rem;
  height: 1.75rem;
  color: #000000;
}

.brand-icon svg {
  width: 100%;
  height: 100%;
}

.brand-name {
  font-size: 0.9375rem;
  font-weight: 600;
  color: #000000;
  letter-spacing: -0.01em;
}

/* Hero */
.hero h1 {
  font-size: 2.25rem;
  font-weight: 700;
  line-height: 1.25;
  color: #000000;
  letter-spacing: -0.03em;
  margin: 0 0 1.25rem;
}

.accent {
  color: #000000;
  position: relative;
  display: inline-block;
}

.accent::after {
  content: '';
  position: absolute;
  bottom: 3px;
  left: 0;
  width: 100%;
  height: 6px;
  background: rgba(0, 0, 0, 0.06);
  z-index: -1;
  border-radius: 2px;
}

.hero p {
  font-size: 0.9rem;
  line-height: 1.6;
  color: #4b5563;
  margin: 0 0 2.5rem;
}

/* Features */
.features {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 0.875rem;
}

.features li {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  font-size: 0.875rem;
  color: #374151;
  font-weight: 500;
}

.check {
  font-size: 0.75rem;
  font-weight: 700;
  color: #000000;
  width: 1.25rem;
  height: 1.25rem;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background: rgba(0, 0, 0, 0.05);
  border: 1px solid rgba(0, 0, 0, 0.1);
  flex-shrink: 0;
}

/* ══════════════════════════════
   RIGHT PANEL (Form)
   Clean minimalist layout
   ══════════════════════════════ */
.right-panel {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 2rem;
  background: #ffffff;
}

.form-card {
  width: 100%;
  max-width: 360px;
}

/* Form header */
.form-logo {
  width: 2.5rem;
  height: 2.5rem;
  border-radius: 0.75rem;
  background: rgba(0, 0, 0, 0.05);
  border: 1px solid rgba(0, 0, 0, 0.1);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0.5rem;
  margin-bottom: 1.5rem;
}

.form-logo svg {
  width: 100%;
  height: 100%;
  color: #000000;
}

.form-title {
  font-size: 1.5rem;
  font-weight: 700;
  color: #000000;
  letter-spacing: -0.025em;
  margin: 0 0 0.35rem;
}

.form-sub {
  font-size: 0.875rem;
  color: #6b7280;
  margin: 0 0 1.75rem;
}

/* Server error */
.server-error {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem 0.875rem;
  border-radius: 0.5rem;
  background: rgba(239, 68, 68, 0.05);
  border: 1px solid rgba(239, 68, 68, 0.15);
  color: #dc2626;
  font-size: 0.8125rem;
  margin-bottom: 1.25rem;
}

.err-icon {
  width: 0.95rem;
  height: 0.95rem;
  flex-shrink: 0;
  color: #dc2626;
}

.err-enter-active, .err-leave-active { transition: all 0.18s ease; }
.err-enter-from, .err-leave-to      { opacity: 0; transform: translateY(-4px); }

/* Form */
.form-body {
  display: flex;
  flex-direction: column;
  gap: 1.125rem;
}

/* Field label override */
.field-label {
  font-size: 0.75rem !important;
  font-weight: 600 !important;
  color: #374151 !important;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.label-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 0.4rem;
}

.forgot-link {
  font-size: 0.75rem;
  color: #4b5563;
  text-decoration: none;
  font-weight: 500;
  transition: color 0.15s, text-decoration-color 0.15s;
}

.forgot-link:hover {
  color: #000000;
  text-decoration: underline;
}

/* Field error */
.field-error {
  font-size: 0.725rem !important;
  color: #ef4444 !important;
  margin-top: 0.3rem;
}

/* Input wrapper */
.input-wrap {
  position: relative;
}

.input-icon {
  position: absolute;
  left: 0.75rem;
  top: 50%;
  transform: translateY(-50%);
  width: 0.9rem;
  height: 0.9rem;
  color: #9ca3af;
  pointer-events: none;
  z-index: 1;
}

/* Input overrides to fit white/black dashboard theme */
.form-input {
  height: 2.5rem !important;
  font-size: 0.875rem !important;
  font-family: 'Outfit', system-ui, sans-serif !important;
  border-radius: 0.5rem !important;
  background: #ffffff !important;
  border: 1px solid #d1d5db !important;
  color: #000000 !important;
  transition: border-color 0.15s, box-shadow 0.15s !important;
  box-shadow: none !important;
}

.form-input.padded-left  { padding-left: 2.25rem !important; }
.form-input.padded-right { padding-right: 2.5rem !important; }

.form-input::placeholder { color: #9ca3af !important; }

.form-input:hover:not(:disabled) {
  border-color: #9ca3af !important;
}

.form-input:focus-visible {
  border-color: #000000 !important;
  box-shadow: 0 0 0 2px rgba(0, 0, 0, 0.08) !important;
  outline: none !important;
}

.form-input:disabled {
  opacity: 0.5 !important;
  background: #f3f4f6 !important;
  cursor: not-allowed !important;
}

/* Eye toggle */
.eye-btn {
  position: absolute;
  right: 0.75rem;
  top: 50%;
  transform: translateY(-50%);
  background: none;
  border: none;
  cursor: pointer;
  padding: 0.15rem;
  color: #9ca3af;
  transition: color 0.15s;
  line-height: 0;
}

.eye-btn:hover { color: #000000; }
.eye-btn svg   { width: 0.9rem; height: 0.9rem; display: block; }

/* Submit button */
.submit-btn {
  width: 100% !important;
  height: 2.5rem !important;
  margin-top: 0.35rem;
  border-radius: 0.5rem !important;
  font-size: 0.875rem !important;
  font-weight: 600 !important;
  font-family: 'Outfit', system-ui, sans-serif !important;
  color: #ffffff !important;
  background: #000000 !important;
  border: none !important;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05) !important;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  transition: background-color 0.15s, transform 0.1s !important;
}

.submit-btn:hover:not(:disabled) {
  background-color: #1f2937 !important;
  transform: translateY(-1px) !important;
}

.submit-btn:active:not(:disabled) {
  transform: translateY(0) !important;
}

.submit-btn:disabled {
  opacity: 0.5 !important;
  background: #9ca3af !important;
  cursor: not-allowed !important;
}

.arrow-icon { width: 0.9rem; height: 0.9rem; }

/* Spinner */
.spinner { width: 0.9rem; height: 0.9rem; animation: spin 0.75s linear infinite; }
.spinner-track { opacity: 0.2; }
.spinner-arc   { opacity: 0.9; }

@keyframes spin { to { transform: rotate(360deg); } }

/* Footer */
.footer-note {
  margin-top: 2rem;
  font-size: 0.75rem;
  color: #9ca3af;
  text-align: center;
}

/* Responsive */
@media (max-width: 1024px) {
  .login-root {
    overflow-y: auto;
    height: 100vh;
  }
  .left-panel {
    display: none;
  }
  .right-panel {
    min-height: 100vh;
    padding: 2rem 1.5rem;
  }
}
</style>
