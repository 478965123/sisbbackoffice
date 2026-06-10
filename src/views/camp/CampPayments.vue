<template>
  <div class="space-y-6">
    <div class="flex items-center justify-between">
      <div>
        <h2 class="text-xl font-semibold">Camp Payment Reports</h2>
        <p class="text-sm text-gray-500">View and manage camp payment records</p>
      </div>
      <button @click="exportAll" class="inline-flex items-center gap-2 h-9 px-4 text-sm rounded-md border border-gray-300 hover:bg-gray-50 font-medium">
        <Download class="w-4 h-4" /> Export Excel
      </button>
    </div>

    <!-- Filters -->
    <div class="rounded-lg border bg-white shadow-sm p-5">
      <div class="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
        <div class="relative lg:col-span-2">
          <Search class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
          <input v-model="search" placeholder="Search student, camp name…" class="w-full h-10 rounded-md border border-gray-300 pl-10 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary" />
        </div>
        <select v-model="statusFilter" class="h-10 rounded-md border border-gray-300 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary">
          <option value="all">All Status</option>
          <option value="paid">Paid</option>
          <option value="unpaid">Unpaid</option>
          <option value="overdue">Overdue</option>
          <option value="cancelled">Cancelled</option>
        </select>
        <select v-model="campFilter" class="h-10 rounded-md border border-gray-300 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary">
          <option value="all">All Camps</option>
          <option v-for="c in campNames" :key="c" :value="c">{{ c }}</option>
        </select>
      </div>
      <div class="flex justify-end gap-2 mt-3">
        <button @click="clearFilters" class="h-9 px-4 text-sm rounded-md border border-gray-300 hover:bg-gray-50 font-medium">Clear</button>
        <button @click="applyFilters" class="h-9 px-4 text-sm rounded-md bg-primary text-white font-medium hover:bg-primary/90">Apply</button>
      </div>
    </div>

    <!-- Summary -->
    <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
      <div v-for="s in summaryStats" :key="s.label" class="rounded-lg border bg-white shadow-sm p-4">
        <p class="text-xs text-gray-500 mb-1">{{ s.label }}</p>
        <p class="text-xl font-bold" :class="s.color">{{ s.value }}</p>
      </div>
    </div>

    <!-- Table -->
    <div class="rounded-lg border bg-white shadow-sm overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full text-sm">
          <thead class="bg-gray-50 border-b">
            <tr>
              <th class="px-4 py-3 text-left font-medium text-gray-600">Student</th>
              <th class="px-4 py-3 text-left font-medium text-gray-600">Camp</th>
              <th class="px-4 py-3 text-left font-medium text-gray-600">Week</th>
              <th class="px-4 py-3 text-left font-medium text-gray-600">Amount</th>
              <th class="px-4 py-3 text-left font-medium text-gray-600">Channel</th>
              <th class="px-4 py-3 text-left font-medium text-gray-600">Status</th>
              <th class="px-4 py-3 text-left font-medium text-gray-600">Date</th>
              <th class="px-4 py-3 text-left font-medium text-gray-600">Actions</th>
            </tr>
          </thead>
          <tbody class="divide-y">
            <tr v-for="r in paginatedRecords" :key="r.id" class="hover:bg-gray-50">
              <td class="px-4 py-3">
                <div class="font-medium">{{ r.studentName }}</div>
                <div class="text-xs text-gray-500">{{ r.studentId }}</div>
              </td>
              <td class="px-4 py-3 text-sm max-w-xs truncate">{{ r.campName }}</td>
              <td class="px-4 py-3 text-sm">{{ r.week }}</td>
              <td class="px-4 py-3 font-medium">฿{{ r.amount.toLocaleString() }}</td>
              <td class="px-4 py-3 text-sm">{{ channelLabel(r.channel) }}</td>
              <td class="px-4 py-3">
                <span class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium" :class="payStatusClass(r.status)">{{ r.status }}</span>
              </td>
              <td class="px-4 py-3 text-sm">{{ r.date }}</td>
              <td class="px-4 py-3">
                <button @click="selectedRecord = r" class="h-7 w-7 rounded hover:bg-gray-100 flex items-center justify-center"><Eye class="w-4 h-4" /></button>
              </td>
            </tr>
            <tr v-if="!paginatedRecords.length"><td colspan="8" class="px-4 py-8 text-center text-gray-500">No records found.</td></tr>
          </tbody>
        </table>
      </div>
      <div class="flex justify-between items-center px-6 py-3 border-t text-sm text-gray-500">
        <span>{{ startIdx + 1 }}–{{ Math.min(endIdx, filtered.length) }} of {{ filtered.length }}</span>
        <div class="flex items-center gap-1">
          <button @click="page = Math.max(1,page-1)" :disabled="page===1" class="h-7 w-7 rounded border disabled:opacity-50 hover:bg-gray-50 flex items-center justify-center"><ChevronLeft class="w-4 h-4" /></button>
          <span>{{ page }}/{{ totalPages }}</span>
          <button @click="page = Math.min(totalPages,page+1)" :disabled="page===totalPages" class="h-7 w-7 rounded border disabled:opacity-50 hover:bg-gray-50 flex items-center justify-center"><ChevronRight class="w-4 h-4" /></button>
        </div>
      </div>
    </div>

    <!-- Detail Dialog -->
    <div v-if="selectedRecord" class="fixed inset-0 z-50 flex items-center justify-center">
      <div class="absolute inset-0 bg-black/50" @click="selectedRecord = null"></div>
      <div class="relative bg-white rounded-lg shadow-xl w-full max-w-md p-6 z-10 m-4">
        <button @click="selectedRecord = null" class="absolute top-4 right-4 p-1 rounded hover:bg-gray-100"><X class="w-5 h-5 text-gray-400" /></button>
        <h3 class="text-lg font-semibold mb-4">Payment Details</h3>
        <div class="p-3 bg-gray-50 rounded-lg mb-4"><p class="text-xs text-gray-500">Amount</p><p class="text-2xl font-bold">฿{{ selectedRecord.amount.toLocaleString() }}</p></div>
        <div class="grid grid-cols-2 gap-3 text-sm">
          <div><p class="text-gray-500">Student</p><p class="font-medium">{{ selectedRecord.studentName }}</p></div>
          <div><p class="text-gray-500">Student ID</p><p>{{ selectedRecord.studentId }}</p></div>
          <div><p class="text-gray-500">Camp</p><p>{{ selectedRecord.campName }}</p></div>
          <div><p class="text-gray-500">Week</p><p>{{ selectedRecord.week }}</p></div>
          <div><p class="text-gray-500">Channel</p><p>{{ channelLabel(selectedRecord.channel) }}</p></div>
          <div><p class="text-gray-500">Status</p><span class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium" :class="payStatusClass(selectedRecord.status)">{{ selectedRecord.status }}</span></div>
          <div><p class="text-gray-500">Date</p><p>{{ selectedRecord.date }}</p></div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { toast } from 'vue-sonner'
import { Search, Download, Eye, ChevronLeft, ChevronRight, X } from 'lucide-vue-next'

interface PayRec { id: string; studentName: string; studentId: string; campName: string; week: string; amount: number; channel: string; status: string; date: string }

const CAMPS = ['SISB Summer Camp 2026', 'Science & Nature Camp', 'Leadership Camp', 'Winter Sports Camp 2025']
const CHANNELS = ['credit_card', 'qr_payment', 'counter_bank', 'wechat_pay']
const STATUSES = ['paid', 'paid', 'paid', 'unpaid', 'overdue', 'cancelled']
const FIRST = ['John', 'Sarah', 'Mike', 'Lisa', 'David', 'Emma', 'James']
const LAST = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia']

const allRecords: PayRec[] = Array.from({ length: 60 }, (_, i) => ({
  id: String(i + 1),
  studentName: `${FIRST[i % FIRST.length]} ${LAST[(i + 1) % LAST.length]}`,
  studentId: `ST${String(i + 3001).padStart(6, '0')}`,
  campName: CAMPS[i % CAMPS.length],
  week: `Week ${(i % 5) + 1}`,
  amount: [8500, 12000, 9500, 11000][i % 4],
  channel: CHANNELS[i % CHANNELS.length],
  status: STATUSES[i % STATUSES.length],
  date: `2026-0${(i % 5) + 1}-${String(10 + (i % 15)).padStart(2, '0')}`,
}))

const search = ref('')
const statusFilter = ref('all')
const campFilter = ref('all')
const filtered = ref<PayRec[]>(allRecords)
const page = ref(1)
const PER_PAGE = 10
const selectedRecord = ref<PayRec | null>(null)

const campNames = computed(() => [...new Set(allRecords.map(r => r.campName))])
const totalPages = computed(() => Math.max(1, Math.ceil(filtered.value.length / PER_PAGE)))
const startIdx = computed(() => (page.value - 1) * PER_PAGE)
const endIdx = computed(() => startIdx.value + PER_PAGE)
const paginatedRecords = computed(() => filtered.value.slice(startIdx.value, endIdx.value))
const summaryStats = computed(() => {
  const paid = filtered.value.filter(r => r.status === 'paid')
  return [
    { label: 'Total Records', value: filtered.value.length, color: 'text-gray-800' },
    { label: 'Paid', value: paid.length, color: 'text-green-600' },
    { label: 'Unpaid / Overdue', value: filtered.value.filter(r => r.status === 'unpaid' || r.status === 'overdue').length, color: 'text-red-600' },
    { label: 'Total Revenue', value: '฿' + paid.reduce((s, r) => s + r.amount, 0).toLocaleString(), color: 'text-green-600' },
  ]
})

function applyFilters() {
  let r = allRecords
  if (search.value) { const s = search.value.toLowerCase(); r = r.filter(x => x.studentName.toLowerCase().includes(s) || x.campName.toLowerCase().includes(s)) }
  if (statusFilter.value !== 'all') r = r.filter(x => x.status === statusFilter.value)
  if (campFilter.value !== 'all') r = r.filter(x => x.campName === campFilter.value)
  filtered.value = r; page.value = 1
}
function clearFilters() { search.value = ''; statusFilter.value = 'all'; campFilter.value = 'all'; filtered.value = allRecords; page.value = 1 }
function exportAll() { toast.success(`Exported ${filtered.value.length} records`) }

function channelLabel(c: string) {
  const m: Record<string, string> = { credit_card: 'Credit Card', qr_payment: 'Prompt Pay', counter_bank: 'Bank Counter', wechat_pay: 'WeChat Pay' }
  return m[c] ?? c
}
function payStatusClass(s: string) {
  const m: Record<string, string> = { paid: 'bg-green-100 text-green-700', unpaid: 'bg-yellow-100 text-yellow-700', overdue: 'bg-red-100 text-red-700', cancelled: 'bg-gray-100 text-gray-600' }
  return m[s] ?? ''
}
</script>
