<script setup lang="ts">
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar";
import AppSidebar from "@/layout/Sidebar.vue";
import AppHeader from "@/layout/Header.vue";

defineProps<{
  title: string;
  subtitle?: string;
}>();

const emit = defineEmits<{
  exportCsv: [];
}>();
</script>

<template>
  <SidebarProvider>
    <div class="page-shell">
      <!-- Sidebar -->
      <AppSidebar />

      <!-- Main Column -->
      <SidebarInset class="page-inset">
        <!-- Header -->
        <AppHeader
          :title="title"
          :subtitle="subtitle"
          @export-csv="emit('exportCsv')"
        />

        <!-- Main Content -->
        <slot />
      </SidebarInset>
    </div>
  </SidebarProvider>
</template>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&display=swap');

.page-shell {
  display: flex;
  height: 100vh;
  width: 100vw;
  overflow: hidden;
  background: #ffffff;
  font-family: 'Outfit', system-ui, sans-serif;
}

.page-inset {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;
  overflow: hidden;
}
</style>
