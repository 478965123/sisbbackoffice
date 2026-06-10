<template>
  <div class="space-y-4">
    <!-- Header -->
    <div class="flex items-center justify-between">
      <div>
        <h2 class="text-xl font-semibold">Trip Management</h2>
        <p class="text-sm text-gray-500">Manage field trips, schedules, and participants</p>
      </div>
      <button @click="openAdd" class="inline-flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700">
        <Plus class="w-4 h-4" /> Add Trip
      </button>
    </div>

    <!-- Summary Cards -->
    <div class="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      <div class="rounded-lg border bg-white shadow-sm p-4">
        <div class="flex items-center justify-between pb-2">
          <p class="text-sm font-medium text-gray-600">All Trips</p>
          <Bus class="w-4 h-4 text-gray-400" />
        </div>
        <div class="text-2xl font-bold">{{ trips.length }}</div>
        <p class="text-xs text-gray-500">Total trips in system</p>
      </div>
      <div class="rounded-lg border bg-white shadow-sm p-4">
        <div class="flex items-center justify-between pb-2">
          <p class="text-sm font-medium text-gray-600">Open Trips</p>
          <Calendar class="w-4 h-4 text-gray-400" />
        </div>
        <div class="text-2xl font-bold">{{ openCount }}</div>
        <p class="text-xs text-gray-500">Accepting registrations</p>
      </div>
      <div class="rounded-lg border bg-white shadow-sm p-4">
        <div class="flex items-center justify-between pb-2">
          <p class="text-sm font-medium text-gray-600">Total Registered</p>
          <Users class="w-4 h-4 text-gray-400" />
        </div>
        <div class="text-2xl font-bold">{{ totalRegistered }}</div>
        <p class="text-xs text-gray-500">Across all trips</p>
      </div>
      <div class="rounded-lg border bg-white shadow-sm p-4">
        <div class="flex items-center justify-between pb-2">
          <p class="text-sm font-medium text-gray-600">Total Revenue</p>
          <Coins class="w-4 h-4 text-gray-400" />
        </div>
        <div class="text-2xl font-bold">฿{{ totalRevenue.toLocaleString() }}</div>
        <p class="text-xs text-gray-500">From all trips</p>
      </div>
    </div>

    <!-- Filters -->
    <div class="rounded-lg border bg-white shadow-sm p-4">
      <div class="flex flex-wrap gap-3">
        <div class="relative flex-1 min-w-[200px]">
          <Search class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input v-model="searchStaged" placeholder="Search trips..." class="w-full pl-9 pr-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
        </div>
        <input v-model="destinationStaged" placeholder="Destination..." class="px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 min-w-[160px]" />
        <select v-model="statusStaged" class="px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
          <option value="">All Status</option>
          <option value="upcoming">Upcoming</option>
          <option value="ongoing">Ongoing</option>
          <option value="completed">Completed</option>
          <option value="cancelled">Cancelled</option>
        </select>
        <button @click="applyFilters" class="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700">Apply</button>
        <button @click="clearFilters" class="px-4 py-2 border rounded-lg text-sm hover:bg-gray-50">Clear</button>
      </div>
    </div>

    <!-- Table -->
    <div class="rounded-lg border bg-white shadow-sm overflow-hidden">
      <table class="w-full text-sm">
        <thead class="bg-gray-50 border-b">
          <tr>
            <th class="text-left px-4 py-3 font-medium text-gray-600 cursor-pointer select-none" @click="toggleSort('name')">
              <span class="flex items-center gap-1">Trip Name <ArrowUpDown class="w-3 h-3" /></span>
            </th>
            <th class="text-left px-4 py-3 font-medium text-gray-600">Destination</th>
            <th class="text-left px-4 py-3 font-medium text-gray-600 cursor-pointer select-none" @click="toggleSort('date')">
              <span class="flex items-center gap-1">Date <ArrowUpDown class="w-3 h-3" /></span>
            </th>
            <th class="text-left px-4 py-3 font-medium text-gray-600">Price</th>
            <th class="text-left px-4 py-3 font-medium text-gray-600">Registered</th>
            <th class="text-left px-4 py-3 font-medium text-gray-600">Paid/Unpaid</th>
            <th class="text-left px-4 py-3 font-medium text-gray-600">Status</th>
            <th class="text-left px-4 py-3 font-medium text-gray-600">Actions</th>
          </tr>
        </thead>
        <tbody class="divide-y">
          <tr v-for="trip in paginated" :key="trip.id" class="hover:bg-gray-50">
            <td class="px-4 py-3">
              <div class="font-medium">{{ trip.name }}</div>
              <div class="text-xs text-gray-400 font-mono">{{ trip.id }}</div>
            </td>
            <td class="px-4 py-3 text-gray-600 max-w-[180px]">
              <span class="truncate block">{{ trip.destination }}</span>
            </td>
            <td class="px-4 py-3 text-gray-600 whitespace-nowrap">
              <div>{{ formatDate(trip.startDate) }}</div>
              <div class="text-xs text-gray-400">→ {{ formatDate(trip.endDate) }}</div>
            </td>
            <td class="px-4 py-3 font-medium">฿{{ trip.price.toLocaleString() }}</td>
            <td class="px-4 py-3">
              <span class="font-medium">{{ STATS[trip.id]?.paid + STATS[trip.id]?.unpaid || trip.participants.reduce((s,p) => s + p.count, 0) }}</span>
              <span class="text-gray-400"> / {{ trip.capacity }}</span>
            </td>
            <td class="px-4 py-3">
              <span class="text-green-600 font-medium">{{ STATS[trip.id]?.paid ?? 0 }}</span>
              <span class="text-gray-400 mx-1">/</span>
              <span class="text-red-600 font-medium">{{ STATS[trip.id]?.unpaid ?? 0 }}</span>
            </td>
            <td class="px-4 py-3">
              <span :class="statusBadgeClass(trip.status)" class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium">{{ statusLabel(trip.status) }}</span>
            </td>
            <td class="px-4 py-3">
              <div class="flex items-center gap-2">
                <button @click="openView(trip)" class="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded" title="View"><Eye class="w-4 h-4" /></button>
                <button @click="openEdit(trip)" class="p-1.5 text-gray-400 hover:text-green-600 hover:bg-green-50 rounded" title="Edit"><Pencil class="w-4 h-4" /></button>
                <button @click="openDelete(trip)" class="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded" title="Delete"><Trash2 class="w-4 h-4" /></button>
              </div>
            </td>
          </tr>
          <tr v-if="paginated.length === 0">
            <td colspan="8" class="px-4 py-10 text-center text-gray-400">No trips found</td>
          </tr>
        </tbody>
      </table>
      <!-- Pagination -->
      <div class="flex items-center justify-between px-4 py-3 border-t text-sm text-gray-600">
        <span>Showing {{ startIdx + 1 }}–{{ Math.min(endIdx, filtered.length) }} of {{ filtered.length }}</span>
        <div class="flex gap-2">
          <button @click="page--" :disabled="page === 1" class="px-3 py-1 border rounded disabled:opacity-40 hover:bg-gray-50">Prev</button>
          <button @click="page++" :disabled="endIdx >= filtered.length" class="px-3 py-1 border rounded disabled:opacity-40 hover:bg-gray-50">Next</button>
        </div>
      </div>
    </div>

    <!-- Add/Edit Dialog -->
    <div v-if="showForm" class="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div class="bg-white rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div class="flex items-center justify-between p-6 border-b">
          <h3 class="text-lg font-semibold">{{ isEdit ? 'Edit Trip' : 'Add Trip' }}</h3>
          <button @click="showForm = false" class="text-gray-400 hover:text-gray-600"><X class="w-5 h-5" /></button>
        </div>
        <div class="p-6 space-y-4">
          <div class="grid grid-cols-2 gap-4">
            <div class="col-span-2">
              <label class="block text-sm font-medium text-gray-700 mb-1">Trip Name</label>
              <input v-model="form.name" class="w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Trip name" />
            </div>
            <div class="col-span-2">
              <label class="block text-sm font-medium text-gray-700 mb-1">Destination</label>
              <input v-model="form.destination" class="w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Destination" />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
              <input v-model="form.startDate" type="date" class="w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">End Date</label>
              <input v-model="form.endDate" type="date" class="w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Price (฿)</label>
              <input v-model.number="form.price" type="number" class="w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="0" />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Capacity</label>
              <input v-model.number="form.capacity" type="number" class="w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="0" />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Status</label>
              <select v-model="form.status" class="w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                <option value="upcoming">Upcoming</option>
                <option value="ongoing">Ongoing</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
            <div class="col-span-2">
              <label class="block text-sm font-medium text-gray-700 mb-1">Description</label>
              <textarea v-model="form.description" rows="3" class="w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Trip description..." />
            </div>
          </div>
          <!-- Participants -->
          <div>
            <div class="flex items-center justify-between mb-2">
              <label class="block text-sm font-medium text-gray-700">Participants (by Grade/Room)</label>
              <button @click="addParticipant" class="text-xs text-blue-600 hover:underline flex items-center gap-1"><Plus class="w-3 h-3" /> Add Row</button>
            </div>
            <div class="space-y-2">
              <div v-for="(p, i) in form.participants" :key="i" class="flex gap-2 items-center">
                <input v-model="p.grade" placeholder="Grade" class="flex-1 px-2 py-1.5 border rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                <input v-model="p.room" placeholder="Room" class="flex-1 px-2 py-1.5 border rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                <input v-model.number="p.count" type="number" placeholder="Count" class="w-20 px-2 py-1.5 border rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                <button @click="form.participants.splice(i, 1)" class="text-red-400 hover:text-red-600"><X class="w-4 h-4" /></button>
              </div>
              <div v-if="form.participants.length === 0" class="text-xs text-gray-400 py-2 text-center">No participants added</div>
            </div>
          </div>
        </div>
        <div class="flex justify-end gap-3 p-6 border-t">
          <button @click="showForm = false" class="px-4 py-2 border rounded-lg text-sm hover:bg-gray-50">Cancel</button>
          <button @click="saveTrip" class="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700">{{ isEdit ? 'Save Changes' : 'Create Trip' }}</button>
        </div>
      </div>
    </div>

    <!-- View Dialog -->
    <div v-if="showView && viewTrip" class="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div class="bg-white rounded-xl shadow-xl w-full max-w-xl max-h-[90vh] overflow-y-auto">
        <div class="flex items-center justify-between p-6 border-b">
          <div>
            <h3 class="text-lg font-semibold">{{ viewTrip.name }}</h3>
            <p class="text-xs text-gray-400 font-mono">{{ viewTrip.id }}</p>
          </div>
          <button @click="showView = false" class="text-gray-400 hover:text-gray-600"><X class="w-5 h-5" /></button>
        </div>
        <div class="p-6 space-y-4 text-sm">
          <div class="grid grid-cols-2 gap-4">
            <div><span class="text-gray-500">Destination</span><p class="font-medium mt-1">{{ viewTrip.destination }}</p></div>
            <div><span class="text-gray-500">Status</span><p class="mt-1"><span :class="statusBadgeClass(viewTrip.status)" class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium">{{ statusLabel(viewTrip.status) }}</span></p></div>
            <div><span class="text-gray-500">Start Date</span><p class="font-medium mt-1">{{ formatDate(viewTrip.startDate) }}</p></div>
            <div><span class="text-gray-500">End Date</span><p class="font-medium mt-1">{{ formatDate(viewTrip.endDate) }}</p></div>
            <div><span class="text-gray-500">Price</span><p class="font-medium mt-1">฿{{ viewTrip.price.toLocaleString() }}</p></div>
            <div><span class="text-gray-500">Capacity</span><p class="font-medium mt-1">{{ viewTrip.capacity }}</p></div>
          </div>
          <div v-if="viewTrip.description">
            <span class="text-gray-500">Description</span>
            <p class="mt-1 text-gray-700">{{ viewTrip.description }}</p>
          </div>
          <div>
            <span class="text-gray-500 block mb-2">Payment Stats</span>
            <div class="flex gap-6">
              <span class="text-green-600 font-medium">✓ Paid: {{ STATS[viewTrip.id]?.paid ?? 0 }}</span>
              <span class="text-red-600 font-medium">✗ Unpaid: {{ STATS[viewTrip.id]?.unpaid ?? 0 }}</span>
            </div>
          </div>
          <div v-if="viewTrip.participants.length > 0">
            <span class="text-gray-500 block mb-2">Participants</span>
            <table class="w-full text-xs border rounded">
              <thead class="bg-gray-50"><tr><th class="text-left px-3 py-2">Grade</th><th class="text-left px-3 py-2">Room</th><th class="text-left px-3 py-2">Count</th></tr></thead>
              <tbody>
                <tr v-for="(p, i) in viewTrip.participants" :key="i" class="border-t">
                  <td class="px-3 py-2">{{ p.grade }}</td>
                  <td class="px-3 py-2">{{ p.room }}</td>
                  <td class="px-3 py-2">{{ p.count }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
        <div class="flex justify-end p-6 border-t">
          <button @click="showView = false" class="px-4 py-2 border rounded-lg text-sm hover:bg-gray-50">Close</button>
        </div>
      </div>
    </div>

    <!-- Delete Dialog -->
    <div v-if="showDelete && deleteTrip" class="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div class="bg-white rounded-xl shadow-xl w-full max-w-md">
        <div class="p-6">
          <h3 class="text-lg font-semibold mb-2">Delete Trip</h3>
          <p class="text-sm text-gray-600">Are you sure you want to delete <span class="font-medium">{{ deleteTrip.name }}</span>? This action cannot be undone.</p>
        </div>
        <div class="flex justify-end gap-3 p-6 border-t">
          <button @click="showDelete = false" class="px-4 py-2 border rounded-lg text-sm hover:bg-gray-50">Cancel</button>
          <button @click="confirmDelete" class="px-4 py-2 bg-red-600 text-white rounded-lg text-sm font-medium hover:bg-red-700">Delete</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { Bus, Users, Coins, Calendar, Search, Plus, Eye, Pencil, Trash2, X, ArrowUpDown, MapPin } from 'lucide-vue-next'
import { toast } from 'vue-sonner'

interface Participant { grade: string; room: string; count: number }
interface Trip {
  id: string; name: string; destination: string; startDate: string; endDate: string
  price: number; capacity: number; status: 'upcoming' | 'ongoing' | 'completed' | 'cancelled'
  description: string; participants: Participant[]
}

const STATS: Record<string, { paid: number; unpaid: number }> = {
  FT001: { paid: 78, unpaid: 5 },
  FT002: { paid: 65, unpaid: 2 },
  FT003: { paid: 60, unpaid: 0 },
  FT004: { paid: 30, unpaid: 5 },
  FT005: { paid: 0, unpaid: 0 },
}

const trips = ref<Trip[]>([
  {
    id: 'FT001', name: 'Science Museum Bangkok', destination: 'National Science Museum, Pathum Thani',
    startDate: '2025-02-15', endDate: '2025-02-15', price: 2500, capacity: 120,
    status: 'upcoming', description: 'Explore interactive science exhibits at Thailand\'s premier science museum.',
    participants: [
      { grade: 'Grade 4', room: 'Room A', count: 30 }, { grade: 'Grade 4', room: 'Room B', count: 30 },
      { grade: 'Grade 5', room: 'Room A', count: 35 },
    ],
  },
  {
    id: 'FT002', name: 'Ancient City Tour', destination: 'Ancient City (Muang Boran), Samut Prakan',
    startDate: '2025-02-20', endDate: '2025-02-20', price: 3200, capacity: 80,
    status: 'upcoming', description: 'Journey through Thai history at the world\'s largest open-air museum.',
    participants: [
      { grade: 'Grade 6', room: 'Room A', count: 38 }, { grade: 'Grade 7', room: 'Room A', count: 34 },
    ],
  },
  {
    id: 'FT003', name: 'Chao Phraya River Cruise', destination: 'Chao Phraya River, Bangkok',
    startDate: '2025-02-10', endDate: '2025-02-10', price: 2500, capacity: 60,
    status: 'completed', description: 'Educational river cruise exploring Bangkok\'s waterways and historical sites.',
    participants: [
      { grade: 'Grade 8', room: 'Room A', count: 32 }, { grade: 'Grade 9', room: 'Room A', count: 28 },
    ],
  },
  {
    id: 'FT004', name: 'Safari World Adventure', destination: 'Safari World, Bangkok',
    startDate: '2025-03-05', endDate: '2025-03-05', price: 2800, capacity: 100,
    status: 'ongoing', description: 'Wildlife safari and marine park experience for younger students.',
    participants: [
      { grade: 'Grade 1', room: 'Room A', count: 18 }, { grade: 'Grade 2', room: 'Room A', count: 15 },
      { grade: 'Grade 3', room: 'Room A', count: 12 },
    ],
  },
  {
    id: 'FT005', name: 'Ayutthaya Historical Park', destination: 'Ayutthaya',
    startDate: '2025-03-15', endDate: '2025-03-15', price: 3500, capacity: 75,
    status: 'upcoming', description: 'UNESCO World Heritage Site visit exploring ancient Thai capital ruins.',
    participants: [],
  },
])

// Filters
const searchStaged = ref(''); const destinationStaged = ref(''); const statusStaged = ref('')
const searchApplied = ref(''); const destinationApplied = ref(''); const statusApplied = ref('')
function applyFilters() { searchApplied.value = searchStaged.value; destinationApplied.value = destinationStaged.value; statusApplied.value = statusStaged.value; page.value = 1 }
function clearFilters() { searchStaged.value = ''; destinationStaged.value = ''; statusStaged.value = ''; searchApplied.value = ''; destinationApplied.value = ''; statusApplied.value = ''; page.value = 1 }

// Sort
const sortField = ref<'name' | 'date' | ''>('')
const sortDir = ref<'asc' | 'desc'>('asc')
function toggleSort(field: 'name' | 'date') {
  if (sortField.value === field) sortDir.value = sortDir.value === 'asc' ? 'desc' : 'asc'
  else { sortField.value = field; sortDir.value = 'asc' }
}

const filtered = computed(() => {
  let list = trips.value.filter(t => {
    const q = searchApplied.value.toLowerCase()
    const matchSearch = !q || t.name.toLowerCase().includes(q) || t.id.toLowerCase().includes(q)
    const matchDest = !destinationApplied.value || t.destination.toLowerCase().includes(destinationApplied.value.toLowerCase())
    const matchStatus = !statusApplied.value || t.status === statusApplied.value
    return matchSearch && matchDest && matchStatus
  })
  if (sortField.value) {
    list = [...list].sort((a, b) => {
      let va = sortField.value === 'name' ? a.name : a.startDate
      let vb = sortField.value === 'name' ? b.name : b.startDate
      return sortDir.value === 'asc' ? va.localeCompare(vb) : vb.localeCompare(va)
    })
  }
  return list
})

const PER_PAGE = 10
const page = ref(1)
const startIdx = computed(() => (page.value - 1) * PER_PAGE)
const endIdx = computed(() => page.value * PER_PAGE)
const paginated = computed(() => filtered.value.slice(startIdx.value, endIdx.value))

// Stats
const openCount = computed(() => trips.value.filter(t => t.status === 'upcoming' || t.status === 'ongoing').length)
const totalRegistered = computed(() => trips.value.reduce((s, t) => s + (STATS[t.id] ? STATS[t.id].paid + STATS[t.id].unpaid : 0), 0))
const totalRevenue = computed(() => trips.value.reduce((s, t) => s + (STATS[t.id] ? STATS[t.id].paid * t.price : 0), 0))

// Dialogs
const showForm = ref(false)
const isEdit = ref(false)
const showView = ref(false)
const viewTrip = ref<Trip | null>(null)
const showDelete = ref(false)
const deleteTrip = ref<Trip | null>(null)

const emptyForm = (): Trip => ({ id: '', name: '', destination: '', startDate: '', endDate: '', price: 0, capacity: 0, status: 'upcoming', description: '', participants: [] })
const form = ref<Trip>(emptyForm())

function openAdd() { form.value = emptyForm(); isEdit.value = false; showForm.value = true }
function openEdit(t: Trip) { form.value = { ...t, participants: t.participants.map(p => ({ ...p })) }; isEdit.value = true; showForm.value = true }
function openView(t: Trip) { viewTrip.value = t; showView.value = true }
function openDelete(t: Trip) { deleteTrip.value = t; showDelete.value = true }
function addParticipant() { form.value.participants.push({ grade: '', room: '', count: 0 }) }

function saveTrip() {
  if (!form.value.name.trim() || !form.value.destination.trim()) { toast.error('Please fill required fields'); return }
  if (isEdit.value) {
    const idx = trips.value.findIndex(t => t.id === form.value.id)
    if (idx >= 0) trips.value[idx] = { ...form.value }
    toast.success('Trip updated successfully')
  } else {
    const newId = `FT${String(trips.value.length + 1).padStart(3, '0')}`
    trips.value.unshift({ ...form.value, id: newId })
    toast.success('Trip created successfully')
  }
  showForm.value = false
}

function confirmDelete() {
  trips.value = trips.value.filter(t => t.id !== deleteTrip.value?.id)
  toast.success('Trip deleted')
  showDelete.value = false
}

function formatDate(d: string) {
  if (!d) return '-'
  return new Date(d).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
}
function statusLabel(s: string) {
  return { upcoming: 'Upcoming', ongoing: 'Ongoing', completed: 'Completed', cancelled: 'Cancelled' }[s] ?? s
}
function statusBadgeClass(s: string) {
  return {
    upcoming: 'bg-blue-100 text-blue-700',
    ongoing: 'bg-yellow-100 text-yellow-700',
    completed: 'bg-green-100 text-green-700',
    cancelled: 'bg-red-100 text-red-700',
  }[s] ?? 'bg-gray-100 text-gray-600'
}
</script>
