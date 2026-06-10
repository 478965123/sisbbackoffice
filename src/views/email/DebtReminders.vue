<template>
  <div class="space-y-6">
    <div>
      <h2 class="text-xl font-semibold">Debt Reminder Settings</h2>
      <p class="text-sm text-gray-500">Configure and manage automated payment reminder schedules</p>
    </div>

    <!-- Summary Cards -->
    <div class="grid gap-4 md:grid-cols-3">
      <div class="rounded-lg border bg-white shadow-sm p-4">
        <div class="flex items-center justify-between pb-2">
          <p class="text-sm font-medium text-gray-600">Total Reminders</p>
          <Bell class="w-4 h-4 text-gray-400" />
        </div>
        <div class="text-2xl font-bold">{{ reminders.length }}</div>
        <p class="text-xs text-gray-500">Configured reminder rules</p>
      </div>
      <div class="rounded-lg border bg-white shadow-sm p-4">
        <div class="flex items-center justify-between pb-2">
          <p class="text-sm font-medium text-gray-600">Enabled</p>
          <CheckCircle class="w-4 h-4 text-green-600" />
        </div>
        <div class="text-2xl font-bold text-green-600">{{ enabledCount }}</div>
        <p class="text-xs text-gray-500">Active reminders</p>
      </div>
      <div class="rounded-lg border bg-white shadow-sm p-4">
        <div class="flex items-center justify-between pb-2">
          <p class="text-sm font-medium text-gray-600">Disabled</p>
          <XCircle class="w-4 h-4 text-red-600" />
        </div>
        <div class="text-2xl font-bold text-red-600">{{ disabledCount }}</div>
        <p class="text-xs text-gray-500">Inactive reminders</p>
      </div>
    </div>

    <!-- Filters -->
    <div class="rounded-lg border bg-white shadow-sm p-4">
      <div class="grid gap-3 md:grid-cols-4">
        <div class="relative">
          <Search class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input v-model="staged.search" placeholder="Search reminders..." class="w-full border rounded-md pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-gray-300" />
        </div>
        <select v-model="staged.module" class="border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-gray-300">
          <option value="">All Modules</option>
          <option value="Tuition">Tuition</option>
          <option value="ECA & EAS">ECA & EAS</option>
          <option value="Camp">Camp</option>
          <option value="Trip">Trip</option>
          <option value="Event & Exam">Event & Exam</option>
        </select>
        <select v-model="staged.target" class="border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-gray-300">
          <option value="">All Targets</option>
          <option value="unpaid">Unpaid</option>
          <option value="overdue">Overdue</option>
          <option value="both">Both</option>
        </select>
        <select v-model="staged.status" class="border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-gray-300">
          <option value="">All Status</option>
          <option value="enabled">Enabled</option>
          <option value="disabled">Disabled</option>
        </select>
      </div>
      <div class="flex justify-end gap-2 mt-3">
        <button @click="clearFilters" class="px-3 py-1.5 text-sm border rounded-md hover:bg-gray-50">Clear All</button>
        <button @click="applyFilters" class="px-3 py-1.5 text-sm bg-gray-900 text-white rounded-md hover:bg-gray-800">Apply Filters</button>
      </div>
    </div>

    <!-- Table -->
    <div class="rounded-lg border bg-white shadow-sm overflow-hidden">
      <table class="w-full text-sm">
        <thead class="bg-gray-50 border-b">
          <tr>
            <th class="text-left px-4 py-3 font-medium text-gray-600">Reminder Name</th>
            <th class="text-left px-4 py-3 font-medium text-gray-600">Module</th>
            <th class="text-left px-4 py-3 font-medium text-gray-600">Target</th>
            <th class="text-left px-4 py-3 font-medium text-gray-600">Timing</th>
            <th class="text-left px-4 py-3 font-medium text-gray-600">Status</th>
            <th class="text-left px-4 py-3 font-medium text-gray-600">Recipients</th>
            <th class="text-left px-4 py-3 font-medium text-gray-600">Actions</th>
          </tr>
        </thead>
        <tbody class="divide-y">
          <tr v-for="r in paginated" :key="r.id" class="hover:bg-gray-50">
            <td class="px-4 py-3 font-medium">{{ r.name }}</td>
            <td class="px-4 py-3">
              <span class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium" :class="moduleBadgeClass(r.module)">
                {{ r.module }}
              </span>
            </td>
            <td class="px-4 py-3">
              <span class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-700">
                {{ r.target === 'unpaid' ? 'Unpaid' : r.target === 'overdue' ? 'Overdue' : 'Both' }}
              </span>
            </td>
            <td class="px-4 py-3 text-gray-600">{{ r.timing }} days before due</td>
            <td class="px-4 py-3">
              <div class="flex items-center gap-2">
                <button
                  @click="toggleReminder(r.id)"
                  :class="['relative inline-flex h-5 w-9 items-center rounded-full transition-colors focus:outline-none', r.enabled ? 'bg-green-500' : 'bg-gray-300']"
                >
                  <span :class="['inline-block h-3 w-3 transform rounded-full bg-white transition-transform', r.enabled ? 'translate-x-5' : 'translate-x-1']" />
                </button>
                <span :class="r.enabled ? 'text-green-700' : 'text-gray-500'" class="text-xs font-medium">
                  {{ r.enabled ? 'Enabled' : 'Disabled' }}
                </span>
              </div>
            </td>
            <td class="px-4 py-3">
              <div class="flex items-center gap-1 text-gray-600">
                <Users class="w-3 h-3" />
                {{ RECIPIENT_COUNTS[r.id] ?? 0 }}
              </div>
            </td>
            <td class="px-4 py-3">
              <button @click="openView(r)" class="flex items-center gap-1 text-xs px-2 py-1 border rounded hover:bg-gray-50">
                <Eye class="w-3 h-3" />
                View Details
              </button>
            </td>
          </tr>
          <tr v-if="paginated.length === 0">
            <td colspan="7" class="px-4 py-8 text-center text-gray-400">No reminders found</td>
          </tr>
        </tbody>
      </table>
      <!-- Pagination -->
      <div class="flex items-center justify-between px-4 py-3 border-t">
        <p class="text-xs text-gray-500">Showing {{ filtered.length === 0 ? 0 : startIdx + 1 }}–{{ Math.min(endIdx, filtered.length) }} of {{ filtered.length }}</p>
        <div v-if="totalPages > 1" class="flex items-center gap-1">
          <button @click="page > 1 && page--" :disabled="page === 1" class="p-1 rounded border disabled:opacity-40 hover:bg-gray-50">
            <ChevronLeft class="w-4 h-4" />
          </button>
          <span class="px-2 text-sm">{{ page }} / {{ totalPages }}</span>
          <button @click="page < totalPages && page++" :disabled="page === totalPages" class="p-1 rounded border disabled:opacity-40 hover:bg-gray-50">
            <ChevronRight class="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>

    <!-- View Details Dialog -->
    <div v-if="viewDialog" class="fixed inset-0 z-50 flex items-center justify-center">
      <div class="absolute inset-0 bg-black/50" @click="viewDialog = false" />
      <div class="relative bg-white rounded-lg shadow-xl w-full max-w-lg mx-4 p-6 space-y-4 z-10">
        <div class="flex items-center justify-between">
          <h3 class="text-lg font-semibold flex items-center gap-2">
            <Bell class="w-5 h-5" />
            Reminder Details
          </h3>
          <button @click="viewDialog = false" class="text-gray-400 hover:text-gray-600">
            <X class="w-5 h-5" />
          </button>
        </div>
        <div v-if="selectedReminder" class="space-y-1 text-sm">
          <h4 class="font-medium text-base mb-3">{{ selectedReminder.name }}</h4>
          <div class="divide-y">
            <div class="flex justify-between py-2.5">
              <span class="text-gray-500">Module</span>
              <span class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium" :class="moduleBadgeClass(selectedReminder.module)">
                {{ selectedReminder.module }}
              </span>
            </div>
            <div class="flex justify-between py-2.5">
              <span class="text-gray-500">Target</span>
              <span class="font-medium capitalize">{{ selectedReminder.target }}</span>
            </div>
            <div class="flex justify-between py-2.5">
              <span class="text-gray-500">Timing</span>
              <span class="font-medium">{{ selectedReminder.timing }} days before due date</span>
            </div>
            <div class="flex justify-between py-2.5">
              <span class="text-gray-500">Status</span>
              <span :class="selectedReminder.enabled ? 'text-green-600' : 'text-gray-500'" class="font-medium">
                {{ selectedReminder.enabled ? 'Enabled' : 'Disabled' }}
              </span>
            </div>
            <div class="flex justify-between py-2.5">
              <span class="text-gray-500">Recipients</span>
              <span class="font-medium">{{ RECIPIENT_COUNTS[selectedReminder.id] ?? 0 }} students</span>
            </div>
          </div>
          <div class="pt-2">
            <p class="text-gray-500 mb-1">Description</p>
            <p class="text-gray-700 bg-gray-50 rounded p-3">{{ selectedReminder.description }}</p>
          </div>
        </div>
        <div class="flex justify-end gap-2 pt-2">
          <button @click="viewDialog = false" class="px-4 py-2 text-sm border rounded-md hover:bg-gray-50">Close</button>
          <button @click="toggleReminder(selectedReminder!.id)" class="px-4 py-2 text-sm bg-gray-900 text-white rounded-md hover:bg-gray-800">
            {{ selectedReminder?.enabled ? 'Disable' : 'Enable' }} Reminder
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { Bell, CheckCircle, XCircle, Search, Users, Eye, X, ChevronLeft, ChevronRight } from 'lucide-vue-next'
import { toast } from 'vue-sonner'

interface Reminder {
  id: number
  name: string
  module: string
  target: 'unpaid' | 'overdue' | 'both'
  timing: number
  enabled: boolean
  description: string
}

const RECIPIENT_COUNTS: Record<number, number> = { 1: 45, 2: 52, 3: 38, 4: 27, 5: 33, 6: 19 }

const reminders = ref<Reminder[]>([
  {
    id: 1,
    name: 'Tuition First Reminder',
    module: 'Tuition',
    target: 'unpaid',
    timing: 7,
    enabled: true,
    description: 'First payment reminder sent to parents 7 days before the tuition due date for unpaid invoices.',
  },
  {
    id: 2,
    name: 'Tuition Final Notice',
    module: 'Tuition',
    target: 'overdue',
    timing: 1,
    enabled: true,
    description: 'Final overdue notice for tuition fees that remain unpaid past the due date.',
  },
  {
    id: 3,
    name: 'ECA & EAS Reminder',
    module: 'ECA & EAS',
    target: 'unpaid',
    timing: 7,
    enabled: true,
    description: 'Payment reminder for ECA and EAS program fees sent 7 days before due date.',
  },
  {
    id: 4,
    name: 'Camp Fee Reminder',
    module: 'Camp',
    target: 'unpaid',
    timing: 14,
    enabled: false,
    description: 'Advance reminder sent 14 days before camp fee due date to ensure timely payment.',
  },
  {
    id: 5,
    name: 'Trip Payment Notice',
    module: 'Trip',
    target: 'unpaid',
    timing: 7,
    enabled: true,
    description: 'Trip payment reminder sent 7 days before due date to notify parents of outstanding balances.',
  },
  {
    id: 6,
    name: 'Event & Exam Reminder',
    module: 'Event & Exam',
    target: 'unpaid',
    timing: 3,
    enabled: false,
    description: 'Short-notice reminder for event and exam fees sent 3 days before the payment deadline.',
  },
])

const staged = ref({ search: '', module: '', target: '', status: '' })
const applied = ref({ search: '', module: '', target: '', status: '' })

const PER_PAGE = 10
const page = ref(1)

const filtered = computed(() => {
  return reminders.value.filter(r => {
    if (applied.value.search && !r.name.toLowerCase().includes(applied.value.search.toLowerCase())) return false
    if (applied.value.module && r.module !== applied.value.module) return false
    if (applied.value.target && r.target !== applied.value.target) return false
    if (applied.value.status === 'enabled' && !r.enabled) return false
    if (applied.value.status === 'disabled' && r.enabled) return false
    return true
  })
})

const totalPages = computed(() => Math.max(1, Math.ceil(filtered.value.length / PER_PAGE)))
const startIdx = computed(() => (page.value - 1) * PER_PAGE)
const endIdx = computed(() => startIdx.value + PER_PAGE)
const paginated = computed(() => filtered.value.slice(startIdx.value, endIdx.value))

const enabledCount = computed(() => reminders.value.filter(r => r.enabled).length)
const disabledCount = computed(() => reminders.value.filter(r => !r.enabled).length)

function applyFilters() {
  applied.value = { ...staged.value }
  page.value = 1
}

function clearFilters() {
  staged.value = { search: '', module: '', target: '', status: '' }
  applied.value = { search: '', module: '', target: '', status: '' }
  page.value = 1
}

function toggleReminder(id: number) {
  const r = reminders.value.find(x => x.id === id)
  if (!r) return
  r.enabled = !r.enabled
  toast.success(`Reminder "${r.name}" ${r.enabled ? 'enabled' : 'disabled'}`)
}

function moduleBadgeClass(module: string) {
  const map: Record<string, string> = {
    'Tuition': 'bg-blue-100 text-blue-700',
    'ECA & EAS': 'bg-green-100 text-green-700',
    'Camp': 'bg-orange-100 text-orange-700',
    'Trip': 'bg-amber-100 text-amber-700',
    'Event & Exam': 'bg-purple-100 text-purple-700',
  }
  return map[module] ?? 'bg-gray-100 text-gray-700'
}

const viewDialog = ref(false)
const selectedReminder = ref<Reminder | null>(null)

function openView(r: Reminder) {
  selectedReminder.value = r
  viewDialog.value = true
}
</script>
