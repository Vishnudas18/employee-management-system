<script setup lang="ts">
import { ref, computed, onMounted } from "vue";
import { useRouter } from "vue-router";

import PageWrapper from "@/layout/PageWrapper.vue";

import {
  Users,
  UserPlus,
  TrendingUp,
  TrendingDown,
  ArrowUpRight,
  Building2,
} from "lucide-vue-next";

import { dashboardApi } from "@/services/api";

const router = useRouter();

// ── KPI cards ────────────────────────────────────────────────────────────────
const stats = ref([
  {
    id: "total-interns",
    label: "Total Interns",
    value: "0",
    changePct: "+4.4%",
    positive: true,
    period: "vs last month",
    icon: Users,
    accent: "#000000",
    border: "rgba(0,0,0,0.12)",
    glow: "rgba(0,0,0,0.02)",
    iconBg: "rgba(0,0,0,0.06)",
  },
  {
    id: "total-hr",
    label: "Total HR",
    value: "0",
    changePct: "+1",
    positive: true,
    period: "this month",
    icon: Users,
    accent: "#000000",
    border: "rgba(0,0,0,0.12)",
    glow: "rgba(0,0,0,0.02)",
    iconBg: "rgba(0,0,0,0.06)",
  },
  {
    id: "total-mentors",
    label: "Total Mentors",
    value: "0",
    changePct: "+8.2%",
    positive: true,
    period: "vs last month",
    icon: Users,
    accent: "#000000",
    border: "rgba(0,0,0,0.12)",
    glow: "rgba(0,0,0,0.02)",
    iconBg: "rgba(0,0,0,0.06)",
  },
  {
    id: "average-attendance",
    label: "Average Attendance",
    value: "0%",
    changePct: "+2.5%",
    positive: true,
    period: "vs last month",
    icon: TrendingUp,
    accent: "#000000",
    border: "rgba(0,0,0,0.12)",
    glow: "rgba(0,0,0,0.02)",
    iconBg: "rgba(0,0,0,0.06)",
  },
]);

// ── Department breakdown ──────────────────────────────────────────────────────
const departments = ref([
  { name: "Engineering",  count: 82,  pct: 29, color: "#000000" },
  { name: "Marketing",    count: 44,  pct: 15, color: "#33b5f5" },
  { name: "Sales",        count: 61,  pct: 21, color: "#008fd8" },
  { name: "HR",           count: 23,  pct:  8, color: "#0076b5" },
  { name: "Finance",      count: 37,  pct: 13, color: "#00c3ff" },
  { name: "Operations",   count: 37,  pct: 13, color: "#66caff" },
]);

const maxDeptCount = computed(() => Math.max(...departments.value.map(d => d.count)));

// ── Recent activity ───────────────────────────────────────────────────────────
const activities = ref([
  { id: 1, type: "hire",      name: "Sarah Johnson",   dept: "Engineering", action: "joined the team",    time: "2 min ago",  avatar: "SJ" },
  { id: 2, type: "leave",     name: "Marcus Williams", dept: "Sales",       action: "leave approved",     time: "1 hr ago",   avatar: "MW" },
  { id: 3, type: "promotion", name: "Priya Sharma",    dept: "Marketing",   action: "promoted to Lead",   time: "3 hr ago",   avatar: "PS" },
  { id: 4, type: "hire",      name: "Daniel Kim",      dept: "Finance",     action: "joined the team",    time: "Yesterday",  avatar: "DK" },
  { id: 5, type: "offboard",  name: "Emily Carter",    dept: "HR",          action: "offboarded",         time: "2 days ago", avatar: "EC" },
  { id: 6, type: "promotion", name: "James Okafor",    dept: "Operations",  action: "promoted to Senior", time: "2 days ago", avatar: "JO" },
]);

const activityMeta: Record<string, { color: string; bg: string; label: string }> = {
  hire:      { color: "#000000", bg: "rgba(0,0,0,0.06)",  label: "New Hire"    },
  leave:     { color: "#4b5563", bg: "rgba(75,85,99,0.08)",  label: "Leave"       },
  promotion: { color: "#000000", bg: "rgba(0,0,0,0.08)", label: "Promotion"   },
  offboard:  { color: "#374151", bg: "rgba(55,65,81,0.08)",  label: "Offboarding" },
};

// ── Quick actions ─────────────────────────────────────────────────────────────
const quickActions = [
  { label: "Add Employee",   icon: UserPlus,   path: "/employees/add", accent: "#000000" },
  { label: "View All Staff", icon: Users,      path: "/employees",     accent: "#0076b5" },
  { label: "Departments",    icon: Building2,  path: "/departments",   accent: "#008fd8" },
  { label: "Reports",        icon: TrendingUp, path: "/reports",       accent: "#00c3ff" },
];

// ── Sparkline bars ────────────────────────────────────────────────────────────
const sparkBars  = [62, 70, 68, 75, 72, 80, 79, 84, 82, 88, 85, 91];
const sparkMax   = Math.max(...sparkBars);
const sparkMonths = ["Aug","Sep","Oct","Nov","Dec","Jan","Feb","Mar","Apr","May","Jun","Jul"];

// ── Count-up animation ────────────────────────────────────────────────────────
const animatedStats = ref(stats.value.map(() => 0));

async function fetchStats() {
  try {
    const response = await dashboardApi.getStats();
    if (response.data) {
      stats.value[0].value = (response.data.totalInterns || 0).toString();
      stats.value[1].value = (response.data.totalHR || 0).toString();
      stats.value[2].value = (response.data.totalMentors || 0).toString();
      stats.value[3].value = (response.data.averageAttendance || 0).toString() + "%";
    }
  } catch (error) {
    console.error("Failed to load dashboard stats:", error);
  }
}



function triggerAnimations() {
  stats.value.forEach((s, i) => {
    const target = parseFloat(s.value.replace(/[^0-9.]/g, ""));
    if (isNaN(target)) {
      animatedStats.value[i] = 0;
      return;
    }
    let current = 0;
    const step = target / 40;
    const timer = setInterval(() => {
      current = Math.min(current + step, target);
      animatedStats.value[i] = current;
      if (current >= target) clearInterval(timer);
    }, 16);
  });
}

onMounted(async () => {
  await fetchStats();
  triggerAnimations();
});

function formatAnimated(idx: number, original: string): string {
  const v = animatedStats.value[idx];
  if (original.startsWith("$")) {
    return original.replace(/[0-9,]+/g, Math.round(v).toLocaleString());
  }
  if (original.endsWith("%")) return v.toFixed(1) + "%";
  return Math.round(v).toString();
}

// ── Export handler ────────────────────────────────────────────────────────────
function handleExportCsv() {
  const csv = ["Name,Department,Status",
    "Sarah Johnson,Engineering,Active",
    "Marcus Williams,Sales,On Leave",
  ].join("\n");
  const a = Object.assign(document.createElement("a"), {
    href: URL.createObjectURL(new Blob([csv], { type: "text/csv" })),
    download: "employees.csv",
  });
  a.click();
}
</script>

<template>
  <PageWrapper
    title="Dashboard"
    subtitle="Welcome back, Admin"
    @export-csv="handleExportCsv"
  >

        <!-- Scrollable body -->
        <main class="dash-body">

          <!-- ═══ KPI STAT CARDS ═══════════════════════════════════════ -->
          <section class="stats-grid">
            <div
              v-for="(stat, i) in stats"
              :key="stat.id"
              :id="stat.id"
              class="stat-card"
              :style="{ borderColor: stat.border, boxShadow: `0 0 30px ${stat.glow}` }"
            >
              <div class="stat-gradient" />

              <div class="stat-top">
                <span class="stat-label">{{ stat.label }}</span>
                <div class="stat-icon-wrap" :style="{ background: stat.iconBg, color: stat.accent }">
                  <component :is="stat.icon" :size="16" :stroke-width="1.9" />
                </div>
              </div>

              <div class="stat-value" :style="{ color: stat.accent }">
                {{ formatAnimated(i, stat.value) }}
              </div>

              <div class="stat-footer">
                <span class="stat-change" :class="stat.positive ? 'change-up' : 'change-down'">
                  <component :is="stat.positive ? TrendingUp : TrendingDown" :size="11" :stroke-width="2.5" />
                  {{ stat.changePct }}
                </span>
                <span class="stat-period">{{ stat.period }}</span>
              </div>
            </div>
          </section>

          <!-- ═══ MIDDLE ROW ════════════════════════════════════════════ -->
          <div class="middle-row">

            <!-- Headcount sparkline -->
            <div class="card spark-card">
              <div class="card-header">
                <div>
                  <h2 class="card-title">Headcount Trend</h2>
                  <p class="card-sub">Last 12 months</p>
                </div>
                <div class="trend-badge">
                  <TrendingUp :size="12" :stroke-width="2.5" />
                  +22.4%
                </div>
              </div>
              <div class="spark-bars">
                <div v-for="(bar, idx) in sparkBars" :key="idx" class="spark-bar-wrap">
                  <div
                    class="spark-bar"
                    :style="{
                      height: (bar / sparkMax * 100) + '%',
                      background: idx === sparkBars.length - 1
                        ? 'linear-gradient(180deg,#9ca3af 0%,#000000 100%)'
                        : 'rgba(0,0,0,0.08)',
                    }"
                  />
                </div>
              </div>
              <div class="spark-labels">
                <span v-for="m in sparkMonths" :key="m">{{ m }}</span>
              </div>
            </div>

            <!-- Department breakdown -->
            <div class="card dept-card">
              <div class="card-header">
                <div>
                  <h2 class="card-title">Departments</h2>
                  <p class="card-sub">By headcount</p>
                </div>
                <button class="card-link" @click="router.push('/departments')">
                  View all <ArrowUpRight :size="13" :stroke-width="2.2" />
                </button>
              </div>
              <div class="dept-list">
                <div v-for="dept in departments" :key="dept.name" class="dept-row">
                  <div class="dept-meta">
                    <span class="dept-dot" :style="{ background: dept.color }" />
                    <span class="dept-name">{{ dept.name }}</span>
                    <span class="dept-count">{{ dept.count }}</span>
                  </div>
                  <div class="dept-bar-bg">
                    <div class="dept-bar-fill" :style="{ width: (dept.count / maxDeptCount * 100) + '%', background: dept.color }" />
                  </div>
                  <span class="dept-pct">{{ dept.pct }}%</span>
                </div>
              </div>
            </div>
          </div>

          <!-- ═══ BOTTOM ROW ═════════════════════════════════════════════ -->
          <div class="bottom-row">

            <!-- Recent Activity -->
            <div class="card activity-card">
              <div class="card-header">
                <div>
                  <h2 class="card-title">Recent Activity</h2>
                  <p class="card-sub">Latest workforce changes</p>
                </div>
                <button class="card-link" @click="router.push('/employees')">
                  View all <ArrowUpRight :size="13" :stroke-width="2.2" />
                </button>
              </div>
              <div class="activity-list">
                <div v-for="act in activities" :key="act.id" class="activity-row">
                  <div class="act-avatar" :style="{ background: activityMeta[act.type].bg, color: activityMeta[act.type].color }">
                    {{ act.avatar }}
                  </div>
                  <div class="act-body">
                    <div class="act-top">
                      <span class="act-name">{{ act.name }}</span>
                      <span class="act-badge" :style="{ color: activityMeta[act.type].color, background: activityMeta[act.type].bg }">
                        {{ activityMeta[act.type].label }}
                      </span>
                    </div>
                    <p class="act-desc"><span class="act-dept">{{ act.dept }}</span> · {{ act.action }}</p>
                  </div>
                  <span class="act-time">{{ act.time }}</span>
                </div>
              </div>
            </div>

            <!-- Right col -->
            <div class="right-col">

              <!-- Quick Actions -->
              <div class="card quick-card">
                <div class="card-header">
                  <h2 class="card-title">Quick Actions</h2>
                </div>
                <div class="quick-grid">
                  <button
                    v-for="qa in quickActions"
                    :key="qa.label"
                    class="quick-btn"
                    :style="{ '--qa-accent': qa.accent }"
                    @click="router.push(qa.path)"
                  >
                    <div class="quick-icon">
                      <component :is="qa.icon" :size="18" :stroke-width="1.8" />
                    </div>
                    <span class="quick-label">{{ qa.label }}</span>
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

/* Shell styling is now managed by PageWrapper.vue */

/* ══ Body ═════════════════════════════════════════════════════════════════ */
.dash-body {
  flex: 1;
  overflow-y: auto;
  padding: 1.5rem 1.75rem 2rem;
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
  scrollbar-width: thin;
  scrollbar-color: rgba(0,160,243,0.2) transparent;
  background: #ffffff;
}

/* ══ KPI Grid ════════════════════════════════════════════════════════════ */
.stats-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 1rem;
}

.stat-card {
  position: relative;
  border-radius: 18px;
  border: 1px solid;
  padding: 1.25rem 1.25rem 1rem;
  overflow: hidden;
  background: #ffffff;
  box-shadow: 0 2px 8px rgba(0,160,243,0.06);
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.stat-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 24px rgba(0,160,243,0.12);
}

.stat-gradient {
  position: absolute;
  inset: 0;
  pointer-events: none;
  border-radius: inherit;
}

.stat-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 0.75rem;
  position: relative;
}

.stat-label {
  font-size: 11px;
  font-weight: 700;
  color: #9ca3af;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}

.stat-icon-wrap {
  width: 32px;
  height: 32px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.stat-value {
  font-size: 2rem;
  font-weight: 800;
  letter-spacing: -0.04em;
  line-height: 1;
  position: relative;
}

.stat-footer {
  display: flex;
  align-items: center;
  gap: 7px;
  margin-top: 0.6rem;
  position: relative;
}

.stat-change {
  display: flex;
  align-items: center;
  gap: 3px;
  font-size: 11.5px;
  font-weight: 700;
  padding: 2px 7px;
  border-radius: 999px;
}

.change-up   { color: #000000; background: rgba(0,0,0,0.06); }
.change-down { color: #4b5563; background: rgba(0,0,0,0.06); }

.stat-period {
  font-size: 11px;
  color: #9ca3af;
  font-weight: 500;
}

/* ══ Shared card ═════════════════════════════════════════════════════════ */
.card {
  background: #ffffff;
  border: 1px solid #e5e7eb;
  border-radius: 18px;
  padding: 1.25rem 1.25rem 1rem;
  box-shadow: 0 2px 8px rgba(0,0,0,0.03);
  transition: border-color 0.2s, box-shadow 0.2s;
}

.card:hover {
  border-color: #cbd5e1;
  box-shadow: 0 4px 16px rgba(0,0,0,0.06);
}

.card-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  margin-bottom: 1rem;
}

.card-title {
  font-size: 14px;
  font-weight: 700;
  color: #000000;
  letter-spacing: -0.02em;
  margin: 0;
}

.card-sub {
  font-size: 11.5px;
  color: #6b7280;
  margin: 3px 0 0;
}

.card-link {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  font-weight: 600;
  font-family: 'Outfit', system-ui, sans-serif;
  color: #000000;
  background: none;
  border: none;
  cursor: pointer;
  padding: 3px 8px;
  border-radius: 8px;
  transition: background 0.15s, color 0.15s;
  margin-top: 2px;
}

.card-link:hover {
  background: rgba(0,0,0,0.05);
  color: #000000;
}

/* ══ Middle row ══════════════════════════════════════════════════════════ */
.middle-row {
  display: grid;
  grid-template-columns: 1fr 380px;
  gap: 1rem;
}

/* ── Sparkline ── */
.spark-card { display: flex; flex-direction: column; }

.trend-badge {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  font-weight: 700;
  color: #000000;
  background: rgba(0,0,0,0.06);
  padding: 4px 10px;
  border-radius: 999px;
}

.spark-bars {
  display: flex;
  align-items: flex-end;
  gap: 5px;
  height: 100px;
  padding-bottom: 2px;
}

.spark-bar-wrap {
  flex: 1;
  height: 100%;
  display: flex;
  align-items: flex-end;
}

.spark-bar {
  width: 100%;
  border-radius: 4px 4px 2px 2px;
  min-height: 4px;
  transition: height 0.6s cubic-bezier(0.4,0,0.2,1);
}

.spark-labels {
  display: flex;
  justify-content: space-between;
  margin-top: 8px;
}

.spark-labels span {
  font-size: 9.5px;
  color: #9ca3af;
  font-weight: 600;
  flex: 1;
  text-align: center;
}

/* ── Departments ── */
.dept-list { display: flex; flex-direction: column; gap: 10px; }

.dept-row {
  display: grid;
  grid-template-columns: 1fr auto auto;
  align-items: center;
  gap: 8px;
}

.dept-meta {
  display: flex;
  align-items: center;
  gap: 7px;
}

.dept-dot {
  width: 8px;
  height: 8px;
  border-radius: 3px;
  flex-shrink: 0;
}

.dept-name {
  font-size: 12.5px;
  font-weight: 600;
  color: #1f2937;
}

.dept-count {
  font-size: 11.5px;
  color: #6b7280;
  font-weight: 500;
  margin-left: auto;
}

.dept-bar-bg {
  height: 5px;
  background: #e5e7eb;
  border-radius: 999px;
  overflow: hidden;
  min-width: 80px;
}

.dept-bar-fill {
  height: 100%;
  border-radius: 999px;
  opacity: 0.85;
  transition: width 0.8s cubic-bezier(0.4,0,0.2,1);
}

.dept-pct {
  font-size: 11px;
  font-weight: 700;
  color: #9ca3af;
  min-width: 28px;
  text-align: right;
}

/* ══ Bottom row ══════════════════════════════════════════════════════════ */
.bottom-row {
  display: grid;
  grid-template-columns: 1fr 320px;
  gap: 1rem;
}

/* ── Activity ── */
.activity-list { display: flex; flex-direction: column; gap: 2px; }

.activity-row {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 9px 10px;
  border-radius: 12px;
  transition: background 0.15s;
}

.activity-row:hover { background: #f3f4f6; }

.act-avatar {
  width: 34px;
  height: 34px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 11px;
  font-weight: 800;
  flex-shrink: 0;
  letter-spacing: 0.02em;
}

.act-body { flex: 1; min-width: 0; }

.act-top {
  display: flex;
  align-items: center;
  gap: 7px;
  margin-bottom: 2px;
}

.act-name {
  font-size: 13px;
  font-weight: 600;
  color: #000000;
}

.act-badge {
  font-size: 10px;
  font-weight: 700;
  padding: 2px 7px;
  border-radius: 999px;
}

.act-desc {
  font-size: 11.5px;
  color: #6b7280;
  margin: 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.act-dept {
  color: #000000;
  font-weight: 600;
}

.act-time {
  font-size: 11px;
  color: #9ca3af;
  font-weight: 500;
  flex-shrink: 0;
  white-space: nowrap;
}

/* ── Right col ── */
.right-col {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

/* ── Quick actions ── */
.quick-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}

.quick-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 14px 8px;
  border-radius: 14px;
  border: 1px solid #e5e7eb;
  background: #f9fafb;
  cursor: pointer;
  transition: all 0.2s ease;
  font-family: 'Outfit', system-ui, sans-serif;
  color: #4b5563;
}

.quick-btn:hover {
  background: rgba(0, 0, 0, 0.05);
  border-color: rgba(0, 0, 0, 0.3);
  color: #000000;
  transform: translateY(-1px);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);
}

.quick-btn:hover .quick-icon {
  color: #000000;
  background: rgba(0, 0, 0, 0.06);
}

.quick-icon {
  width: 36px;
  height: 36px;
  border-radius: 10px;
  background: #e5e7eb;
  color: #000000;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
}

.quick-label {
  font-size: 11.5px;
  font-weight: 600;
  text-align: center;
  line-height: 1.3;
}

/* ── Highlights ── */
.highlights-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.highlight-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 10px;
  border-radius: 12px;
  transition: background 0.15s;
}

.highlight-item:hover { background: #f3f4f6; }

.hl-icon {
  width: 32px;
  height: 32px;
  border-radius: 9px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.hl-body { min-width: 0; }

.hl-title {
  font-size: 12.5px;
  font-weight: 600;
  color: #000000;
  margin: 0 0 2px;
  letter-spacing: -0.01em;
}

.hl-sub {
  font-size: 11px;
  color: #6b7280;
  margin: 0;
}

/* ══ Responsive Media Queries ═════════════════════════════════════════════ */
@media (max-width: 1200px) {
  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 1024px) {
  .middle-row {
    grid-template-columns: 1fr;
  }
  .bottom-row {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 640px) {
  .stats-grid {
    grid-template-columns: 1fr;
  }
  .dash-body {
    padding: 1rem 1rem 1.5rem;
    gap: 1rem;
  }
  .quick-grid {
    grid-template-columns: 1fr;
  }
}
</style>
