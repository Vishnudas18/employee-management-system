<script setup lang="ts">
import { ref, computed } from "vue";
import PageWrapper from "@/layout/PageWrapper.vue";
import { toast } from "vue-sonner";
import { 
  FileText, 
  Search, 
  Filter, 
  Loader2, 
  ExternalLink,
  CheckCircle2, 
  XCircle, 
  Clock, 
  Sparkles,
  ChevronRight
} from "lucide-vue-next";

interface Submission {
  id: number;
  internName: string;
  internEmail: string;
  taskTitle: string;
  submittedAt: string;
  fileName: string;
  fileSize: string;
  status: "Pending" | "Approved" | "Rejected";
  comments?: string;
  score?: number;
}

const searchQuery = ref("");
const selectedStatusFilter = ref("all");

const submissions = ref<Submission[]>([
  {
    id: 1,
    internName: "Daniel Kim",
    internEmail: "daniel.kim@example.com",
    taskTitle: "Database Design Schema",
    submittedAt: "2026-07-14T09:12:00Z",
    fileName: "db_schema_v2.pdf",
    fileSize: "2.4 MB",
    status: "Pending",
  },
  {
    id: 2,
    internName: "Emily Carter",
    internEmail: "emily.carter@example.com",
    taskTitle: "REST API Endpoint Docs",
    submittedAt: "2026-07-14T08:30:00Z",
    fileName: "api_endpoints.md",
    fileSize: "412 KB",
    status: "Approved",
    comments: "Excellent documentation, follows OpenAPI standards.",
    score: 95
  },
  {
    id: 3,
    internName: "James Okafor",
    internEmail: "james.okafor@example.com",
    taskTitle: "Vue JS Router Routing",
    submittedAt: "2026-07-13T16:45:00Z",
    fileName: "router_configs.zip",
    fileSize: "1.2 MB",
    status: "Pending",
  },
  {
    id: 4,
    internName: "Daniel Kim",
    internEmail: "daniel.kim@example.com",
    taskTitle: "Authentication Middleware Implementation",
    submittedAt: "2026-07-12T14:10:00Z",
    fileName: "auth_middleware.js",
    fileSize: "14 KB",
    status: "Rejected",
    comments: "Missing JWT expiration check. Please correct and re-submit.",
    score: 45
  }
]);

const filteredSubmissions = computed(() => {
  return submissions.value.filter(sub => {
    const nameMatch = sub.internName.toLowerCase().includes(searchQuery.value.toLowerCase());
    const titleMatch = sub.taskTitle.toLowerCase().includes(searchQuery.value.toLowerCase());
    const matchesSearch = nameMatch || titleMatch;

    const matchesStatus = selectedStatusFilter.value === "all" || sub.status === selectedStatusFilter.value;

    return matchesSearch && matchesStatus;
  });
});

// Modal Logic
const isModalOpen = ref(false);
const activeSubmission = ref<Submission | null>(null);
const reviewStatus = ref<"Approved" | "Rejected">("Approved");
const reviewComments = ref("");
const reviewScore = ref<number | null>(null);
const isSaving = ref(false);

function openReviewModal(sub: Submission) {
  activeSubmission.value = sub;
  reviewStatus.value = sub.status === "Pending" ? "Approved" : (sub.status as any);
  reviewComments.value = sub.comments || "";
  reviewScore.value = sub.score || null;
  isModalOpen.value = true;
}

function closeModal() {
  isModalOpen.value = false;
  activeSubmission.value = null;
}

async function handleSaveReview() {
  if (!activeSubmission.value) return;

  isSaving.value = true;
  try {
    await new Promise(resolve => setTimeout(resolve, 800));
    
    activeSubmission.value.status = reviewStatus.value;
    activeSubmission.value.comments = reviewComments.value;
    if (reviewScore.value !== null) {
      activeSubmission.value.score = reviewScore.value;
    }

    toast.success(`Submission review saved successfully.`);
    closeModal();
  } catch (error) {
    console.error("Save failure:", error);
    toast.error("Failed to save submission review.");
  } finally {
    isSaving.value = false;
  }
}

function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true
  });
}
</script>

<template>
  <PageWrapper title="Intern Submissions" subtitle="Review files, assign scores, and leave feedback comments for Interns">
    <main class="sub-body">
      <div class="sub-container">
            
            <!-- Overview Info Banner -->
            <div class="callout-card">
              <div class="callout-icon">
                <Sparkles :size="20" />
              </div>
              <div class="callout-content">
                <h3 class="callout-title">Evaluation Hub</h3>
                <p class="callout-desc">
                  Review assignment deliverables submitted by interns. Rate and provide actionable comments to help them grow.
                </p>
              </div>
            </div>

            <!-- Toolbar / Filters -->
            <div class="toolbar-section">
              <div class="search-box">
                <Search :size="16" class="search-icon" />
                <input
                  v-model="searchQuery"
                  type="text"
                  placeholder="Search by intern name or task title..."
                  class="search-input"
                />
              </div>
              
              <div class="filter-controls">
                <div class="select-wrap">
                  <Filter :size="14" class="filter-icon" />
                  <select v-model="selectedStatusFilter" class="filter-select">
                    <option value="all">All Statuses</option>
                    <option value="Pending">Pending Review</option>
                    <option value="Approved">Approved</option>
                    <option value="Rejected">Rejected</option>
                  </select>
                </div>
              </div>
            </div>

            <!-- Submissions Grid -->
            <div v-if="filteredSubmissions.length === 0" class="empty-state">
              <div class="empty-illustration">
                <FileText :size="48" class="text-slate-200" />
              </div>
              <h3 class="empty-title">No submissions match</h3>
              <p class="empty-desc">Try refining your search terms or selecting another status filter.</p>
            </div>

            <div v-else class="subs-grid">
              <div 
                v-for="sub in filteredSubmissions" 
                :key="sub.id" 
                class="sub-card"
                :class="sub.status.toLowerCase()"
              >
                <div class="card-top">
                  <div class="intern-meta">
                    <span class="intern-name">{{ sub.internName }}</span>
                    <span class="intern-email">{{ sub.internEmail }}</span>
                  </div>
                  <span class="status-indicator" :class="sub.status.toLowerCase()">
                    <Clock v-if="sub.status === 'Pending'" :size="11" />
                    <CheckCircle2 v-else-if="sub.status === 'Approved'" :size="11" />
                    <XCircle v-else :size="11" />
                    {{ sub.status }}
                  </span>
                </div>

                <div class="card-mid">
                  <h4 class="task-title">{{ sub.taskTitle }}</h4>
                  <div class="file-box">
                    <FileText :size="14" class="text-slate-400" />
                    <span class="file-name">{{ sub.fileName }}</span>
                    <span class="file-size">({{ sub.fileSize }})</span>
                    <a href="#" class="download-link" @click.prevent="toast('Downloading mockup file...')">
                      <ExternalLink :size="12" />
                    </a>
                  </div>
                </div>

                <div class="card-bottom">
                  <span class="submitted-date">Submitted: {{ formatDate(sub.submittedAt) }}</span>
                  <div class="review-status-info">
                    <span v-if="sub.score" class="score-badge">Score: {{ sub.score }}/100</span>
                    <button class="review-btn" @click="openReviewModal(sub)">
                      {{ sub.status === 'Pending' ? 'Review & Grade' : 'View Details' }}
                      <ChevronRight :size="14" />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <!-- Review Dialog Modal -->
            <div v-if="isModalOpen" class="modal-backdrop" @click.self="closeModal">
              <div class="modal-card">
                <div class="modal-header">
                  <h3 class="modal-title">Evaluate Submission</h3>
                  <button class="close-btn" @click="closeModal">&times;</button>
                </div>
                
                <div class="modal-body">
                  <div class="meta-section">
                    <div class="meta-row">
                      <span class="meta-label">Intern:</span>
                      <span class="meta-val font-semibold">{{ activeSubmission?.internName }} ({{ activeSubmission?.internEmail }})</span>
                    </div>
                    <div class="meta-row">
                      <span class="meta-label">Assignment:</span>
                      <span class="meta-val font-semibold">{{ activeSubmission?.taskTitle }}</span>
                    </div>
                    <div class="meta-row">
                      <span class="meta-label">Submitted File:</span>
                      <span class="meta-val font-semibold">{{ activeSubmission?.fileName }}</span>
                    </div>
                  </div>

                  <form @submit.prevent="handleSaveReview" class="review-form">
                    <!-- Status selector -->
                    <div class="form-field">
                      <span class="field-label">Evaluation Outcome</span>
                      <div class="outcome-radio">
                        <label class="radio-box" :class="{ active: reviewStatus === 'Approved' }">
                          <input type="radio" value="Approved" v-model="reviewStatus" />
                          <CheckCircle2 :size="14" class="text-green-500" />
                          Approve Submission
                        </label>
                        <label class="radio-box" :class="{ active: reviewStatus === 'Rejected' }">
                          <input type="radio" value="Rejected" v-model="reviewStatus" />
                          <XCircle :size="14" class="text-red-500" />
                          Reject / Ask for Revision
                        </label>
                      </div>
                    </div>

                    <!-- Score Input -->
                    <div class="form-field">
                      <label for="reviewScore" class="field-label">Score Rating (0 - 100)</label>
                      <input
                        id="reviewScore"
                        type="number"
                        min="0"
                        max="100"
                        placeholder="e.g. 90"
                        v-model="reviewScore"
                        class="form-input"
                      />
                    </div>

                    <!-- Feedback Comments -->
                    <div class="form-field">
                      <label for="reviewComments" class="field-label">Feedback Comments</label>
                      <textarea
                        id="reviewComments"
                        placeholder="Provide details of your review..."
                        v-model="reviewComments"
                        rows="4"
                        class="form-textarea"
                      ></textarea>
                    </div>

                    <div class="modal-actions">
                      <button type="button" class="btn-cancel" @click="closeModal">Cancel</button>
                      <button type="submit" class="btn-save" :disabled="isSaving">
                        <Loader2 v-if="isSaving" :size="14" class="spin-icon" />
                        Save Evaluation
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            </div>

          </div>
    </main>
  </PageWrapper>
</template>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&display=swap');

.sub-shell {
  display: flex;
  height: 100vh;
  width: 100vw;
  overflow: hidden;
  background: #ffffff;
  font-family: 'Outfit', system-ui, sans-serif;
}

.sub-inset {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;
  overflow: hidden;
}

.sub-body {
  flex: 1;
  overflow-y: auto;
  padding: 1.5rem 1.75rem 2rem;
  background: #fbfbfc;
}

.sub-container {
  max-width: 1024px;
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
}

.empty-illustration {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 80px;
  height: 80px;
  border-radius: 50%;
  background: #f8fafc;
  border: 1px dashed #cbd5e1;
  margin-bottom: 1.25rem;
}

.empty-title {
  font-size: 15px;
  font-weight: 700;
  color: #0f172a;
  margin: 0 0 6px;
}

.empty-desc {
  font-size: 12.5px;
  color: #64748b;
  margin: 0;
}

/* Submissions Grid */
.subs-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 1.5rem;
}

.sub-card {
  background: #ffffff;
  border: 1px solid rgba(0, 0, 0, 0.07);
  border-radius: 20px;
  padding: 1.5rem;
  display: flex;
  flex-direction: column;
  gap: 1rem;
  transition: all 0.2s ease-in-out;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.015);
}

.sub-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.04);
}

.card-top {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  border-bottom: 1px solid #f1f5f9;
  padding-bottom: 10px;
}

.intern-meta {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.intern-name {
  font-size: 14.5px;
  font-weight: 700;
  color: #0f172a;
}

.intern-email {
  font-size: 11.5px;
  color: #64748b;
}

.status-indicator {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 10.5px;
  font-weight: 700;
  padding: 2px 8px;
  border-radius: 6px;
  text-transform: uppercase;
  letter-spacing: 0.02em;
}

.status-indicator.pending { background: #fef3c7; color: #d97706; }
.status-indicator.approved { background: #dcfce7; color: #166534; }
.status-indicator.rejected { background: #fee2e2; color: #991b1b; }

.card-mid {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.task-title {
  font-size: 14.5px;
  font-weight: 700;
  color: #1e293b;
  margin: 0;
}

.file-box {
  display: flex;
  align-items: center;
  gap: 6px;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  padding: 8px 10px;
}

.file-name {
  font-size: 12px;
  font-weight: 600;
  color: #334155;
  text-overflow: ellipsis;
  overflow: hidden;
  white-space: nowrap;
  max-width: 140px;
}

.file-size {
  font-size: 11px;
  color: #94a3b8;
}

.download-link {
  margin-left: auto;
  color: #64748b;
  transition: color 0.15s ease;
}

.download-link:hover {
  color: #0f172a;
}

.card-bottom {
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-top: 1px solid #f1f5f9;
  padding-top: 12px;
  margin-top: 4px;
}

.submitted-date {
  font-size: 11.5px;
  color: #94a3b8;
  font-weight: 500;
}

.review-status-info {
  display: flex;
  align-items: center;
  gap: 8px;
}

.score-badge {
  font-size: 11px;
  font-weight: 700;
  color: #0f172a;
  background: rgba(0,0,0,0.05);
  padding: 2px 6px;
  border-radius: 5px;
}

.review-btn {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  font-size: 12.5px;
  font-weight: 600;
  color: #000000;
  border: none;
  background: transparent;
  cursor: pointer;
  padding: 0;
}

.review-btn:hover {
  text-decoration: underline;
}

/* Modal dialog custom styling */
.modal-backdrop {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(15, 23, 42, 0.4);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal-card {
  background: #ffffff;
  border: 1px solid rgba(0,0,0,0.08);
  border-radius: 20px;
  width: 100%;
  max-width: 520px;
  box-shadow: 0 20px 40px rgba(0,0,0,0.1);
  overflow: hidden;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: #f8fafc;
  border-bottom: 1px solid #e2e8f0;
  padding: 14px 20px;
}

.modal-title {
  font-size: 15px;
  font-weight: 700;
  color: #0f172a;
  margin: 0;
}

.close-btn {
  background: transparent;
  border: none;
  font-size: 20px;
  color: #94a3b8;
  cursor: pointer;
}

.close-btn:hover {
  color: #0f172a;
}

.modal-body {
  padding: 1.5rem;
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

.meta-section {
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.meta-row {
  display: flex;
  justify-content: space-between;
  font-size: 12.5px;
}

.meta-label {
  color: #64748b;
}

.meta-val {
  color: #334155;
  text-align: right;
}

.review-form {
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

.outcome-radio {
  display: flex;
  gap: 10px;
}

.radio-box {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  height: 38px;
  font-size: 12px;
  font-weight: 600;
  color: #475569;
  cursor: pointer;
  transition: all 0.15s ease;
}

.radio-box input {
  display: none;
}

.radio-box.active {
  border-color: #000000;
  background: rgba(0,0,0,0.01);
  color: #0f172a;
}

.form-input {
  width: 100%;
  height: 38px;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  font-size: 13px;
  padding: 0 12px;
  color: #1e293b;
}

.form-textarea {
  width: 100%;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  font-size: 13px;
  padding: 10px 12px;
  color: #1e293b;
  resize: vertical;
}

.form-input:focus, .form-textarea:focus {
  border-color: #0f172a;
  outline: none;
}

.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  border-top: 1px solid #f1f5f9;
  padding-top: 1.25rem;
}

.btn-cancel {
  height: 36px;
  border-radius: 8px;
  font-size: 12.5px;
  font-weight: 500;
  padding: 0 14px;
  border: 1px solid #e2e8f0;
  background: transparent;
  color: #475569;
  cursor: pointer;
}

.btn-save {
  height: 36px;
  border-radius: 8px;
  font-size: 12.5px;
  font-weight: 600;
  padding: 0 14px;
  background: #000000;
  color: #ffffff;
  border: none;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.btn-save:hover {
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
