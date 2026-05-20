<script setup>
import { watch } from 'vue'
import { useRoute } from 'vue-router'
import { useI18n } from '../composables/useI18n.js'
import { useSidebar } from '../composables/useSidebar.js'
import ProfileMenu from './ProfileMenu.vue'

const { t } = useI18n()
const { isCollapsed, isDrawerOpen, toggleCollapse, closeDrawer } = useSidebar()
const route = useRoute()

// Pass through profile-menu events to the app shell (App.vue owns the modals).
defineEmits(['show-profile-details', 'show-tasks'])

// Close the mobile drawer when navigating to a new route.
watch(() => route.path, () => {
  if (isDrawerOpen.value) closeDrawer()
})

const navSections = [
  {
    headingKey: 'nav.sectionMain',
    items: [
      { path: '/',          labelKey: 'nav.overview',       icon: 'LayoutDashboard' },
      { path: '/inventory', labelKey: 'nav.inventory',      icon: 'Package' },
      { path: '/orders',    labelKey: 'nav.orders',         icon: 'ShoppingCart' },
      { path: '/backlog',   labelKey: 'nav.backlog',        icon: 'Clock' }
    ]
  },
  {
    headingKey: 'nav.sectionAnalytics',
    items: [
      { path: '/demand',    labelKey: 'nav.demandForecast', icon: 'TrendingUp' },
      { path: '/spending',  labelKey: 'nav.finance',        icon: 'Wallet' },
      { path: '/reports',   labelKey: 'nav.reports',        icon: 'BarChart3' }
    ]
  }
]

// Lucide-derived inline SVGs. Kept as string literals so v-html can inject
// them without any HTML parsing layer between Vue and the DOM.
const icons = {
  LayoutDashboard: '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="7" height="9" x="3" y="3" rx="1"/><rect width="7" height="5" x="14" y="3" rx="1"/><rect width="7" height="9" x="14" y="12" rx="1"/><rect width="7" height="5" x="3" y="16" rx="1"/></svg>',
  Package: '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16.5 9.4 7.55 4.24"/><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/></svg>',
  ShoppingCart: '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/></svg>',
  Clock: '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>',
  TrendingUp: '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/></svg>',
  Wallet: '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12V7H5a2 2 0 0 1 0-4h14v4"/><path d="M3 5v14a2 2 0 0 0 2 2h16v-5"/><path d="M18 12a2 2 0 0 0 0 4h4v-4Z"/></svg>',
  BarChart3: '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3v18h18"/><path d="M18 17V9"/><path d="M13 17V5"/><path d="M8 17v-3"/></svg>',
  ChevronsLeft: '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m11 17-5-5 5-5"/><path d="m18 17-5-5 5-5"/></svg>',
  ChevronsRight: '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 17 5-5-5-5"/><path d="m13 17 5-5-5-5"/></svg>'
}
</script>

<template>
  <aside
    class="sidebar"
    :class="{ 'is-rail': isCollapsed, 'is-drawer-open': isDrawerOpen }"
    aria-label="Primary"
  >
    <!-- Brand -->
    <div class="brand">
      <div class="brand-tile" aria-hidden="true">C</div>
      <div class="brand-text">
        <div class="brand-name">{{ t('nav.companyName') }}</div>
        <div class="brand-subtitle">{{ t('nav.subtitle') }}</div>
      </div>
    </div>

    <!-- Nav sections -->
    <nav class="nav">
      <template v-for="section in navSections" :key="section.headingKey">
        <div class="section-header">{{ t(section.headingKey) }}</div>
        <router-link
          v-for="item in section.items"
          :key="item.path"
          :to="item.path"
          custom
          v-slot="{ navigate, isActive, isExactActive }"
        >
          <a
            class="nav-item"
            :class="{ 'is-active': item.path === '/' ? isExactActive : isActive }"
            :href="item.path"
            :aria-current="(item.path === '/' ? isExactActive : isActive) ? 'page' : null"
            @click="navigate"
          >
            <span class="nav-icon" v-html="icons[item.icon]"></span>
            <span class="nav-label">{{ t(item.labelKey) }}</span>
          </a>
        </router-link>
      </template>
    </nav>

    <div class="flex-spacer"></div>

    <!-- Profile -->
    <div class="sidebar-footer">
      <ProfileMenu
        placement="up"
        @show-profile-details="$emit('show-profile-details')"
        @show-tasks="$emit('show-tasks')"
      />
    </div>

    <!-- Collapse toggle -->
    <button
      class="collapse-btn"
      :title="isCollapsed ? t('nav.expand') : t('nav.collapse')"
      :aria-label="isCollapsed ? t('nav.expand') : t('nav.collapse')"
      @click="toggleCollapse"
    >
      <span class="collapse-icon" v-html="isCollapsed ? icons.ChevronsRight : icons.ChevronsLeft"></span>
      <span class="collapse-label">{{ t('nav.collapse') }}</span>
    </button>
  </aside>
</template>

<style scoped>
.sidebar {
  position: fixed;
  inset: 0 auto 0 0;
  width: var(--sidebar-w-expanded);
  display: flex;
  flex-direction: column;
  background: var(--color-bg-sidebar);
  border-right: 1px solid var(--color-border);
  z-index: var(--z-sidebar);
  transition: width var(--transition-base), transform var(--transition-base);
  overflow-x: hidden;
  overflow-y: auto;
  font-family: var(--font-sans);
}

/* ============== Brand block ============== */
.brand {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-4);
  min-height: 56px;
}
.brand-tile {
  flex-shrink: 0;
  width: 32px;
  height: 32px;
  border-radius: 10px;
  background: linear-gradient(135deg, var(--color-accent-solid-2), var(--color-accent-solid));
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
  font-weight: 700;
  color: var(--color-text-inverse);
  box-shadow: var(--shadow-sm);
}
.brand-text { display: flex; flex-direction: column; min-width: 0; }
.brand-name {
  font-size: var(--font-size-base);
  font-weight: 600;
  color: var(--color-text-primary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.brand-subtitle {
  font-size: var(--font-size-xs);
  color: var(--color-text-muted);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* ============== Nav ============== */
.nav {
  display: flex;
  flex-direction: column;
  padding: var(--space-2) 0;
}
.section-header {
  padding: var(--space-3) var(--space-4) var(--space-1);
  font-size: 11px;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--color-text-muted);
  font-weight: 600;
}
.nav-item {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  margin: 2px var(--space-2);
  padding: 0 var(--space-3);
  height: 36px;
  border-radius: var(--radius-md);
  color: var(--color-text-secondary);
  text-decoration: none;
  font-size: var(--font-size-base);
  font-weight: 500;
  transition: background-color var(--transition-fast), color var(--transition-fast);
  cursor: pointer;
}
.nav-item:hover {
  background: var(--color-bg-subtle);
  color: var(--color-text-primary);
}
.nav-item.is-active {
  background: var(--color-accent-bg);
  color: var(--color-accent-fg);
  font-weight: 600;
}
.nav-item:focus-visible {
  outline: none;
  box-shadow: var(--shadow-focus);
}
.nav-icon {
  display: inline-flex;
  align-items: center;
  flex-shrink: 0;
  width: 20px;
  height: 20px;
}
.nav-icon :deep(svg) { width: 20px; height: 20px; display: block; }
.nav-label {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  flex: 1;
}

/* ============== Footer / profile ============== */
.flex-spacer { flex: 1; min-height: var(--space-4); }
.sidebar-footer {
  padding: var(--space-2);
  border-top: 1px solid var(--color-border);
}

/* ============== Collapse button ============== */
.collapse-btn {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: 0 var(--space-3);
  height: 36px;
  margin: 0 var(--space-2) var(--space-2);
  border-radius: var(--radius-md);
  background: transparent;
  border: none;
  color: var(--color-text-muted);
  font-size: var(--font-size-sm);
  font-weight: 500;
  text-align: left;
  cursor: pointer;
  transition: background-color var(--transition-fast), color var(--transition-fast);
  font-family: inherit;
}
.collapse-btn:hover {
  background: var(--color-bg-subtle);
  color: var(--color-text-primary);
}
.collapse-icon {
  display: inline-flex;
  align-items: center;
  width: 16px;
  height: 16px;
  flex-shrink: 0;
}
.collapse-icon :deep(svg) { width: 16px; height: 16px; }

/* ============== Rail mode (desktop user-collapsed) ============== */
.sidebar.is-rail { width: var(--sidebar-w-rail); }
.sidebar.is-rail .brand-text,
.sidebar.is-rail .section-header,
.sidebar.is-rail .nav-label,
.sidebar.is-rail .collapse-label { display: none; }
.sidebar.is-rail .brand {
  justify-content: center;
  padding: var(--space-4) var(--space-2);
}
.sidebar.is-rail .nav-item {
  justify-content: center;
  padding: 0;
  margin: 2px var(--space-2);
}
.sidebar.is-rail .collapse-btn {
  justify-content: center;
  padding: 0;
}
/* Hide ProfileMenu name + chevron in rail mode (keep avatar visible) */
.sidebar.is-rail .sidebar-footer :deep(.profile-name),
.sidebar.is-rail .sidebar-footer :deep(.chevron) { display: none; }

/* ============== Tablet auto-rail (768-1023px) ============== */
@media (max-width: 1023.98px) and (min-width: 768px) {
  .sidebar { width: var(--sidebar-w-rail); }
  .sidebar .brand-text,
  .sidebar .section-header,
  .sidebar .nav-label,
  .sidebar .collapse-label { display: none; }
  .sidebar .brand {
    justify-content: center;
    padding: var(--space-4) var(--space-2);
  }
  .sidebar .nav-item {
    justify-content: center;
    padding: 0;
    margin: 2px var(--space-2);
  }
  .sidebar .collapse-btn {
    justify-content: center;
    padding: 0;
  }
  .sidebar .sidebar-footer :deep(.profile-name),
  .sidebar .sidebar-footer :deep(.chevron) { display: none; }
}

/* ============== Mobile drawer (<768px) ============== */
@media (max-width: 767.98px) {
  .sidebar {
    width: var(--sidebar-w-expanded);
    transform: translateX(-100%);
    z-index: var(--z-drawer);
  }
  .sidebar.is-drawer-open {
    transform: translateX(0);
    box-shadow: var(--shadow-lg);
  }
  /* Mobile drawer always shows expanded labels — ignore .is-rail */
  .sidebar.is-rail {
    width: var(--sidebar-w-expanded);
  }
  .sidebar.is-rail .brand-text,
  .sidebar.is-rail .section-header,
  .sidebar.is-rail .nav-label,
  .sidebar.is-rail .collapse-label { display: inherit; }
  .sidebar.is-rail .brand {
    justify-content: flex-start;
    padding: var(--space-4);
  }
  .sidebar.is-rail .nav-item {
    justify-content: flex-start;
    padding: 0 var(--space-3);
  }
  .sidebar.is-rail .collapse-btn {
    justify-content: flex-start;
    padding: 0 var(--space-3);
  }
  .sidebar.is-rail .sidebar-footer :deep(.profile-name),
  .sidebar.is-rail .sidebar-footer :deep(.chevron) { display: inherit; }
  /* Hide collapse button on mobile — drawer doesn't need it */
  .collapse-btn { display: none; }
}
</style>
