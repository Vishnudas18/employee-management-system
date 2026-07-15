<script setup lang="ts">
import { ref } from "vue";
import PageWrapper from "@/layout/PageWrapper.vue";
import { toast } from "vue-sonner";
import { 
  UploadCloud, 
  Calendar, 
  CheckCircle2, 
  Clock, 
  Play, 
  Loader2, 
  Sparkles,
  Link
} from "lucide-vue-next";

interface InternTask {
  id: number;
  title: string;
  description: string;
  dueDate: string;
  status: "Todo" | "In Progress" | "Completed";
  submittedFile?: string;
}

const tasks = ref<InternTask[]>([
  {
    id: 1,
    title: "Database Design Schema",
    description: "Design the initial SQL schema tables for interns, mentors, and system role permissions. Deliver as PDF.",
    dueDate: "2026-07-16",
    status: "In Progress",
  },
  {
    id: 2,
    title: "REST API Endpoint Docs",
    description: "Create Markdown documentation detailing routes, middleware headers, and request schemas.",
    dueDate: "2026-07-14",
    status: "Completed",
    submittedFile: "api_endpoints.md"
  },
  {
    id: 3,
    title: "Vite Project Routing Configuration",
    description: "Configure vue-router dynamic paths for Admin, HR, Mentor, and Intern dashboard layouts.",
    dueDate: "2026-07-19",
    status: "Todo",
  }
]);

// Upload State
const isUploading = ref(false);
const selectedTaskId = ref<number | null>(null);
const fileInput = ref<HTMLInputElement | null>(null);

function handleUploadClick(taskId: number) {
  selectedTaskId.value = taskId;
  if (fileInput.value) fileInput.value.click();
}

async function handleFileChange(event: Event) {
  const target = event.target as HTMLInputElement;
  const file = target.files?.[0];
  if (!file || selectedTaskId.value === null) return;

  isUploading.value = true;
  try {
    // Mock file upload delay
    await new Promise(resolve => setTimeout(resolve, 1200));
    
    const task = tasks.value.find(t => t.id === selectedTaskId.value);
    if (task) {
      task.status = "Completed";
      task.submittedFile = file.name;
    }
    toast.success(`Deliverable file "${file.name}" submitted successfully.`);
  } catch (error) {
    console.error("Upload failure:", error);
    toast.error("Failed to upload deliverable file.");
  } finally {
    isUploading.value = false;
    selectedTaskId.value = null;
    if (fileInput.value) fileInput.value.value = "";
  }
}

function updateStatus(taskId: number, newStatus: "In Progress" | "Completed") {
  const task = tasks.value.find(t => t.id === taskId);
  if (task) {
    task.status = newStatus;
    toast.success(`Task status updated to ${newStatus}.`);
  }
}

function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric"
  });
}
</script>

<template>
  <PageWrapper title="My Assignment Tasks" subtitle="Track deliverables, update progress, and upload project code files">
    <main class="tasks-body">
      <div class="tasks-container">
            
            <!-- Welcome Info Banner -->
            <div class="callout-card">
              <div class="callout-icon">
                <Sparkles :size="20" />
              </div>
              <div class="callout-content">
                <h3 class="callout-title">Workspace Deliverables</h3>
                <p class="callout-desc">
                  Keep track of task timelines, update status cards, and upload final deliverables directly to your technical mentor.
                </p>
              </div>
            </div>

            <!-- Upload hidden input -->
            <input 
              ref="fileInput"
              type="file" 
              class="hidden" 
              @change="handleFileChange" 
            />

            <!-- Tasks lists grouped by status -->
            <div class="tasks-columns">
              
              <!-- Column 1: TODO -->
              <div class="tasks-column">
                <div class="column-header">
                  <span class="column-dot bg-slate-400"></span>
                  <span class="column-title">To Do</span>
                  <span class="column-count">{{ tasks.filter(t => t.status === 'Todo').length }}</span>
                </div>

                <div class="tasks-list">
                  <div 
                    v-for="task in tasks.filter(t => t.status === 'Todo')" 
                    :key="task.id" 
                    class="task-card border-slate-100"
                  >
                    <h4 class="task-card-title">{{ task.title }}</h4>
                    <p class="task-card-desc">{{ task.description }}</p>

                    <div class="task-card-meta">
                      <div class="meta-due">
                        <Calendar :size="12" />
                        <span>Due: {{ formatDate(task.dueDate) }}</span>
                      </div>
                      
                      <button class="status-action-btn" @click="updateStatus(task.id, 'In Progress')">
                        Start Task
                        <Play :size="10" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Column 2: IN PROGRESS -->
              <div class="tasks-column">
                <div class="column-header">
                  <span class="column-dot bg-blue-500"></span>
                  <span class="column-title">In Progress</span>
                  <span class="column-count">{{ tasks.filter(t => t.status === 'In Progress').length }}</span>
                </div>

                <div class="tasks-list">
                  <div 
                    v-for="task in tasks.filter(t => t.status === 'In Progress')" 
                    :key="task.id" 
                    class="task-card border-blue-100"
                  >
                    <h4 class="task-card-title">{{ task.title }}</h4>
                    <p class="task-card-desc">{{ task.description }}</p>

                    <div class="task-card-meta">
                      <div class="meta-due text-blue-600">
                        <Clock :size="12" />
                        <span>Due: {{ formatDate(task.dueDate) }}</span>
                      </div>
                      
                      <button 
                        class="submit-deliverable-btn"
                        :disabled="isUploading"
                        @click="handleUploadClick(task.id)"
                      >
                        <Loader2 v-if="isUploading && selectedTaskId === task.id" :size="12" class="spin-icon" />
                        <UploadCloud v-else :size="12" />
                        Submit File
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Column 3: COMPLETED -->
              <div class="tasks-column">
                <div class="column-header">
                  <span class="column-dot bg-green-500"></span>
                  <span class="column-title">Completed</span>
                  <span class="column-count">{{ tasks.filter(t => t.status === 'Completed').length }}</span>
                </div>

                <div class="tasks-list">
                  <div 
                    v-for="task in tasks.filter(t => t.status === 'Completed')" 
                    :key="task.id" 
                    class="task-card border-green-100 is-completed"
                  >
                    <div class="completed-check">
                      <CheckCircle2 :size="14" class="text-green-500" />
                      <span class="completed-text">Completed</span>
                    </div>

                    <h4 class="task-card-title">{{ task.title }}</h4>
                    <p class="task-card-desc">{{ task.description }}</p>

                    <div v-if="task.submittedFile" class="submitted-file-wrap">
                      <Link :size="12" class="text-slate-400" />
                      <span class="submitted-file-name">{{ task.submittedFile }}</span>
                    </div>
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

.tasks-shell {
  display: flex;
  height: 100vh;
  width: 100vw;
  overflow: hidden;
  background: #ffffff;
  font-family: 'Outfit', system-ui, sans-serif;
}

.tasks-inset {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;
  overflow: hidden;
}

.tasks-body {
  flex: 1;
  overflow-y: auto;
  padding: 1.5rem 1.75rem 2rem;
  background: #fbfbfc;
}

.tasks-container {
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

.hidden {
  display: none;
}

/* Columns layout */
.tasks-columns {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 1.5rem;
  align-items: flex-start;
}

.tasks-column {
  background: #f8fafc;
  border: 1px solid #f1f5f9;
  border-radius: 20px;
  padding: 1.25rem;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.column-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 4px;
  padding: 0 4px;
}

.column-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
}

.column-title {
  font-size: 13.5px;
  font-weight: 700;
  color: #334155;
}

.column-count {
  margin-left: auto;
  font-size: 11px;
  font-weight: 700;
  color: #64748b;
  background: #cbd5e1;
  padding: 1px 6px;
  border-radius: 5px;
}

.tasks-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

/* Task Card */
.task-card {
  background: #ffffff;
  border: 1px solid rgba(0, 0, 0, 0.05);
  border-left-width: 4px;
  border-radius: 14px;
  padding: 1rem;
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.01);
  display: flex;
  flex-direction: column;
  gap: 8px;
  transition: all 0.15s ease;
}

.task-card:hover {
  transform: translateY(-1px);
  box-shadow: 0 8px 15px rgba(0,0,0,0.02);
}

.task-card.is-completed {
  opacity: 0.85;
}

.completed-check {
  display: flex;
  align-items: center;
  gap: 5px;
}

.completed-text {
  font-size: 10.5px;
  font-weight: 700;
  color: #166534;
  text-transform: uppercase;
  letter-spacing: 0.03em;
}

.task-card-title {
  font-size: 14px;
  font-weight: 700;
  color: #0f172a;
  margin: 0;
  line-height: 1.35;
}

.task-card-desc {
  font-size: 12px;
  color: #64748b;
  line-height: 1.4;
  margin: 0;
}

.task-card-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-top: 1px solid #f1f5f9;
  padding-top: 10px;
  margin-top: 4px;
}

.meta-due {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 11px;
  color: #94a3b8;
  font-weight: 600;
}

.status-action-btn {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  height: 24px;
  padding: 0 8px;
  border-radius: 6px;
  font-size: 10.5px;
  font-weight: 700;
  background: #f1f5f9;
  color: #334155;
  border: none;
  cursor: pointer;
  transition: background 0.15s ease;
}

.status-action-btn:hover {
  background: #e2e8f0;
}

.submit-deliverable-btn {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  height: 24px;
  padding: 0 8px;
  border-radius: 6px;
  font-size: 10.5px;
  font-weight: 700;
  background: #000000;
  color: #ffffff;
  border: none;
  cursor: pointer;
}

.submitted-file-wrap {
  display: flex;
  align-items: center;
  gap: 4px;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  padding: 4px 8px;
  border-radius: 6px;
  width: fit-content;
}

.submitted-file-name {
  font-size: 11px;
  font-weight: 600;
  color: #475569;
}

.spin-icon {
  animation: spin 1s linear infinite;
}

@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}
</style>
