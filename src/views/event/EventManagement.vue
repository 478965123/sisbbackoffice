<template>
  <div class="space-y-6">
    <div class="flex items-center justify-between">
      <div>
        <h2 class="text-xl font-semibold">Event Management</h2>
        <p class="text-sm text-gray-500">Create and manage events and exams</p>
      </div>
      <div class="flex gap-2">
        <button @click="exportEvents" class="inline-flex items-center gap-2 h-9 px-4 text-sm rounded-md border border-gray-300 hover:bg-gray-50 font-medium">
          <Download class="w-4 h-4" /> Export CSV
        </button>
        <button @click="showAdd = true" class="inline-flex items-center gap-2 h-9 px-4 text-sm rounded-md bg-primary text-white font-medium hover:bg-primary/90">
          <Plus class="w-4 h-4" /> Add Event
        </button>
      </div>
    </div>

    <!-- Summary Cards -->
    <div class="grid grid-cols-3 gap-4">
      <div class="rounded-lg border bg-white shadow-sm p-4">
        <div class="flex items-center justify-between pb-2">
          <p class="text-sm font-medium text-gray-600">All Events</p>
          <Calendar class="w-4 h-4 text-gray-400" />
        </div>
        <div class="text-2xl font-bold">{{ events.length }}</div>
      </div>
      <div class="rounded-lg border bg-white shadow-sm p-4">
        <div class="flex items-center justify-between pb-2">
          <p class="text-sm font-medium text-gray-600">Open</p>
          <Eye class="w-4 h-4 text-green-600" />
        </div>
        <div class="text-2xl font-bold text-green-600">{{ events.filter(e => e.status === 'open').length }}</div>
        <p class="text-xs text-gray-500">{{ events.filter(e => e.status === 'draft').length }} draft</p>
      </div>
      <div class="rounded-lg border bg-white shadow-sm p-4">
        <div class="flex items-center justify-between pb-2">
          <p class="text-sm font-medium text-gray-600">Total Registered</p>
          <Users class="w-4 h-4 text-blue-600" />
        </div>
        <div class="text-2xl font-bold text-blue-600">{{ events.reduce((s, e) => s + e.registered, 0) }}</div>
        <p class="text-xs text-gray-500">All campuses</p>
      </div>
    </div>

    <!-- Filters -->
    <div class="rounded-lg border bg-white shadow-sm p-5">
      <div class="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
        <div class="relative lg:col-span-2">
          <Search class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
          <input v-model="search" placeholder="Search events..." class="w-full h-10 rounded-md border border-gray-300 pl-10 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary" />
        </div>
        <select v-model="categoryFilter" class="h-10 rounded-md border border-gray-300 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary">
          <option value="all">All Categories</option>
          <option value="Events">Events</option>
          <option value="Exams">Exams</option>
        </select>
        <select v-model="statusFilter" class="h-10 rounded-md border border-gray-300 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary">
          <option value="all">All Statuses</option>
          <option value="open">Open</option>
          <option value="closed">Closed</option>
          <option value="cancelled">Cancelled</option>
          <option value="draft">Draft</option>
        </select>
      </div>
      <div class="flex justify-end gap-2 mt-4">
        <button @click="clearFilters" class="h-9 px-4 text-sm rounded-md border border-gray-300 hover:bg-gray-50 font-medium">Clear All</button>
        <button @click="applyFilters" class="h-9 px-4 text-sm rounded-md bg-primary text-white font-medium hover:bg-primary/90">Apply Filters</button>
      </div>
    </div>

    <!-- Table -->
    <div class="rounded-lg border bg-white shadow-sm overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full text-sm">
          <thead class="bg-gray-50 border-b">
            <tr>
              <th class="px-4 py-3 text-left font-medium text-gray-600 w-16">ID</th>
              <th class="px-4 py-3 text-left font-medium text-gray-600 cursor-pointer select-none" @click="toggleSort('name')">
                <span class="flex items-center gap-1">Event Name <ArrowUpDown class="w-3 h-3" /></span>
              </th>
              <th class="px-4 py-3 text-left font-medium text-gray-600">Category</th>
              <th class="px-4 py-3 text-left font-medium text-gray-600 cursor-pointer select-none" @click="toggleSort('date')">
                <span class="flex items-center gap-1">Date <ArrowUpDown class="w-3 h-3" /></span>
              </th>
              <th class="px-4 py-3 text-left font-medium text-gray-600">Price</th>
              <th class="px-4 py-3 text-left font-medium text-gray-600">Quota / Reg.</th>
              <th class="px-4 py-3 text-center font-medium text-gray-600">Paid</th>
              <th class="px-4 py-3 text-center font-medium text-gray-600">Unpaid</th>
              <th class="px-4 py-3 text-left font-medium text-gray-600">Status</th>
              <th class="px-4 py-3 text-center font-medium text-gray-600">Actions</th>
            </tr>
          </thead>
          <tbody class="divide-y">
            <tr v-for="ev in paginatedEvents" :key="ev.id" class="hover:bg-gray-50">
              <td class="px-4 py-3 font-medium text-sm">{{ ev.id }}</td>
              <td class="px-4 py-3">
                <div class="font-medium">{{ ev.name }}</div>
                <div v-if="ev.description" class="text-xs text-gray-500 truncate max-w-xs">{{ ev.description }}</div>
              </td>
              <td class="px-4 py-3 text-sm">{{ ev.category }}</td>
              <td class="px-4 py-3 text-sm">
                <span class="flex items-center gap-1"><Calendar class="w-4 h-4 text-gray-400" />{{ ev.date }}</span>
              </td>
              <td class="px-4 py-3 text-sm">
                <span v-if="ev.price > 0">฿{{ ev.price.toLocaleString() }}</span>
                <span v-else class="text-gray-400">Free</span>
              </td>
              <td class="px-4 py-3 text-sm">{{ ev.registered }} / {{ ev.quota }}</td>
              <td class="px-4 py-3 text-center">
                <span class="text-green-600 font-medium">{{ (eventStats[ev.name] ?? { paid: 0, unpaid: 0 }).paid }}</span>
              </td>
              <td class="px-4 py-3 text-center">
                <span class="text-yellow-600 font-medium">{{ (eventStats[ev.name] ?? { paid: 0, unpaid: 0 }).unpaid }}</span>
              </td>
              <td class="px-4 py-3">
                <span class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium" :class="statusClass(ev.status)">{{ statusLabel(ev.status) }}</span>
              </td>
              <td class="px-4 py-3 text-center">
                <div class="flex justify-center gap-1">
                  <button @click="viewEvent = ev" class="h-7 w-7 rounded hover:bg-gray-100 flex items-center justify-center"><Eye class="w-4 h-4" /></button>
                  <button @click="openEdit(ev)" :disabled="ev.status !== 'draft'" class="h-7 w-7 rounded hover:bg-gray-100 flex items-center justify-center disabled:opacity-30"><Pencil class="w-4 h-4" /></button>
                  <button @click="openDelete(ev)" :disabled="['open','completed'].includes(ev.status)" class="h-7 w-7 rounded hover:bg-gray-100 flex items-center justify-center text-red-500 disabled:opacity-30"><Trash2 class="w-4 h-4" /></button>
                </div>
              </td>
            </tr>
            <tr v-if="!paginatedEvents.length">
              <td colspan="10" class="px-4 py-8 text-center text-gray-500">No events found.</td>
            </tr>
          </tbody>
        </table>
      </div>
      <div class="flex justify-between items-center px-6 py-3 border-t text-sm text-gray-500">
        <span>{{ startIdx + 1 }}–{{ Math.min(endIdx, filteredEvents.length) }} of {{ filteredEvents.length }}</span>
        <div class="flex items-center gap-1">
          <button @click="page = Math.max(1, page-1)" :disabled="page===1" class="h-7 w-7 rounded border disabled:opacity-50 hover:bg-gray-50 flex items-center justify-center"><ChevronLeft class="w-4 h-4" /></button>
          <span>{{ page }}/{{ totalPages }}</span>
          <button @click="page = Math.min(totalPages, page+1)" :disabled="page===totalPages" class="h-7 w-7 rounded border disabled:opacity-50 hover:bg-gray-50 flex items-center justify-center"><ChevronRight class="w-4 h-4" /></button>
        </div>
      </div>
    </div>

    <!-- View Dialog -->
    <div v-if="viewEvent" class="fixed inset-0 z-50 flex items-center justify-center">
      <div class="absolute inset-0 bg-black/50" @click="viewEvent = null"></div>
      <div class="relative bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 z-10 m-4">
        <button @click="viewEvent = null" class="absolute top-4 right-4 p-1 rounded hover:bg-gray-100"><X class="w-5 h-5 text-gray-400" /></button>
        <h3 class="text-lg font-semibold mb-4">Event Details</h3>
        <div class="space-y-4">
          <div class="grid grid-cols-2 gap-4">
            <div><p class="text-gray-500 text-sm">Event ID</p><p class="font-medium">{{ viewEvent.id }}</p></div>
            <div><p class="text-gray-500 text-sm">Status</p><span class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium" :class="statusClass(viewEvent.status)">{{ statusLabel(viewEvent.status) }}</span></div>
          </div>
          <div><p class="text-gray-500 text-sm">Event Name</p><p class="font-medium">{{ viewEvent.name }}</p></div>
          <div class="grid grid-cols-2 gap-4">
            <div><p class="text-gray-500 text-sm">Category</p><p class="font-medium">{{ viewEvent.category }}</p></div>
            <div><p class="text-gray-500 text-sm">Registered</p><p class="font-medium">{{ viewEvent.registered }}</p></div>
          </div>
          <div class="rounded-lg border p-4 space-y-3">
            <p class="text-sm font-medium">Normal Price</p>
            <div class="grid grid-cols-2 gap-4">
              <div><p class="text-gray-500 text-sm">Date</p><p class="font-medium">{{ viewEvent.date }}</p></div>
              <div><p class="text-gray-500 text-sm">End Date</p><p class="font-medium">{{ viewEvent.endDate || '—' }}</p></div>
              <div><p class="text-gray-500 text-sm">Quota</p><p class="font-medium">{{ viewEvent.quota }}</p></div>
              <div><p class="text-gray-500 text-sm">Price</p><p class="font-medium">{{ viewEvent.price > 0 ? '฿' + viewEvent.price.toLocaleString() : 'Free' }}</p></div>
            </div>
          </div>
          <div v-if="viewEvent.earlyBirdStartDate || viewEvent.earlyBirdQuota || viewEvent.earlyBirdPrice" class="rounded-lg border p-4 space-y-3">
            <p class="text-sm font-medium">Early Bird</p>
            <div class="grid grid-cols-2 gap-4">
              <div v-if="viewEvent.earlyBirdStartDate"><p class="text-gray-500 text-sm">Start Date</p><p class="font-medium">{{ viewEvent.earlyBirdStartDate }}</p></div>
              <div v-if="viewEvent.earlyBirdEndDate"><p class="text-gray-500 text-sm">End Date</p><p class="font-medium">{{ viewEvent.earlyBirdEndDate }}</p></div>
              <div v-if="viewEvent.earlyBirdQuota != null"><p class="text-gray-500 text-sm">Quota</p><p class="font-medium">{{ viewEvent.earlyBirdQuota }}</p></div>
              <div v-if="viewEvent.earlyBirdPrice != null"><p class="text-gray-500 text-sm">Price</p><p class="font-medium">฿{{ viewEvent.earlyBirdPrice.toLocaleString() }}</p></div>
            </div>
          </div>
          <div v-if="viewEvent.description"><p class="text-gray-500 text-sm">Description</p><p class="font-medium">{{ viewEvent.description }}</p></div>
        </div>
        <div class="flex justify-end mt-4">
          <button @click="viewEvent = null" class="h-9 px-4 text-sm rounded-md border border-gray-300 hover:bg-gray-50 font-medium">Close</button>
        </div>
      </div>
    </div>

    <!-- Add / Edit Dialog -->
    <div v-if="showAdd || showEdit" class="fixed inset-0 z-50 flex items-center justify-center">
      <div class="absolute inset-0 bg-black/50" @click="closeForm"></div>
      <div class="relative bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 z-10 m-4">
        <button @click="closeForm" class="absolute top-4 right-4 p-1 rounded hover:bg-gray-100"><X class="w-5 h-5 text-gray-400" /></button>
        <h3 class="text-lg font-semibold mb-1">{{ showAdd ? 'Add New Event' : 'Edit Event' }}</h3>
        <p class="text-sm text-gray-500 mb-4">{{ showAdd ? 'Create a new event or exam' : 'Update event information' }}</p>
        <div class="space-y-4">
          <div>
            <label class="text-sm font-medium">Event Name *</label>
            <input v-model="form.name" placeholder="e.g., Science Fair 2026" class="mt-1 w-full h-10 rounded-md border border-gray-300 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary" />
          </div>
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="text-sm font-medium">Category *</label>
              <select v-model="form.category" class="mt-1 w-full h-10 rounded-md border border-gray-300 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary">
                <option value="Events">Events</option>
                <option value="Exams">Exams</option>
              </select>
            </div>
            <div>
              <label class="text-sm font-medium">Status</label>
              <select v-model="form.status" class="mt-1 w-full h-10 rounded-md border border-gray-300 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary">
                <option value="draft">Draft</option>
                <option value="open">Open</option>
                <option value="closed">Closed</option>
              </select>
            </div>
          </div>
          <div class="rounded-lg border p-4 space-y-3">
            <p class="text-sm font-medium">Normal Price</p>
            <div class="grid grid-cols-2 gap-4">
              <div>
                <label class="text-sm font-medium">Date *</label>
                <input type="date" v-model="form.date" class="mt-1 w-full h-10 rounded-md border border-gray-300 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary" />
              </div>
              <div>
                <label class="text-sm font-medium">End Date</label>
                <input type="date" v-model="form.endDate" class="mt-1 w-full h-10 rounded-md border border-gray-300 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary" />
              </div>
              <div>
                <label class="text-sm font-medium">Quota</label>
                <input type="number" v-model.number="form.quota" class="mt-1 w-full h-10 rounded-md border border-gray-300 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary" />
              </div>
              <div>
                <label class="text-sm font-medium">Price (THB)</label>
                <input type="number" v-model.number="form.price" class="mt-1 w-full h-10 rounded-md border border-gray-300 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary" />
              </div>
            </div>
          </div>
          <div class="rounded-lg border p-4 space-y-3">
            <p class="text-sm font-medium">Early Bird</p>
            <div class="grid grid-cols-2 gap-4">
              <div>
                <label class="text-sm font-medium">Start Date</label>
                <input type="date" v-model="form.earlyBirdStartDate" class="mt-1 w-full h-10 rounded-md border border-gray-300 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary" />
              </div>
              <div>
                <label class="text-sm font-medium">End Date</label>
                <input type="date" v-model="form.earlyBirdEndDate" class="mt-1 w-full h-10 rounded-md border border-gray-300 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary" />
              </div>
              <div>
                <label class="text-sm font-medium">Quota</label>
                <input type="number" min="0" v-model.number="form.earlyBirdQuota" placeholder="e.g. 30" class="mt-1 w-full h-10 rounded-md border border-gray-300 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary" />
              </div>
              <div>
                <label class="text-sm font-medium">Price (THB)</label>
                <input type="number" min="0" v-model.number="form.earlyBirdPrice" placeholder="e.g. 1000" class="mt-1 w-full h-10 rounded-md border border-gray-300 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary" />
              </div>
            </div>
          </div>
          <div>
            <label class="text-sm font-medium">Description</label>
            <textarea v-model="form.description" rows="3" class="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary resize-none"></textarea>
          </div>
        </div>
        <div class="flex justify-end gap-2 mt-6">
          <button @click="closeForm" class="h-9 px-4 text-sm rounded-md border border-gray-300 hover:bg-gray-50 font-medium">Cancel</button>
          <button @click="showAdd ? submitAdd() : submitEdit()" class="h-9 px-4 text-sm rounded-md bg-primary text-white font-medium hover:bg-primary/90">
            {{ showAdd ? 'Create Event' : 'Save Changes' }}
          </button>
        </div>
      </div>
    </div>

    <!-- Delete Dialog -->
    <div v-if="showDelete && deleteTarget" class="fixed inset-0 z-50 flex items-center justify-center">
      <div class="absolute inset-0 bg-black/50" @click="showDelete = false"></div>
      <div class="relative bg-white rounded-lg shadow-xl w-full max-w-md p-6 z-10">
        <h3 class="text-lg font-semibold mb-2">Delete Event</h3>
        <p class="text-sm text-gray-500 mb-4">Are you sure you want to delete this event? This action cannot be undone.</p>
        <div class="p-4 bg-gray-50 rounded-lg space-y-2 mb-6">
          <p><strong>Event:</strong> {{ deleteTarget.name }}</p>
          <p><strong>Date:</strong> {{ deleteTarget.date }}</p>
        </div>
        <div class="flex justify-end gap-2">
          <button @click="showDelete = false" class="h-9 px-4 text-sm rounded-md border border-gray-300 hover:bg-gray-50 font-medium">Cancel</button>
          <button @click="confirmDelete" class="h-9 px-4 text-sm rounded-md bg-red-600 text-white font-medium hover:bg-red-700">Delete Event</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { toast } from 'vue-sonner'
import { Search, Download, Plus, Eye, Pencil, Trash2, Calendar, Users, ArrowUpDown, ChevronLeft, ChevronRight, X } from 'lucide-vue-next'

interface EventItem {
  id: string; name: string; category: 'Events' | 'Exams'; date: string; endDate?: string
  price: number; description?: string; status: 'draft' | 'open' | 'closed' | 'completed' | 'cancelled'
  quota: number; registered: number
  earlyBirdStartDate?: string; earlyBirdEndDate?: string; earlyBirdQuota?: number; earlyBirdPrice?: number
  createdAt: string; updatedAt: string
}

const mockPaymentStats: Record<string, { paid: number; unpaid: number }> = {
  'Songkran STEM Festival': { paid: 10, unpaid: 4 },
  'Mid-Year Assessment 2026': { paid: 10, unpaid: 4 },
  'Inter-School Science Fair': { paid: 10, unpaid: 4 },
  'End-of-Year Music Gala': { paid: 10, unpaid: 4 },
  'Cambridge English Test': { paid: 10, unpaid: 4 },
}

const initialEvents: EventItem[] = [
  { id: 'EV001', name: 'Songkran STEM Festival', category: 'Events', date: '2026-04-13', price: 1200, description: 'Annual Songkran-themed STEM festival combining cultural celebration with science and technology activities.', status: 'open', quota: 200, registered: 17, createdAt: '2026-03-01T08:00:00Z', updatedAt: '2026-03-15T10:00:00Z' },
  { id: 'EV002', name: 'Mid-Year Assessment 2026', category: 'Exams', date: '2026-06-15', price: 0, description: 'Internal mid-year academic assessment for all enrolled students. No external participation.', status: 'open', quota: 500, registered: 17, createdAt: '2026-03-10T08:00:00Z', updatedAt: '2026-03-10T08:00:00Z' },
  { id: 'EV003', name: 'Inter-School Science Fair', category: 'Events', date: '2026-05-20', price: 500, description: 'Collaborative science fair open to partner schools. Internal students participate free of charge.', status: 'open', quota: 120, registered: 17, createdAt: '2026-03-05T08:00:00Z', updatedAt: '2026-03-20T09:00:00Z' },
  { id: 'EV004', name: 'End-of-Year Music Gala', category: 'Events', date: '2026-06-28', price: 0, description: 'Annual music showcase celebrating student achievements across all grade levels. Free admission.', status: 'open', quota: 500, registered: 17, createdAt: '2026-03-12T08:00:00Z', updatedAt: '2026-03-12T08:00:00Z' },
  { id: 'EV005', name: 'Cambridge English Test', category: 'Exams', date: '2026-07-10', price: 3500, description: 'Internationally recognised Cambridge English proficiency examination administered on-campus.', status: 'open', quota: 80, registered: 17, createdAt: '2026-03-08T08:00:00Z', updatedAt: '2026-03-22T11:00:00Z' },
]

const events = ref<EventItem[]>(initialEvents)
const search = ref('')
const categoryFilter = ref('all')
const statusFilter = ref('all')
const appliedSearch = ref('')
const appliedCategory = ref('all')
const appliedStatus = ref('all')
const page = ref(1)
const PER_PAGE = 10
const viewEvent = ref<EventItem | null>(null)
const showAdd = ref(false)
const showEdit = ref(false)
const showDelete = ref(false)
const deleteTarget = ref<EventItem | null>(null)
const editTarget = ref<EventItem | null>(null)
const sortField = ref<string | null>(null)
const sortDir = ref<'asc' | 'desc'>('asc')

const emptyForm = () => ({ name: '', category: 'Events' as const, date: '', endDate: '', price: 0, description: '', status: 'draft' as const, quota: 0, earlyBirdStartDate: '', earlyBirdEndDate: '', earlyBirdQuota: undefined as number | undefined, earlyBirdPrice: undefined as number | undefined })
const form = ref(emptyForm())

const eventStats = computed<Record<string, { paid: number; unpaid: number }>>(() => mockPaymentStats)

const filteredEvents = computed(() => {
  let r = events.value
  if (appliedSearch.value) { const s = appliedSearch.value.toLowerCase(); r = r.filter(e => e.name.toLowerCase().includes(s) || e.id.toLowerCase().includes(s)) }
  if (appliedCategory.value !== 'all') r = r.filter(e => e.category === appliedCategory.value)
  if (appliedStatus.value !== 'all') r = r.filter(e => e.status === appliedStatus.value)
  if (sortField.value === 'name') r = [...r].sort((a, b) => sortDir.value === 'asc' ? a.name.localeCompare(b.name) : b.name.localeCompare(a.name))
  if (sortField.value === 'date') r = [...r].sort((a, b) => { const da = new Date(a.date).getTime(), db = new Date(b.date).getTime(); return sortDir.value === 'asc' ? da - db : db - da })
  return r
})
const totalPages = computed(() => Math.max(1, Math.ceil(filteredEvents.value.length / PER_PAGE)))
const startIdx = computed(() => (page.value - 1) * PER_PAGE)
const endIdx = computed(() => startIdx.value + PER_PAGE)
const paginatedEvents = computed(() => filteredEvents.value.slice(startIdx.value, endIdx.value))

function applyFilters() { appliedSearch.value = search.value; appliedCategory.value = categoryFilter.value; appliedStatus.value = statusFilter.value; page.value = 1 }
function clearFilters() { search.value = ''; categoryFilter.value = 'all'; statusFilter.value = 'all'; appliedSearch.value = ''; appliedCategory.value = 'all'; appliedStatus.value = 'all'; page.value = 1 }
function toggleSort(field: string) { if (sortField.value === field) { sortDir.value = sortDir.value === 'asc' ? 'desc' : 'asc' } else { sortField.value = field; sortDir.value = 'asc' } }
function closeForm() { showAdd.value = false; showEdit.value = false; form.value = emptyForm() }
function openEdit(ev: EventItem) { editTarget.value = ev; form.value = { name: ev.name, category: ev.category, date: ev.date, endDate: ev.endDate ?? '', price: ev.price, description: ev.description ?? '', status: ev.status, quota: ev.quota, earlyBirdStartDate: ev.earlyBirdStartDate ?? '', earlyBirdEndDate: ev.earlyBirdEndDate ?? '', earlyBirdQuota: ev.earlyBirdQuota, earlyBirdPrice: ev.earlyBirdPrice }; showEdit.value = true }
function openDelete(ev: EventItem) { deleteTarget.value = ev; showDelete.value = true }

function submitAdd() {
  if (!form.value.name || !form.value.date) { toast.error('Please fill in all required fields'); return }
  const newEv: EventItem = { id: `EV${String(events.value.length + 1).padStart(3, '0')}`, ...form.value, registered: 0, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }
  events.value = [...events.value, newEv]
  closeForm(); toast.success('Event created successfully')
}
function submitEdit() {
  if (!editTarget.value || !form.value.name || !form.value.date) { toast.error('Please fill in all required fields'); return }
  events.value = events.value.map(e => e.id === editTarget.value!.id ? { ...e, ...form.value, updatedAt: new Date().toISOString() } : e)
  closeForm(); toast.success('Event updated successfully')
}
function confirmDelete() {
  events.value = events.value.filter(e => e.id !== deleteTarget.value?.id)
  showDelete.value = false; deleteTarget.value = null; toast.success('Event deleted successfully')
}
function exportEvents() { toast.success(`Exported ${filteredEvents.value.length} events`) }

function statusClass(s: string) {
  const m: Record<string, string> = { open: 'bg-green-100 text-green-700', draft: 'bg-gray-100 text-gray-600', closed: 'bg-yellow-100 text-yellow-700', completed: 'bg-purple-100 text-purple-700', cancelled: 'bg-red-100 text-red-700' }
  return m[s] ?? ''
}
function statusLabel(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1)
}
</script>
