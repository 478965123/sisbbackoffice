<template>
  <div class="space-y-6">
    <div class="flex items-center justify-between">
      <div>
        <h2 class="text-xl font-semibold">Camp Management</h2>
        <p class="text-sm text-gray-500">Manage camp programs, weeks, and registrations</p>
      </div>
      <button @click="openCreate" class="inline-flex items-center gap-2 h-9 px-4 text-sm rounded-md bg-primary text-white font-medium hover:bg-primary/90">
        <Plus class="w-4 h-4" /> Add Camp
      </button>
    </div>

    <!-- Filters -->
    <div class="rounded-lg border bg-white shadow-sm p-4">
      <div class="grid grid-cols-1 gap-3 md:grid-cols-3">
        <div class="relative md:col-span-2">
          <Search class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
          <input v-model="search" placeholder="Search camp name, vendor…" class="w-full h-10 rounded-md border border-gray-300 pl-10 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary" />
        </div>
        <select v-model="statusFilter" class="h-10 rounded-md border border-gray-300 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary">
          <option value="all">All Statuses</option>
          <option value="upcoming">Upcoming</option>
          <option value="open">Open</option>
          <option value="full">Full</option>
          <option value="closed">Closed</option>
          <option value="unscheduled">Unscheduled</option>
        </select>
      </div>
    </div>

    <!-- Summary -->
    <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
      <div v-for="stat in summaryStats" :key="stat.label" class="rounded-lg border bg-white shadow-sm p-4">
        <p class="text-xs text-gray-500 mb-1">{{ stat.label }}</p>
        <p class="text-xl font-bold" :class="stat.color">{{ stat.value }}</p>
      </div>
    </div>

    <!-- Table -->
    <div class="rounded-lg border bg-white shadow-sm overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full text-sm">
          <thead class="bg-gray-50 border-b">
            <tr>
              <th class="px-4 py-3 text-left font-medium text-gray-600">Camp Program</th>
              <th class="px-4 py-3 text-left font-medium text-gray-600">Vendor</th>
              <th class="px-4 py-3 text-left font-medium text-gray-600">Weeks</th>
              <th class="px-4 py-3 text-left font-medium text-gray-600">Enrollment</th>
              <th class="px-4 py-3 text-left font-medium text-gray-600">Status</th>
              <th class="px-4 py-3 text-left font-medium text-gray-600">Actions</th>
            </tr>
          </thead>
          <tbody class="divide-y">
            <tr v-for="camp in paginatedCamps" :key="camp.id" class="hover:bg-gray-50">
              <td class="px-4 py-3">
                <div class="font-medium">{{ camp.name }}</div>
                <div class="text-xs text-gray-500 max-w-xs truncate">{{ camp.description }}</div>
              </td>
              <td class="px-4 py-3 text-sm">{{ camp.vendor }}</td>
              <td class="px-4 py-3 text-sm">{{ camp.weeks.length }} weeks</td>
              <td class="px-4 py-3">
                <div class="flex items-center gap-2">
                  <span class="text-sm font-medium">{{ camp.registeredCount }}/{{ camp.maxCapacityPerWeek }}</span>
                  <div class="w-16 h-1.5 rounded-full bg-gray-200">
                    <div class="h-1.5 rounded-full" :class="getCapColor(camp.registeredCount, camp.maxCapacityPerWeek)" :style="{ width: Math.min(100, camp.registeredCount/camp.maxCapacityPerWeek*100)+'%' }"></div>
                  </div>
                </div>
              </td>
              <td class="px-4 py-3">
                <span class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium" :class="campStatusClass(camp.status)">{{ campStatusLabel(camp.status) }}</span>
              </td>
              <td class="px-4 py-3">
                <div class="flex gap-1">
                  <button @click="selectedCamp = camp" class="h-7 w-7 rounded hover:bg-gray-100 flex items-center justify-center"><Eye class="w-4 h-4" /></button>
                  <button @click="editCamp = { ...camp }; showEdit = true" class="h-7 w-7 rounded hover:bg-gray-100 flex items-center justify-center"><Pencil class="w-4 h-4" /></button>
                  <button @click="deleteCampId = camp.id; showDeleteCamp = true" class="h-7 w-7 rounded hover:bg-gray-100 flex items-center justify-center text-red-500"><Trash2 class="w-4 h-4" /></button>
                </div>
              </td>
            </tr>
            <tr v-if="!paginatedCamps.length"><td colspan="6" class="px-4 py-8 text-center text-gray-500">No camps found.</td></tr>
          </tbody>
        </table>
      </div>
      <div class="flex justify-between items-center px-6 py-3 border-t text-sm text-gray-500">
        <span>{{ startIdx + 1 }}–{{ Math.min(endIdx, filteredCamps.length) }} of {{ filteredCamps.length }}</span>
        <div class="flex items-center gap-1">
          <button @click="page = Math.max(1, page-1)" :disabled="page===1" class="h-7 w-7 rounded border disabled:opacity-50 hover:bg-gray-50 flex items-center justify-center"><ChevronLeft class="w-4 h-4" /></button>
          <span>{{ page }}/{{ totalPages }}</span>
          <button @click="page = Math.min(totalPages, page+1)" :disabled="page===totalPages" class="h-7 w-7 rounded border disabled:opacity-50 hover:bg-gray-50 flex items-center justify-center"><ChevronRight class="w-4 h-4" /></button>
        </div>
      </div>
    </div>

    <!-- Detail Dialog -->
    <div v-if="selectedCamp" class="fixed inset-0 z-50 flex items-center justify-center">
      <div class="absolute inset-0 bg-black/50" @click="selectedCamp = null"></div>
      <div class="relative bg-white rounded-lg shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto p-6 z-10 m-4">
        <button @click="selectedCamp = null" class="absolute top-4 right-4 p-1 rounded hover:bg-gray-100"><X class="w-5 h-5 text-gray-400" /></button>
        <h3 class="text-lg font-semibold mb-4">{{ selectedCamp.name }}</h3>
        <div class="space-y-3 text-sm">
          <div class="grid grid-cols-2 gap-3">
            <div><p class="text-gray-500">Vendor</p><p class="font-medium">{{ selectedCamp.vendor }}</p></div>
            <div><p class="text-gray-500">Status</p><span class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium" :class="campStatusClass(selectedCamp.status)">{{ campStatusLabel(selectedCamp.status) }}</span></div>
            <div><p class="text-gray-500">Max Capacity/Week</p><p class="font-medium">{{ selectedCamp.maxCapacityPerWeek }}</p></div>
            <div><p class="text-gray-500">Registered</p><p class="font-medium">{{ selectedCamp.registeredCount }}</p></div>
          </div>
          <div>
            <p class="text-gray-500 mb-2">Description</p>
            <p>{{ selectedCamp.description }}</p>
          </div>
          <div>
            <p class="text-gray-500 mb-2 font-medium">Weeks ({{ selectedCamp.weeks.length }})</p>
            <div class="space-y-2">
              <div v-for="w in selectedCamp.weeks" :key="w.key" class="flex justify-between items-center p-2 bg-gray-50 rounded text-sm">
                <div>
                  <span class="font-medium">{{ w.name }}</span>
                  <span class="text-gray-500 ml-2">{{ w.dateFrom }} – {{ w.dateTo }}</span>
                </div>
                <span class="font-medium text-primary">฿{{ w.price.toLocaleString() }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Delete Confirm -->
    <div v-if="showDeleteCamp" class="fixed inset-0 z-50 flex items-center justify-center">
      <div class="absolute inset-0 bg-black/50" @click="showDeleteCamp = false"></div>
      <div class="relative bg-white rounded-lg shadow-xl w-full max-w-md p-6 z-10">
        <h3 class="text-lg font-semibold mb-2">Delete Camp Program</h3>
        <p class="text-sm text-gray-500 mb-6">Are you sure? This action cannot be undone.</p>
        <div class="flex justify-end gap-2">
          <button @click="showDeleteCamp = false" class="h-9 px-4 text-sm rounded-md border border-gray-300 hover:bg-gray-50 font-medium">Cancel</button>
          <button @click="confirmDeleteCamp" class="h-9 px-4 text-sm rounded-md bg-red-600 text-white font-medium hover:bg-red-700">Delete</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { toast } from 'vue-sonner'
import { Search, Plus, Eye, Pencil, Trash2, ChevronLeft, ChevronRight, X } from 'lucide-vue-next'

interface Week { key: string; name: string; dateFrom: string; dateTo: string; price: number }
interface Camp { id: string; name: string; vendor: string; description: string; weeks: Week[]; maxCapacityPerWeek: number; registeredCount: number; status: string; createdAt: string }

const mockCamps: Camp[] = [
  { id: 'camp-001', name: 'SISB Summer Camp 2026', vendor: 'STEM Academy', description: 'A full summer of STEM, arts, and outdoor adventures.', weeks: [{ key: 'w1', name: 'Week 1', dateFrom: '2026-06-08', dateTo: '2026-06-12', price: 8500 }, { key: 'w2', name: 'Week 2', dateFrom: '2026-06-15', dateTo: '2026-06-19', price: 8500 }], maxCapacityPerWeek: 50, registeredCount: 38, status: 'open', createdAt: '2026-01-15' },
  { id: 'camp-002', name: 'Science & Nature Camp', vendor: 'EduNature', description: 'Explore ecology and environmental science at Khao Yai.', weeks: [{ key: 'w1', name: 'Week 1', dateFrom: '2026-08-03', dateTo: '2026-08-07', price: 12000 }], maxCapacityPerWeek: 30, registeredCount: 30, status: 'full', createdAt: '2026-02-01' },
  { id: 'camp-003', name: 'Leadership Camp', vendor: 'Future Leaders', description: 'Develop leadership skills and teamwork.', weeks: [{ key: 'w1', name: 'Week 1', dateFrom: '2026-04-07', dateTo: '2026-04-11', price: 9500 }], maxCapacityPerWeek: 40, registeredCount: 25, status: 'upcoming', createdAt: '2026-01-20' },
  { id: 'camp-004', name: 'Winter Sports Camp 2025', vendor: 'Sports Pro', description: 'Skiing and snowboarding experience.', weeks: [{ key: 'w1', name: 'Week 1', dateFrom: '2025-12-20', dateTo: '2025-12-24', price: 11000 }], maxCapacityPerWeek: 35, registeredCount: 35, status: 'closed', createdAt: '2025-10-01' },
  { id: 'camp-005', name: 'Art & Culture Camp', vendor: 'Creative Kids', description: 'Thai arts and culture immersion.', weeks: [{ key: 'w1', name: 'Week 1', dateFrom: '2025-10-06', dateTo: '2025-10-10', price: 7500 }], maxCapacityPerWeek: 25, registeredCount: 18, status: 'closed', createdAt: '2025-08-15' },
]

const allCamps = ref<Camp[]>(mockCamps)
const search = ref('')
const statusFilter = ref('all')
const page = ref(1)
const PER_PAGE = 8
const selectedCamp = ref<Camp | null>(null)
const showEdit = ref(false)
const editCamp = ref<Camp | null>(null)
const showDeleteCamp = ref(false)
const deleteCampId = ref<string | null>(null)

const filteredCamps = computed(() => {
  let r = allCamps.value
  if (search.value) { const s = search.value.toLowerCase(); r = r.filter(c => c.name.toLowerCase().includes(s) || c.vendor.toLowerCase().includes(s)) }
  if (statusFilter.value !== 'all') r = r.filter(c => c.status === statusFilter.value)
  return r
})
const totalPages = computed(() => Math.max(1, Math.ceil(filteredCamps.value.length / PER_PAGE)))
const startIdx = computed(() => (page.value - 1) * PER_PAGE)
const endIdx = computed(() => startIdx.value + PER_PAGE)
const paginatedCamps = computed(() => filteredCamps.value.slice(startIdx.value, endIdx.value))
const summaryStats = computed(() => [
  { label: 'Total Camps', value: filteredCamps.value.length, color: 'text-gray-800' },
  { label: 'Open', value: filteredCamps.value.filter(c => c.status === 'open').length, color: 'text-green-600' },
  { label: 'Total Enrolled', value: filteredCamps.value.reduce((s, c) => s + c.registeredCount, 0), color: 'text-blue-600' },
  { label: 'Full', value: filteredCamps.value.filter(c => c.status === 'full').length, color: 'text-red-600' },
])

function campStatusClass(s: string) {
  const m: Record<string, string> = { open: 'bg-green-100 text-green-700', full: 'bg-red-100 text-red-700', upcoming: 'bg-blue-100 text-blue-700', closed: 'bg-gray-100 text-gray-600', unscheduled: 'bg-yellow-100 text-yellow-700' }
  return m[s] ?? ''
}
function campStatusLabel(s: string) {
  const m: Record<string, string> = { open: 'Open', full: 'Full', upcoming: 'Upcoming', closed: 'Closed', unscheduled: 'Unscheduled' }
  return m[s] ?? s
}
function getCapColor(r: number, c: number) {
  const p = r / c * 100
  return p >= 100 ? 'bg-red-500' : p >= 80 ? 'bg-yellow-500' : 'bg-green-500'
}
function openCreate() { toast.info('Create camp dialog — coming soon') }
function confirmDeleteCamp() {
  allCamps.value = allCamps.value.filter(c => c.id !== deleteCampId.value)
  showDeleteCamp.value = false; deleteCampId.value = null
  toast.success('Camp deleted')
}
</script>
