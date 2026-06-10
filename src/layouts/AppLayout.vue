<template>
  <div class="flex h-screen w-full bg-background">

    <!-- ─── SIDEBAR ──────────────────────────────────────────────────────── -->
    <aside
      :class="[
        'flex flex-col border-r bg-sidebar transition-all duration-300 shrink-0',
        sidebarOpen ? 'w-72' : 'w-0 overflow-hidden',
      ]"
    >
      <!-- Header -->
      <div class="flex items-center gap-2 p-4 border-b">
        <div class="w-8 h-8 bg-primary rounded-lg flex items-center justify-center shrink-0">
          <GraduationCap class="w-5 h-5 text-primary-foreground" />
        </div>
        <div class="min-w-0">
          <h2 class="font-semibold text-sm truncate">{{ t('app.title') }}</h2>
          <p class="text-xs text-muted-foreground truncate">{{ t('app.subtitle') }}</p>
        </div>
      </div>

      <!-- Menu Groups -->
      <nav class="flex-1 overflow-y-auto py-2">
        <div v-for="group in visibleGroups" :key="group.key" class="mb-1">
          <!-- Group Header -->
          <button
            class="w-full flex items-center justify-between px-3 py-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider hover:bg-sidebar-accent rounded-md mx-1"
            style="width: calc(100% - 8px)"
            @click="toggleGroup(group.key)"
          >
            <span>{{ t(group.label) }}</span>
            <ChevronDown
              class="w-3.5 h-3.5 transition-transform duration-200"
              :class="openGroups[group.key] ? 'rotate-180' : ''"
            />
          </button>

          <!-- Group Items -->
          <Transition
            enter-active-class="transition-all duration-200 ease-out"
            leave-active-class="transition-all duration-200 ease-in"
            enter-from-class="opacity-0 max-h-0"
            enter-to-class="opacity-100 max-h-96"
            leave-from-class="opacity-100 max-h-96"
            leave-to-class="opacity-0 max-h-0"
          >
            <ul v-show="openGroups[group.key]" class="mt-0.5 overflow-hidden">
              <li v-for="item in group.items" :key="item.id">
                <RouterLink
                  :to="item.path"
                  class="flex items-center gap-2.5 mx-1 px-3 py-2 text-sm rounded-md transition-colors border-l-[3px]"
                  :class="
                    isActive(item.path)
                      ? 'bg-primary/10 text-primary font-semibold border-primary'
                      : 'text-sidebar-foreground hover:bg-sidebar-accent border-transparent'
                  "
                >
                  <component :is="item.icon" class="w-4 h-4 shrink-0" />
                  <span class="truncate">{{ t(item.labelKey) }}</span>
                </RouterLink>
              </li>
            </ul>
          </Transition>
        </div>
      </nav>

      <!-- Footer -->
      <div class="p-4 border-t">
        <p class="text-xs text-muted-foreground text-center">Version 1.0.0</p>
      </div>
    </aside>

    <!-- ─── MAIN CONTENT ─────────────────────────────────────────────────── -->
    <div class="flex-1 flex flex-col min-w-0">

      <!-- Header -->
      <header class="border-b p-4 flex items-center gap-4 bg-background">
        <!-- Sidebar toggle -->
        <button
          class="p-1.5 rounded-md hover:bg-accent transition-colors"
          @click="sidebarOpen = !sidebarOpen"
        >
          <PanelLeft class="w-5 h-5" />
        </button>

        <!-- Back button (sub-pages) -->
        <button
          v-if="isSubPage"
          class="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
          @click="router.back()"
        >
          <ArrowLeft class="w-4 h-4" />
          {{ t('common.back') }}
        </button>

        <!-- Page title -->
        <h1 class="flex-1 text-lg font-semibold truncate">{{ pageTitle }}</h1>

        <!-- Branch selector -->
        <select
          v-model="branchStore.selectedBranch"
          class="text-sm border rounded-md px-2 py-1.5 bg-background"
        >
          <option v-for="opt in branchStore.branchOptions" :key="opt.value" :value="opt.value">
            {{ opt.label }}
          </option>
        </select>

        <!-- Language switcher -->
        <button
          class="flex items-center gap-1.5 text-sm border rounded-md px-3 py-1.5 hover:bg-accent transition-colors"
          @click="toggleLocale"
        >
          <Globe class="w-4 h-4" />
          {{ locale === 'th' ? 'TH' : 'EN' }}
        </button>
      </header>

      <!-- Page content -->
      <main class="flex-1 overflow-auto p-6">
        <RouterView />
      </main>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { RouterLink, RouterView, useRouter, useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useBranchStore } from '@/stores/branch'
import {
  BarChart3, Calendar, FileText, Users, Settings, CreditCard,
  GraduationCap, Receipt, Bell, ArrowLeft, Mail, Upload,
  DollarSign, FileCheck, ChevronDown, PanelLeft, Globe,
} from 'lucide-vue-next'

// ─── I18N ────────────────────────────────────────────────────────────────────
const { t, locale } = useI18n()
function toggleLocale() {
  locale.value = locale.value === 'th' ? 'en' : 'th'
}

// ─── ROUTER ──────────────────────────────────────────────────────────────────
const router = useRouter()
const route  = useRoute()
const branchStore = useBranchStore()

// ─── SIDEBAR STATE ───────────────────────────────────────────────────────────
const sidebarOpen = ref(true)

// ─── MENU DEFINITION ─────────────────────────────────────────────────────────
const menuGroups = [
  {
    key: 'tuition', label: 'sidebar.tuitionManagement',
    items: [
      { id: 'tuition-dashboard',    labelKey: 'menu.dashboard',             icon: BarChart3,  path: '/tuition/dashboard' },
      { id: 'tuition-term',         labelKey: 'menu.termSettings',          icon: Calendar,   path: '/tuition/term-settings' },
      { id: 'payment-history',      labelKey: 'menu.paymentHistory',        icon: CreditCard, path: '/tuition/payment-history' },
      { id: 'tuition-invoices',     labelKey: 'menu.transactionManagement', icon: FileText,   path: '/tuition/invoices' },
    ],
  },
  {
    key: 'eca-eas', label: 'sidebar.afterSchool',
    items: [
      { id: 'eca-dashboard',        labelKey: 'menu.dashboard',             icon: BarChart3,      path: '/eca-eas/dashboard' },
      { id: 'eca-settings',         labelKey: 'menu.registrationSettings',  icon: Settings,       path: '/eca-eas/settings' },
      { id: 'eca-quota',            labelKey: 'menu.courseQuota',           icon: GraduationCap,  path: '/eca-eas/quota' },
      { id: 'eca-payment',          labelKey: 'menu.paymentHistory',        icon: CreditCard,     path: '/eca-eas/payment-history' },
      { id: 'eca-receipts',         labelKey: 'menu.receipts',              icon: Receipt,        path: '/eca-eas/receipts' },
    ],
  },
  {
    key: 'camps', label: 'sidebar.campManagement',
    items: [
      { id: 'camp-dashboard',       labelKey: 'menu.dashboard',             icon: BarChart3,  path: '/camps/dashboard' },
      { id: 'camp-settings',        labelKey: 'menu.registrationSettings',  icon: Settings,   path: '/camps/settings' },
      { id: 'camp-import',          labelKey: 'menu.campImport',            icon: Upload,     path: '/camps/import' },
      { id: 'camp-management',      labelKey: 'menu.campManagement',        icon: Calendar,   path: '/camps/management' },
      { id: 'camp-payments',        labelKey: 'menu.paymentReports',        icon: DollarSign, path: '/camps/payment-reports' },
      { id: 'camp-receipts',        labelKey: 'menu.receipts',              icon: Receipt,    path: '/camps/receipts' },
    ],
  },
  {
    key: 'event-exam', label: 'sidebar.summerActivities',
    items: [
      { id: 'event-dashboard',      labelKey: 'menu.dashboard',             icon: BarChart3,  path: '/event-exam/dashboard' },
      { id: 'event-import',         labelKey: 'menu.summerActivitiesImport',icon: Upload,     path: '/event-exam/import' },
      { id: 'event-management',     labelKey: 'menu.eventManagementList',   icon: Calendar,   path: '/event-exam/management' },
      { id: 'event-payments',       labelKey: 'menu.paymentReports',        icon: DollarSign, path: '/event-exam/payment-reports' },
      { id: 'event-receipts',       labelKey: 'menu.receipts',              icon: Receipt,    path: '/event-exam/receipts' },
    ],
  },
  {
    key: 'trip', label: 'sidebar.fieldTrip',
    items: [
      { id: 'trip-dashboard',       labelKey: 'menu.dashboard',             icon: BarChart3,  path: '/trip/dashboard' },
      { id: 'trip-management',      labelKey: 'menu.tripManagement',        icon: Calendar,   path: '/trip/management' },
      { id: 'trip-payments',        labelKey: 'menu.paymentReports',        icon: DollarSign, path: '/trip/payment-reports' },
      { id: 'trip-receipts',        labelKey: 'menu.receipts',              icon: Receipt,    path: '/trip/receipts' },
    ],
  },
  {
    key: 'invoice', label: 'sidebar.invoiceManagement',
    items: [
      { id: 'invoices',             labelKey: 'menu.invoices',              icon: FileText,   path: '/invoice/management' },
      { id: 'credit-notes',         labelKey: 'menu.creditNotes',           icon: FileCheck,  path: '/invoice/credit-notes' },
    ],
  },
  {
    key: 'email', label: 'sidebar.emailNotifications',
    items: [
      { id: 'debt-reminders',       labelKey: 'menu.debtReminders',         icon: Bell,       path: '/email/reminders' },
      { id: 'email-jobs',           labelKey: 'menu.emailJobs',             icon: Mail,       path: '/email/jobs' },
    ],
  },
  {
    key: 'users', label: 'sidebar.userManagement',
    items: [
      { id: 'user-management',      labelKey: 'menu.userManagement',        icon: Users,      path: '/users' },
    ],
  },
]

// Open all groups by default
const openGroups = ref<Record<string, boolean>>(
  Object.fromEntries(menuGroups.map(g => [g.key, true]))
)
const visibleGroups = menuGroups

function toggleGroup(key: string) {
  openGroups.value[key] = !openGroups.value[key]
}

// ─── ACTIVE STATE ────────────────────────────────────────────────────────────
function isActive(path: string) {
  return route.path === path || route.path.startsWith(path + '/')
}

// ─── PAGE TITLE ──────────────────────────────────────────────────────────────
const SUB_PAGES = new Set([
  '/invoice/create', '/invoice/items', '/email/history', '/email/export',
  '/email/reminders/detail', '/eca-eas/course-report',
  '/camps/registration-details', '/event-exam/registration-details',
  '/event-exam/registration-control', '/trip/registration-details',
  '/camps/external-parents', '/view-details',
])

const isSubPage = computed(() => SUB_PAGES.has(route.path))

const pageTitle = computed(() => {
  const allItems = menuGroups.flatMap(g => g.items)
  const match = allItems.find(item => item.path === route.path)
  return match ? t(match.labelKey) : ''
})
</script>
