<template>
  <div class="app-shell">
    <Sidebar
      @show-profile-details="showProfileDetails = true"
      @show-tasks="showTasks = true"
    />

    <!-- Backdrop for the mobile drawer (rendered in App.vue, NOT inside Sidebar) -->
    <div
      v-if="isDrawerOpen"
      class="sidebar-backdrop"
      @click="closeDrawer"
      aria-hidden="true"
    ></div>

    <div class="content">
      <header class="topbar">
        <!-- Hamburger only renders on mobile (CSS-controlled) -->
        <button
          class="hamburger"
          @click="openDrawer"
          :aria-label="t('nav.expand')"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="18" y2="18"/></svg>
        </button>

        <h1 class="topbar-title">{{ pageTitle }}</h1>

        <FilterBar class="topbar-filters" />

        <LanguageSwitcher />
      </header>

      <main class="main">
        <router-view />
      </main>
    </div>

    <!-- Existing modals — keep intact -->
    <ProfileDetailsModal
      :is-open="showProfileDetails"
      @close="showProfileDetails = false"
    />
    <TasksModal
      :is-open="showTasks"
      :tasks="tasks"
      @close="showTasks = false"
      @add-task="addTask"
      @delete-task="deleteTask"
      @toggle-task="toggleTask"
    />
  </div>
</template>

<script>
import { ref, onMounted, computed } from 'vue'
import { useRoute } from 'vue-router'
import { api } from './api'
import { useAuth } from './composables/useAuth'
import { useI18n } from './composables/useI18n'
import { useSidebar } from './composables/useSidebar'
import Sidebar from './components/Sidebar.vue'
import FilterBar from './components/FilterBar.vue'
import ProfileDetailsModal from './components/ProfileDetailsModal.vue'
import TasksModal from './components/TasksModal.vue'
import LanguageSwitcher from './components/LanguageSwitcher.vue'

export default {
  name: 'App',
  components: {
    Sidebar,
    FilterBar,
    ProfileDetailsModal,
    TasksModal,
    LanguageSwitcher
  },
  setup() {
    const { currentUser } = useAuth()
    const { t } = useI18n()
    const route = useRoute()
    const { isDrawerOpen, openDrawer, closeDrawer } = useSidebar()

    const pageTitle = computed(() => {
      const map = {
        '/':          t('nav.overview'),
        '/inventory': t('nav.inventory'),
        '/orders':    t('nav.orders'),
        '/backlog':   t('nav.backlog'),
        '/demand':    t('nav.demandForecast'),
        '/spending':  t('nav.finance'),
        '/reports':   t('nav.reports')
      }
      return map[route.path] || t('nav.companyName')
    })

    const showProfileDetails = ref(false)
    const showTasks = ref(false)
    const apiTasks = ref([])

    // Merge mock tasks from currentUser with API tasks
    const tasks = computed(() => {
      return [...currentUser.value.tasks, ...apiTasks.value]
    })

    const loadTasks = async () => {
      try {
        apiTasks.value = await api.getTasks()
      } catch (err) {
        console.error('Failed to load tasks:', err)
      }
    }

    const addTask = async (taskData) => {
      try {
        const newTask = await api.createTask(taskData)
        // Add new task to the beginning of the array
        apiTasks.value.unshift(newTask)
      } catch (err) {
        console.error('Failed to add task:', err)
      }
    }

    const deleteTask = async (taskId) => {
      try {
        // Check if it's a mock task (from currentUser)
        const isMockTask = currentUser.value.tasks.some(t => t.id === taskId)

        if (isMockTask) {
          // Remove from mock tasks
          const index = currentUser.value.tasks.findIndex(t => t.id === taskId)
          if (index !== -1) {
            currentUser.value.tasks.splice(index, 1)
          }
        } else {
          // Remove from API tasks
          await api.deleteTask(taskId)
          apiTasks.value = apiTasks.value.filter(t => t.id !== taskId)
        }
      } catch (err) {
        console.error('Failed to delete task:', err)
      }
    }

    const toggleTask = async (taskId) => {
      try {
        // Check if it's a mock task (from currentUser)
        const mockTask = currentUser.value.tasks.find(t => t.id === taskId)

        if (mockTask) {
          // Toggle mock task status
          mockTask.status = mockTask.status === 'pending' ? 'completed' : 'pending'
        } else {
          // Toggle API task
          const updatedTask = await api.toggleTask(taskId)
          const index = apiTasks.value.findIndex(t => t.id === taskId)
          if (index !== -1) {
            apiTasks.value[index] = updatedTask
          }
        }
      } catch (err) {
        console.error('Failed to toggle task:', err)
      }
    }

    onMounted(loadTasks)

    return {
      t,
      isDrawerOpen,
      openDrawer,
      closeDrawer,
      pageTitle,
      showProfileDetails,
      showTasks,
      tasks,
      addTask,
      deleteTask,
      toggleTask
    }
  }
}
</script>

<style>
/*
 * App.vue global styles — NOT scoped on purpose.
 * The seven views and the modal components rely on these utility classes
 * (.card, .stat-card, .badge, table, etc.). Removing the scope attribute is
 * deliberate; do NOT add it.
 *
 * Every color and radius value is sourced from tokens.css. There should be
 * zero hex colors in this block.
 */

* { box-sizing: border-box; }

html, body {
  margin: 0;
  padding: 0;
  font-family: var(--font-sans);
  color: var(--color-text-primary);
  background: var(--color-bg-app);
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

#app, .app-shell {
  min-height: 100vh;
  background: var(--color-bg-app);
}

/* ============== Layout shell ============== */
.content {
  margin-left: var(--sidebar-w-expanded);
  transition: margin-left var(--transition-base);
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}
@media (max-width: 1023.98px) and (min-width: 768px) {
  .content { margin-left: var(--sidebar-w-rail); }
}
@media (max-width: 767.98px) {
  .content { margin-left: 0; }
}

/* ============== Topbar ============== */
.topbar {
  position: sticky;
  top: 0;
  z-index: var(--z-topbar);
  height: var(--topbar-h);
  display: flex;
  align-items: center;
  gap: var(--space-4);
  padding: 0 var(--space-6);
  background: var(--color-bg-surface);
  border-bottom: 1px solid var(--color-border);
}
.topbar-title {
  font-size: var(--font-size-lg);
  font-weight: 600;
  margin: 0;
  color: var(--color-text-primary);
  white-space: nowrap;
}
.topbar-filters {
  flex: 1;
  min-width: 0;
}
.hamburger {
  display: none;
  width: 36px;
  height: 36px;
  align-items: center;
  justify-content: center;
  background: transparent;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  color: var(--color-text-secondary);
  cursor: pointer;
  flex-shrink: 0;
  transition: background-color var(--transition-fast);
}
.hamburger:hover { background: var(--color-bg-subtle); }
@media (max-width: 767.98px) {
  .hamburger { display: inline-flex; }
}

/* ============== Main content ============== */
.main {
  max-width: var(--content-max);
  width: 100%;
  margin: 0 auto;
  padding: var(--space-6) var(--space-8);
  flex: 1;
}

/* ============== Mobile drawer backdrop ============== */
.sidebar-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(15, 23, 42, 0.45);
  z-index: var(--z-backdrop);
  cursor: pointer;
  animation: backdrop-fade-in var(--transition-base) ease-out;
}
@keyframes backdrop-fade-in {
  from { opacity: 0; }
  to   { opacity: 1; }
}
@media (min-width: 768px) {
  .sidebar-backdrop { display: none; }
}

/* ============== Page header (used inside views) ============== */
.page-header {
  margin-bottom: var(--space-6);
}
.page-header h2 {
  font-size: var(--font-size-2xl);
  font-weight: 700;
  margin: 0 0 var(--space-2);
  color: var(--color-text-primary);
  letter-spacing: -0.01em;
}
.page-header p {
  color: var(--color-text-secondary);
  margin: 0;
}

/* ============== Cards / stats ============== */
.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: var(--space-4);
  margin-bottom: var(--space-6);
}
.stat-card, .card {
  background: var(--color-bg-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  padding: var(--space-5);
  transition: border-color var(--transition-fast), box-shadow var(--transition-fast);
}
.stat-card:hover, .card:hover {
  border-color: var(--color-border-strong);
  box-shadow: var(--shadow-sm);
}
.stat-card .label, .card .label {
  font-size: var(--font-size-xs);
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--color-text-muted);
  font-weight: 600;
  margin-bottom: var(--space-1);
}
.stat-card .value {
  font-size: var(--font-size-3xl);
  font-weight: 700;
  color: var(--color-text-primary);
  letter-spacing: -0.02em;
  line-height: 1.2;
}
.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: var(--space-4);
}
.card-title {
  font-size: var(--font-size-md);
  font-weight: 600;
  color: var(--color-text-primary);
  margin: 0;
}

/* ============== Tables ============== */
.table-container {
  background: var(--color-bg-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  overflow: hidden;
}
table {
  width: 100%;
  border-collapse: collapse;
}
th, td {
  padding: var(--space-3) var(--space-4);
  text-align: left;
  font-size: var(--font-size-base);
  border-bottom: 1px solid var(--color-border);
}
th {
  background: var(--color-bg-subtle);
  color: var(--color-text-secondary);
  font-size: var(--font-size-xs);
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.06em;
}
tbody tr:hover { background: var(--color-bg-subtle); }
tbody tr:last-child td { border-bottom: 0; }

/* ============== Badges ============== */
.badge {
  display: inline-block;
  padding: 2px var(--space-2);
  border-radius: var(--radius-pill);
  font-size: var(--font-size-xs);
  font-weight: 600;
  line-height: 1.4;
}
.badge.success { background: var(--color-success-bg); color: var(--color-success-fg); }
.badge.warning { background: var(--color-warning-bg); color: var(--color-warning-fg); }
.badge.danger  { background: var(--color-danger-bg);  color: var(--color-danger-fg); }
.badge.info    { background: var(--color-info-bg);    color: var(--color-info-fg); }

/* Backward-compat: flat stat classes used by view templates */
.stat-label {
  font-size: var(--font-size-xs);
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--color-text-muted);
  font-weight: 600;
  margin-bottom: var(--space-1);
}
.stat-value {
  font-size: var(--font-size-3xl);
  font-weight: 700;
  color: var(--color-text-primary);
  letter-spacing: -0.02em;
  line-height: 1.2;
}

/* Stat-card status modifiers — tint the value color */
.stat-card.warning .stat-value { color: var(--color-warning-fg); }
.stat-card.success .stat-value { color: var(--color-success-fg); }
.stat-card.danger  .stat-value { color: var(--color-danger-fg); }
.stat-card.info    .stat-value { color: var(--color-info-fg); }

/* Badge priority aliases (high → danger, medium → warning, low → info) */
.badge.high   { background: var(--color-danger-bg);  color: var(--color-danger-fg); }
.badge.medium { background: var(--color-warning-bg); color: var(--color-warning-fg); }
.badge.low    { background: var(--color-info-bg);    color: var(--color-info-fg); }

/* Badge trend aliases (increasing → success, decreasing → danger, stable → accent) */
.badge.increasing { background: var(--color-success-bg); color: var(--color-success-fg); }
.badge.decreasing { background: var(--color-danger-bg);  color: var(--color-danger-fg); }
.badge.stable     { background: var(--color-accent-bg);  color: var(--color-accent-fg); }

/* ============== Loading / error states ============== */
.loading, .error {
  padding: var(--space-6);
  text-align: center;
  border-radius: var(--radius-md);
}
.loading { color: var(--color-text-muted); }
.error {
  color: var(--color-danger-fg);
  background: var(--color-danger-bg);
}

/* ============== Buttons (utility) ============== */
.btn {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-2) var(--space-4);
  border-radius: var(--radius-md);
  border: 1px solid var(--color-border);
  background: var(--color-bg-surface);
  color: var(--color-text-primary);
  font-family: inherit;
  font-size: var(--font-size-base);
  font-weight: 500;
  cursor: pointer;
  transition: background-color var(--transition-fast), border-color var(--transition-fast);
}
.btn:hover { background: var(--color-bg-subtle); border-color: var(--color-border-strong); }
.btn-primary {
  background: var(--color-accent-solid);
  border-color: var(--color-accent-solid);
  color: var(--color-text-inverse);
}
.btn-primary:hover {
  background: var(--color-accent-fg-hover);
  border-color: var(--color-accent-fg-hover);
}
</style>
