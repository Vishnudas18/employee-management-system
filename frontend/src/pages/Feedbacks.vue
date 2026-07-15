<script setup lang="ts">
import { ref, computed, onMounted } from "vue";
import PageWrapper from "@/layout/PageWrapper.vue";
import { toast } from "vue-sonner";
import { MessageSquare, Star, User, Loader2, Send, Search, Filter } from "lucide-vue-next";
import authService from "@/services/authService";

interface FeedbackItem {
  id: number;
  mentorName: string;
  internName: string;
  rating: number;
  comments: string;
  createdAt: string;
}

const role = ref("");
const username = ref("");
const isLoading = ref(true);

// Mentor Mode States
const selectedIntern = ref("");
const rating = ref(5);
const comments = ref("");
const isSubmitting = ref(false);

// Intern Mode States
const feedbacks = ref<FeedbackItem[]>([]);
const searchQuery = ref("");
const ratingFilter = ref("all");

// Mock list of interns for Mentors to choose
const internsList = [
  { id: "1", name: "Daniel Kim" },
  { id: "2", name: "Emily Carter" },
  { id: "3", name: "James Okafor" }
];

async function fetchFeedbacks() {
  isLoading.value = true;
  try {
    // Mock fetch feedbacks
    await new Promise(resolve => setTimeout(resolve, 600));
    feedbacks.value = [
      {
        id: 1,
        mentorName: "Marcus Aurelius",
        internName: "Daniel Kim",
        rating: 5,
        comments: "Exceptional analytical skills demonstrated during database schema review. Follows best indexing patterns.",
        createdAt: "2026-07-13T10:15:00Z"
      },
      {
        id: 2,
        mentorName: "Ada Lovelace",
        internName: "Daniel Kim",
        rating: 4,
        comments: "Good code quality on auth middleware. Could optimize token decryption routines slightly.",
        createdAt: "2026-07-11T14:40:00Z"
      }
    ];
  } catch (error) {
    console.error("Failed to load feedbacks:", error);
    toast.error("Unable to load feedback board.");
  } finally {
    isLoading.value = false;
  }
}

async function handleAddFeedback() {
  if (!selectedIntern.value) {
    toast.error("Please select an Intern.");
    return;
  }
  if (!comments.value.trim()) {
    toast.error("Please enter feedback comments.");
    return;
  }

  isSubmitting.value = true;
  try {
    await new Promise(resolve => setTimeout(resolve, 800));
    const internName = internsList.find(i => i.id === selectedIntern.value)?.name || "Intern";
    
    toast.success(`Feedback submitted successfully for ${internName}.`);
    selectedIntern.value = "";
    rating.value = 5;
    comments.value = "";
  } catch (error) {
    console.error("Failed to submit feedback:", error);
    toast.error("Could not submit feedback.");
  } finally {
    isSubmitting.value = false;
  }
}

const filteredFeedbacks = computed(() => {
  return feedbacks.value.filter(item => {
    const mentorMatch = item.mentorName.toLowerCase().includes(searchQuery.value.toLowerCase());
    const commentMatch = item.comments.toLowerCase().includes(searchQuery.value.toLowerCase());
    const matchesSearch = mentorMatch || commentMatch;

    const matchesRating = ratingFilter.value === "all" || item.rating.toString() === ratingFilter.value;

    return matchesSearch && matchesRating;
  });
});

function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric"
  });
}

onMounted(() => {
  const user = authService.getUser();
  role.value = user?.role || "";
  username.value = user?.name || "";

  if (role.value === "Intern") {
    fetchFeedbacks();
  } else {
    isLoading.value = false;
  }
});
</script>

<template>
  <PageWrapper title="Feedback Board" subtitle="Review feedback ratings or record evaluations for interns">
    <main class="feedback-body">
      <div class="feedback-container">
            
            <!-- Welcome Info Banner -->
            <div class="callout-card">
              <div class="callout-icon">
                <MessageSquare :size="20" />
              </div>
              <div class="callout-content">
                <h3 class="callout-title">{{ role === 'Mentor' ? 'Share Evaluation Feedback' : 'My Performance Feedback' }}</h3>
                <p class="callout-desc">
                  {{ role === 'Mentor' 
                    ? 'Submit comments and assign star ratings to interns based on their deliverables.' 
                    : 'Review ratings, insights, and recommendations shared by your technical mentors.' 
                  }}
                </p>
              </div>
            </div>

            <!-- MENTOR MODE: CREATE FEEDBACK FORM -->
            <div v-if="role === 'Mentor'" class="form-card">
              <div class="card-header-custom">
                <h3 class="panel-title">Submit Performance Review</h3>
                <p class="panel-subtitle">Provide details of progress evaluations.</p>
              </div>

              <form @submit.prevent="handleAddFeedback" class="feedback-form">
                
                <!-- Intern Dropdown -->
                <div class="form-field">
                  <label for="internSelect" class="field-label">Target Intern</label>
                  <div class="select-wrap">
                    <User :size="14" class="select-icon" />
                    <select id="internSelect" v-model="selectedIntern" class="form-select">
                      <option value="">Choose an intern...</option>
                      <option v-for="intern in internsList" :key="intern.id" :value="intern.id">
                        {{ intern.name }}
                      </option>
                    </select>
                  </div>
                </div>

                <!-- Rating stars -->
                <div class="form-field">
                  <span class="field-label">Star Rating Evaluation</span>
                  <div class="stars-selector">
                    <button 
                      v-for="star in 5" 
                      :key="star" 
                      type="button" 
                      class="star-btn"
                      @click="rating = star"
                    >
                      <Star 
                        :size="22" 
                        :fill="star <= rating ? '#eab308' : 'none'" 
                        :class="star <= rating ? 'text-yellow-500' : 'text-slate-300'"
                      />
                    </button>
                  </div>
                </div>

                <!-- Comments -->
                <div class="form-field">
                  <label for="comments" class="field-label">Feedback Details</label>
                  <textarea
                    id="comments"
                    v-model="comments"
                    placeholder="Specify review details (strengths, areas of improvement)..."
                    rows="5"
                    class="form-textarea"
                  ></textarea>
                </div>

                <div class="form-actions">
                  <button type="submit" class="submit-btn" :disabled="isSubmitting">
                    <Loader2 v-if="isSubmitting" :size="14" class="spin-icon" />
                    <Send v-else :size="14" />
                    Submit Review
                  </button>
                </div>

              </form>
            </div>

            <!-- INTERN MODE: BROWSE FEEDBACKS RECEIVED -->
            <div v-else-if="role === 'Intern'" class="browse-section">
              
              <!-- Search and Filter Toolbar -->
              <div class="toolbar-section">
                <div class="search-box">
                  <Search :size="16" class="search-icon" />
                  <input
                    v-model="searchQuery"
                    type="text"
                    placeholder="Search by mentor name or comments..."
                    class="search-input"
                  />
                </div>
                
                <div class="filter-controls">
                  <div class="select-wrap">
                    <Filter :size="14" class="filter-icon" />
                    <select v-model="ratingFilter" class="filter-select">
                      <option value="all">All Ratings</option>
                      <option value="5">5 Stars Only</option>
                      <option value="4">4 Stars Only</option>
                      <option value="3">3 Stars Only</option>
                      <option value="2">2 Stars Only</option>
                      <option value="1">1 Star Only</option>
                    </select>
                  </div>
                </div>
              </div>

              <!-- Loading indicator -->
              <div v-if="isLoading" class="loader-wrap">
                <Loader2 :size="32" class="spin-icon text-slate-400" />
                <p class="loader-text">Loading feedbacks board...</p>
              </div>

              <!-- Empty State -->
              <div v-else-if="filteredFeedbacks.length === 0" class="empty-state">
                <div class="empty-illustration">
                  <MessageSquare :size="48" class="text-slate-200" />
                </div>
                <h3 class="empty-title">No feedbacks found</h3>
                <p class="empty-desc">You haven't received any feedback reviews matching your filters yet.</p>
              </div>

              <!-- Feedbacks List -->
              <div v-else class="feedbacks-list">
                <div v-for="item in filteredFeedbacks" :key="item.id" class="feedback-card">
                  <div class="card-header-feedback">
                    <div class="mentor-meta">
                      <span class="mentor-name">{{ item.mentorName }}</span>
                      <span class="mentor-title">Technical Mentor</span>
                    </div>
                    <div class="rating-display">
                      <Star 
                        v-for="star in 5" 
                        :key="star" 
                        :size="14" 
                        :fill="star <= item.rating ? '#eab308' : 'none'" 
                        :class="star <= item.rating ? 'text-yellow-500' : 'text-slate-200'"
                      />
                    </div>
                  </div>

                  <p class="feedback-comments">"{{ item.comments }}"</p>

                  <div class="card-footer-feedback">
                    <span class="feedback-date">Received on {{ formatDate(item.createdAt) }}</span>
                  </div>
                </div>
              </div>

            </div>

          </div>
    </main>
  </PageWrapper>
</template>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&display=swap');

.feedback-shell {
  display: flex;
  height: 100vh;
  width: 100vw;
  overflow: hidden;
  background: #ffffff;
  font-family: 'Outfit', system-ui, sans-serif;
}

.feedback-inset {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;
  overflow: hidden;
}

.feedback-body {
  flex: 1;
  overflow-y: auto;
  padding: 1.5rem 1.75rem 2rem;
  background: #fbfbfc;
}

.feedback-container {
  max-width: 860px;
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

/* Form panel styling (Mentors) */
.form-card {
  background: #ffffff;
  border: 1px solid rgba(0, 0, 0, 0.08);
  border-radius: 20px;
  padding: 2rem;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.02);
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

.feedback-form {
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

.select-wrap {
  position: relative;
  display: flex;
  align-items: center;
}

.select-icon {
  position: absolute;
  left: 12px;
  color: #94a3b8;
  pointer-events: none;
}

.form-select {
  width: 100%;
  height: 38px;
  padding: 0 32px 0 36px;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  font-size: 13px;
  font-family: inherit;
  color: #1e293b;
  appearance: none;
  background-color: #ffffff;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%2394a3b8' stroke-width='2.5'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' d='M19.5 8.25l-7.5 7.5-7.5-7.5'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: calc(100% - 12px) center;
  background-size: 12px;
}

.stars-selector {
  display: flex;
  gap: 4px;
}

.star-btn {
  background: transparent;
  border: none;
  cursor: pointer;
  padding: 0;
  transition: transform 0.15s ease;
}

.star-btn:hover {
  transform: scale(1.15);
}

.form-textarea {
  width: 100%;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  font-size: 13px;
  font-family: inherit;
  padding: 10px 12px;
  color: #1e293b;
  resize: vertical;
}

.form-select:focus, .form-textarea:focus {
  border-color: #0f172a;
  outline: none;
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  border-top: 1px solid #f1f5f9;
  padding-top: 1.25rem;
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

/* Toolbar styling (Interns) */
.toolbar-section {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1.25rem;
  background: #ffffff;
  border: 1px solid rgba(0, 0, 0, 0.05);
  border-radius: 16px;
  padding: 12px 16px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.015);
  margin-bottom: 1.25rem;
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
}

.search-input:focus {
  border-color: #0f172a;
  outline: none;
}

.filter-controls {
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
}

.filter-select:focus {
  border-color: #0f172a;
  outline: none;
}

/* Loader */
.loader-wrap {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 4rem 2rem;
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
  padding: 5rem 2rem;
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

/* Feedbacks List */
.feedbacks-list {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

.feedback-card {
  background: #ffffff;
  border: 1px solid rgba(0, 0, 0, 0.08);
  border-radius: 20px;
  padding: 1.5rem;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.01);
  display: flex;
  flex-direction: column;
  gap: 12px;
  transition: all 0.2s ease;
}

.feedback-card:hover {
  transform: translateY(-1px);
  box-shadow: 0 8px 20px rgba(0,0,0,0.03);
}

.card-header-feedback {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  border-bottom: 1px solid #f1f5f9;
  padding-bottom: 8px;
}

.mentor-meta {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.mentor-name {
  font-size: 14.5px;
  font-weight: 700;
  color: #0f172a;
}

.mentor-title {
  font-size: 11px;
  color: #94a3b8;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.03em;
}

.rating-display {
  display: flex;
  gap: 2px;
}

.feedback-comments {
  font-size: 13.5px;
  color: #475569;
  line-height: 1.5;
  margin: 0;
  font-style: italic;
}

.card-footer-feedback {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 4px;
}

.feedback-date {
  font-size: 11.5px;
  color: #94a3b8;
  font-weight: 500;
}
</style>
