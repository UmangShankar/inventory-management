/**
 * useSidebar — shared sidebar UI state.
 *
 * Exports module-scoped refs so the topbar hamburger (in App.vue) and the
 * Sidebar.vue itself share drawer/collapse state without prop drilling.
 *
 * isCollapsed persists to localStorage under "catalyst.sidebar.collapsed".
 * isDrawerOpen is session-only (mobile always opens closed on page load).
 */
import { ref } from 'vue'

const STORAGE_KEY = 'catalyst.sidebar.collapsed'

const readPersistedCollapsed = () => {
  try {
    return localStorage.getItem(STORAGE_KEY) === 'true'
  } catch {
    return false
  }
}

const isCollapsed = ref(readPersistedCollapsed())
const isDrawerOpen = ref(false)

const toggleCollapse = () => {
  isCollapsed.value = !isCollapsed.value
  try {
    localStorage.setItem(STORAGE_KEY, String(isCollapsed.value))
  } catch {
    // localStorage may be unavailable in private browsing — fail silently
  }
}

const openDrawer = () => { isDrawerOpen.value = true }
const closeDrawer = () => { isDrawerOpen.value = false }
const toggleDrawer = () => { isDrawerOpen.value = !isDrawerOpen.value }

export function useSidebar() {
  return {
    isCollapsed,
    isDrawerOpen,
    toggleCollapse,
    openDrawer,
    closeDrawer,
    toggleDrawer
  }
}
