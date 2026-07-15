<script setup lang="ts">
import { ref, computed } from "vue";
import PageWrapper from "@/layout/PageWrapper.vue";
import { BookOpen, Search, ArrowRight, BookMarked } from "lucide-vue-next";

interface DocumentItem {
  id: number;
  title: string;
  category: "Onboarding" | "Policies" | "Guides";
  description: string;
  readingTime: string;
  articlesCount: number;
}

const searchQuery = ref("");
const selectedCategory = ref("all");

const documents = ref<DocumentItem[]>([
  {
    id: 1,
    title: "HR Onboarding Playbook",
    category: "Onboarding",
    description: "Standard operating procedures for registering, credentialing, and verifying HR credentials.",
    readingTime: "8 min read",
    articlesCount: 12,
  },
  {
    id: 2,
    title: "Intern Internship Policy",
    category: "Policies",
    description: "Guidelines detailing attendance criteria, grading metrics, stipend payouts, and clocking regulations.",
    readingTime: "12 min read",
    articlesCount: 5,
  },
  {
    id: 3,
    title: "RBAC Security Administration",
    category: "Guides",
    description: "Developer guide to configuring system endpoints, checking role parameters, and updating security tables.",
    readingTime: "15 min read",
    articlesCount: 8,
  },
  {
    id: 4,
    title: "Technical Mentor Guidelines",
    category: "Guides",
    description: "Recommendations for evaluation metrics, scheduling progress reviews, and recording feedback.",
    readingTime: "6 min read",
    articlesCount: 4,
  },
  {
    id: 5,
    title: "Company General Code of Conduct",
    category: "Policies",
    description: "Organizational compliance directives, security guidelines, and workspace ethics rules.",
    readingTime: "10 min read",
    articlesCount: 10,
  }
]);

const filteredDocs = computed(() => {
  return documents.value.filter(doc => {
    const matchesSearch = 
      doc.title.toLowerCase().includes(searchQuery.value.toLowerCase()) || 
      doc.description.toLowerCase().includes(searchQuery.value.toLowerCase());
    
    const matchesCategory = 
      selectedCategory.value === "all" || 
      doc.category === selectedCategory.value;

    return matchesSearch && matchesCategory;
  });
});
</script>

<template>
  <PageWrapper title="Documentation &amp; Playbooks" subtitle="Browse onboarding manuals, compliance guidelines, and system guides">
    <main class="doc-body">
      <div class="doc-container">
            
            <!-- Welcome Info -->
            <div class="callout-card">
              <div class="callout-icon">
                <BookMarked :size="20" />
              </div>
              <div class="callout-content">
                <h3 class="callout-title">Knowledge Library</h3>
                <p class="callout-desc">
                  Access all company playbooks, compliance guidelines, and developer reference manuals in one place.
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
                  placeholder="Search playbooks, guides, or manuals..."
                  class="search-input"
                />
              </div>
              
              <div class="category-tabs">
                <button 
                  class="tab-btn" 
                  :class="{ active: selectedCategory === 'all' }" 
                  @click="selectedCategory = 'all'"
                >
                  All Articles
                </button>
                <button 
                  class="tab-btn" 
                  :class="{ active: selectedCategory === 'Onboarding' }" 
                  @click="selectedCategory = 'Onboarding'"
                >
                  Onboarding
                </button>
                <button 
                  class="tab-btn" 
                  :class="{ active: selectedCategory === 'Policies' }" 
                  @click="selectedCategory = 'Policies'"
                >
                  Policies
                </button>
                <button 
                  class="tab-btn" 
                  :class="{ active: selectedCategory === 'Guides' }" 
                  @click="selectedCategory = 'Guides'"
                >
                  Guides
                </button>
              </div>
            </div>

            <!-- Empty State -->
            <div v-if="filteredDocs.length === 0" class="empty-state">
              <div class="empty-illustration">
                <BookOpen :size="48" class="text-slate-200" />
              </div>
              <h3 class="empty-title">No documents matched</h3>
              <p class="empty-desc">Try refining your search terms or selecting another category.</p>
            </div>

            <!-- Documents Grid -->
            <div v-else class="docs-grid">
              <div v-for="doc in filteredDocs" :key="doc.id" class="doc-card">
                
                <div class="card-meta">
                  <span class="category-badge" :class="doc.category.toLowerCase()">
                    {{ doc.category }}
                  </span>
                  <span class="read-time">{{ doc.readingTime }}</span>
                </div>

                <h3 class="doc-title">{{ doc.title }}</h3>
                <p class="doc-desc">{{ doc.description }}</p>

                <div class="card-footer">
                  <span class="articles-count">{{ doc.articlesCount }} articles published</span>
                  <button class="read-btn">
                    Read Handbook
                    <ArrowRight :size="14" />
                  </button>
                </div>

              </div>
            </div>

          </div>
    </main>
  </PageWrapper>
</template>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&display=swap');

.doc-shell {
  display: flex;
  height: 100vh;
  width: 100vw;
  overflow: hidden;
  background: #ffffff;
  font-family: 'Outfit', system-ui, sans-serif;
}

.doc-inset {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;
  overflow: hidden;
}

.doc-body {
  flex: 1;
  overflow-y: auto;
  padding: 1.5rem 1.75rem 2rem;
  background: #fbfbfc;
}

.doc-container {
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

.category-tabs {
  display: flex;
  align-items: center;
  background: #f1f5f9;
  padding: 4px;
  border-radius: 10px;
  gap: 2px;
}

.tab-btn {
  height: 30px;
  padding: 0 12px;
  border-radius: 6px;
  font-size: 12px;
  font-weight: 600;
  border: none;
  background: transparent;
  color: #64748b;
  cursor: pointer;
  transition: all 0.15s ease;
}

.tab-btn.active {
  background: #ffffff;
  color: #0f172a;
  box-shadow: 0 1px 3px rgba(0,0,0,0.05);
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

/* Grid of Cards */
.docs-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(310px, 1fr));
  gap: 1.5rem;
}

.doc-card {
  background: #ffffff;
  border: 1px solid rgba(0, 0, 0, 0.07);
  border-radius: 20px;
  padding: 1.5rem;
  display: flex;
  flex-direction: column;
  gap: 12px;
  transition: all 0.2s ease-in-out;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.01);
}

.doc-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.03);
}

.card-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.category-badge {
  font-size: 10px;
  font-weight: 700;
  padding: 2px 8px;
  border-radius: 5px;
  text-transform: uppercase;
  letter-spacing: 0.03em;
}

.category-badge.onboarding { background: #eff6ff; color: #1e40af; }
.category-badge.policies { background: #fef2f2; color: #991b1b; }
.category-badge.guides { background: #f0fdf4; color: #166534; }

.read-time {
  font-size: 11px;
  font-weight: 500;
  color: #94a3b8;
}

.doc-title {
  font-size: 15.5px;
  font-weight: 700;
  color: #0f172a;
  margin: 0;
}

.doc-desc {
  font-size: 12.5px;
  color: #64748b;
  line-height: 1.45;
  margin: 0;
  min-height: 52px;
}

.card-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-top: 1px solid #f1f5f9;
  padding-top: 12px;
  margin-top: 4px;
}

.articles-count {
  font-size: 11.5px;
  color: #94a3b8;
  font-weight: 500;
}

.read-btn {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  font-weight: 600;
  color: #000000;
  border: none;
  background: transparent;
  cursor: pointer;
  transition: transform 0.15s ease;
  padding: 0;
}

.read-btn:hover {
  transform: translateX(2px);
}
</style>
