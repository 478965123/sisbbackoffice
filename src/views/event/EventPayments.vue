<template>
  <div class="space-y-6">
    <div class="flex items-center justify-between">
      <div>
        <h2 class="text-xl font-semibold">Event Payment Reports</h2>
        <p class="text-sm text-gray-500">Track and analyze payment collections for events and exams</p>
      </div>
      <button @click="exportCSV" class="inline-flex items-center gap-2 h-9 px-4 text-sm rounded-md border border-gray-300 hover:bg-gray-50 font-medium">
        <Download class="w-4 h-4" /> Export CSV
      </button>
    </div>

    <!-- Summary Cards -->
    <div class="grid grid-cols-2 gap-4">
      <div class="rounded-lg border bg-white shadow-sm p-4">
        <div class="flex items-center justify-between pb-2">
          <p class="text-sm font-medium text-gray-600">Collected</p>
          <CheckCircle class="w-4 h-4 text-green-600" />
        </div>
        <div class="text-2xl font-bold text-green-600">฿{{ totalPaidAmount.toLocaleString() }}</div>
        <p class="text-xs text-gray-500">{{ paidPayments.length }} paid ({{ collectionRate }}%)</p>
      </div>
      <div class="rounded-lg border bg-white shadow-sm p-4">
        <div class="flex items-center justify-between pb-2">
          <p class="text-sm font-medium text-gray-600">Unpaid</p>
          <Clock class="w-4 h-4 text-yellow-600" />
        </div>
        <div class="text-2xl font-bold text-yellow-600">฿{{ totalPendingAmount.toLocaleString() }}</div>
        <p class="text-xs text-gray-500">{{ pendingPayments.length }} unpaid</p>
      </div>
    </div>

    <!-- Filters -->
    <div class="rounded-lg border bg-white shadow-sm p-5">
      <div class="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
        <div class="relative lg:col-span-2">
          <Search class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
          <input v-model="search" placeholder="Transaction No., student name, or student ID" class="w-full h-10 rounded-md border border-gray-300 pl-10 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary" />
        </div>
        <select v-model="statusFilter" class="h-10 rounded-md border border-gray-300 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary">
          <option value="all">All Status</option>
          <option value="paid">Paid</option>
          <option value="unpaid">Unpaid</option>
          <option value="cancelled">Cancelled</option>
        </select>
        <select v-model="activityFilter" class="h-10 rounded-md border border-gray-300 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary">
          <option value="all">All Activities</option>
          <option v-for="a in uniqueActivities" :key="a" :value="a">{{ a }}</option>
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
              <th class="px-4 py-3 text-left font-medium text-gray-600">Transaction No.</th>
              <th class="px-4 py-3 text-left font-medium text-gray-600 cursor-pointer select-none" @click="toggleSort('studentName')">
                <span class="flex items-center gap-1">Student <ArrowUpDown class="w-3 h-3" /></span>
              </th>
              <th class="px-4 py-3 text-left font-medium text-gray-600">Activity</th>
              <th class="px-4 py-3 text-left font-medium text-gray-600">Type</th>
              <th class="px-4 py-3 text-left font-medium text-gray-600">Amount</th>
              <th class="px-4 py-3 text-left font-medium text-gray-600 cursor-pointer select-none" @click="toggleSort('date')">
                <span class="flex items-center gap-1">Payment Date <ArrowUpDown class="w-3 h-3" /></span>
              </th>
              <th class="px-4 py-3 text-left font-medium text-gray-600">Status</th>
              <th class="px-4 py-3 text-center font-medium text-gray-600 w-16">Actions</th>
            </tr>
          </thead>
          <tbody class="divide-y">
            <tr v-for="p in paginatedPayments" :key="p.id" class="hover:bg-gray-50">
              <td class="px-4 py-3 font-mono text-sm">{{ p.transactionId }}</td>
              <td class="px-4 py-3">
                <div class="font-medium">{{ p.studentName }}</div>
                <div class="text-xs text-gray-500">{{ p.studentId }}</div>
              </td>
              <td class="px-4 py-3 text-sm font-medium">{{ p.activityName }}</td>
              <td class="px-4 py-3 text-sm">{{ p.category }}</td>
              <td class="px-4 py-3 font-medium">฿{{ p.amount.toLocaleString() }}</td>
              <td class="px-4 py-3 text-sm">{{ p.paymentDate }}</td>
              <td class="px-4 py-3">
                <span class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium" :class="statusClass(p.status)">
                  {{ p.status.charAt(0).toUpperCase() + p.status.slice(1) }}
                </span>
              </td>
              <td class="px-4 py-3 text-center">
                <button @click="selectedPayment = p" class="h-7 w-7 rounded hover:bg-gray-100 flex items-center justify-center mx-auto"><Eye class="w-4 h-4" /></button>
              </td>
            </tr>
            <tr v-if="!paginatedPayments.length">
              <td colspan="8" class="px-4 py-8 text-center text-gray-500">No payment records found.</td>
            </tr>
          </tbody>
        </table>
      </div>
      <div class="flex justify-between items-center px-6 py-3 border-t text-sm text-gray-500">
        <span>{{ startIdx + 1 }}–{{ Math.min(endIdx, filtered.length) }} of {{ filtered.length }}</span>
        <div class="flex items-center gap-1">
          <button @click="page = Math.max(1, page-1)" :disabled="page===1" class="h-7 w-7 rounded border disabled:opacity-50 hover:bg-gray-50 flex items-center justify-center"><ChevronLeft class="w-4 h-4" /></button>
          <span>{{ page }}/{{ totalPages }}</span>
          <button @click="page = Math.min(totalPages, page+1)" :disabled="page===totalPages" class="h-7 w-7 rounded border disabled:opacity-50 hover:bg-gray-50 flex items-center justify-center"><ChevronRight class="w-4 h-4" /></button>
        </div>
      </div>
    </div>

    <!-- Detail Dialog -->
    <div v-if="selectedPayment" class="fixed inset-0 z-50 flex items-center justify-center">
      <div class="absolute inset-0 bg-black/50" @click="selectedPayment = null"></div>
      <div class="relative bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 z-10 m-4">
        <button @click="selectedPayment = null" class="absolute top-4 right-4 p-1 rounded hover:bg-gray-100"><X class="w-5 h-5 text-gray-400" /></button>
        <h3 class="text-lg font-semibold mb-4">Payment Details</h3>
        <div class="space-y-3">
          <!-- Summary -->
          <div class="rounded-lg border p-4">
            <div class="flex justify-between items-start">
              <div>
                <p class="text-xs text-gray-500">Total Amount</p>
                <p class="text-2xl font-bold">฿{{ selectedPayment.amount.toLocaleString() }}</p>
              </div>
              <div class="flex flex-col items-end gap-1">
                <span class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium" :class="statusClass(selectedPayment.status)">
                  {{ selectedPayment.status.charAt(0).toUpperCase() + selectedPayment.status.slice(1) }}
                </span>
                <p class="text-sm text-gray-500">{{ selectedPayment.paymentDate }}</p>
              </div>
            </div>
          </div>
          <!-- Invoice Items -->
          <div class="rounded-lg border p-4">
            <h4 class="font-medium mb-2">Invoice Items</h4>
            <table class="w-full text-sm">
              <thead><tr><th class="text-left text-gray-600 py-1">Description</th><th class="text-right text-gray-600 py-1">Amount</th></tr></thead>
              <tbody><tr><td>{{ selectedPayment.activityName }}</td><td class="text-right">฿{{ selectedPayment.amount.toLocaleString() }}</td></tr></tbody>
            </table>
            <div class="border-t mt-2 pt-2 flex justify-end pr-0 text-sm">Total: ฿{{ selectedPayment.amount.toLocaleString() }}</div>
          </div>
          <!-- Student + Payment Info -->
          <div class="rounded-lg border p-4 grid grid-cols-2 gap-6">
            <div>
              <h4 class="font-medium mb-3">Student Information</h4>
              <div class="space-y-3">
                <div><p class="text-sm text-gray-500">Name</p><p class="font-medium">{{ selectedPayment.studentName }}</p></div>
                <div><p class="text-sm text-gray-500">ID</p><p class="font-medium">{{ selectedPayment.studentId }}</p></div>
                <div><p class="text-sm text-gray-500">Parent Email</p><p class="font-medium text-sm break-all">{{ selectedPayment.parentEmail }}</p></div>
              </div>
            </div>
            <div>
              <h4 class="font-medium mb-3">Payment Information</h4>
              <div class="space-y-3">
                <div><p class="text-sm text-gray-500">Payment Channel</p><p class="font-medium capitalize">{{ selectedPayment.paymentChannel.replace(/_/g, ' ') }}</p></div>
                <div><p class="text-sm text-gray-500">Transaction No.</p><p class="font-medium font-mono">{{ selectedPayment.transactionId }}</p></div>
                <div v-if="selectedPayment.ref1"><p class="text-sm text-gray-500">Ref 1</p><p class="font-medium font-mono text-sm">{{ selectedPayment.ref1 }}</p></div>
                <div v-if="selectedPayment.ref2"><p class="text-sm text-gray-500">Ref 2</p><p class="font-medium font-mono text-sm">{{ selectedPayment.ref2 }}</p></div>
              </div>
            </div>
          </div>
          <!-- Activity Info -->
          <div class="rounded-lg border p-4">
            <h4 class="font-medium mb-3">Activity Information</h4>
            <div class="grid grid-cols-2 gap-4">
              <div><p class="text-sm text-gray-500">Activity</p><p class="font-medium">{{ selectedPayment.activityName }}</p></div>
              <div><p class="text-sm text-gray-500">Category</p><p class="font-medium">{{ selectedPayment.category }}</p></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { toast } from 'vue-sonner'
import { Search, Download, Eye, CheckCircle, Clock, ArrowUpDown, ChevronLeft, ChevronRight, X } from 'lucide-vue-next'

interface PaymentRecord {
  id: number; studentName: string; studentId: string; activityName: string; category: string
  amount: number; paymentDate: string; paymentChannel: string; status: 'paid' | 'unpaid' | 'cancelled'
  transactionId: string; parentEmail: string; ref1?: string; ref2?: string
}

const STUDENT_ROSTER = [
  { id: 'ST001234', name: 'Yichen Wang', email: 'wei.wang@sisb.ac.th' },
  { id: 'ST001235', name: 'Mingyu Zhang', email: 'haoran.zhang@sisb.ac.th' },
  { id: 'ST001236', name: 'Ploy Sriprasert', email: 'siriporn@sisb.ac.th' },
  { id: 'ST001237', name: 'Jiahao Li', email: 'xinyi.li@sisb.ac.th' },
  { id: 'ST001238', name: 'Nattapong Chaiyaphum', email: 'somchai@sisb.ac.th' },
  { id: 'ST001239', name: 'Zihan Huang', email: 'liwei.huang@sisb.ac.th' },
  { id: 'ST001240', name: 'Kaimook Tangsiri', email: 'pranee@sisb.ac.th' },
  { id: 'ST001241', name: 'Tianyu Wu', email: 'jing.wu@sisb.ac.th' },
  { id: 'ST001242', name: 'Praew Suwannarat', email: 'ladda@sisb.ac.th' },
  { id: 'ST001243', name: 'Haoyu Chen', email: 'min.chen@sisb.ac.th' },
]
const EVENT_ACTIVITIES = [
  { name: 'Songkran STEM Festival', category: 'Events', internalFee: 1200, externalFee: 1200 },
  { name: 'Inter-School Science Fair', category: 'Events', internalFee: 0, externalFee: 500 },
  { name: 'End-of-Year Music Gala', category: 'Events', internalFee: 0, externalFee: 0 },
  { name: 'Mid-Year Assessment 2026', category: 'Exams', internalFee: 0, externalFee: 0 },
  { name: 'Cambridge English Test', category: 'Exams', internalFee: 2800, externalFee: 3500 },
]
const PAYMENT_CHANNELS = ['credit_card', 'wechat_pay', 'alipay', 'qr_payment', 'counter_bank']
const STATUSES: Array<'paid' | 'unpaid' | 'cancelled'> = ['paid', 'paid', 'paid', 'unpaid', 'cancelled']

const allPayments: PaymentRecord[] = Array.from({ length: 85 }, (_, i) => {
  const idx = i + 1
  const student = STUDENT_ROSTER[(idx * 7) % STUDENT_ROSTER.length]
  const activity = EVENT_ACTIVITIES[(idx * 3) % EVENT_ACTIVITIES.length]
  const isExternal = (idx * 13) % 10 < 3
  const amount = isExternal ? activity.externalFee : activity.internalFee
  const status = STATUSES[(idx * 17) % STATUSES.length]
  const month = 3 + (idx % 8)
  const day = (idx % 27) + 1
  return {
    id: idx,
    studentName: student.name,
    studentId: student.id,
    activityName: activity.name,
    category: activity.category,
    amount,
    paymentDate: `2025-${String(month).padStart(2,'0')}-${String(day).padStart(2,'0')}`,
    paymentChannel: PAYMENT_CHANNELS[(idx * 9) % PAYMENT_CHANNELS.length],
    status,
    transactionId: `TXN${String(idx).padStart(3, '0')}`,
    parentEmail: student.email,
    ref1: status === 'paid' ? `REF1-${String(idx).padStart(6,'0')}` : undefined,
    ref2: status === 'paid' ? `REF2-${String(idx).padStart(6,'0')}` : undefined,
  }
})

const uniqueActivities = [...new Set(allPayments.map(p => p.activityName))]

const search = ref('')
const statusFilter = ref('all')
const activityFilter = ref('all')
const appliedSearch = ref('')
const appliedStatus = ref('all')
const appliedActivity = ref('all')
const page = ref(1)
const PER_PAGE = 10
const selectedPayment = ref<PaymentRecord | null>(null)
const sortField = ref<string | null>(null)
const sortDir = ref<'asc' | 'desc'>('asc')

const filtered = computed(() => {
  let r = allPayments
  if (appliedSearch.value) { const s = appliedSearch.value.toLowerCase(); r = r.filter(p => p.studentName.toLowerCase().includes(s) || p.studentId.toLowerCase().includes(s) || p.activityName.toLowerCase().includes(s) || p.transactionId.toLowerCase().includes(s)) }
  if (appliedStatus.value !== 'all') r = r.filter(p => p.status === appliedStatus.value)
  if (appliedActivity.value !== 'all') r = r.filter(p => p.activityName === appliedActivity.value)
  if (sortField.value === 'studentName') r = [...r].sort((a, b) => sortDir.value === 'asc' ? a.studentName.localeCompare(b.studentName) : b.studentName.localeCompare(a.studentName))
  if (sortField.value === 'date') r = [...r].sort((a, b) => { const da = new Date(a.paymentDate).getTime(), db = new Date(b.paymentDate).getTime(); return sortDir.value === 'asc' ? da - db : db - da })
  return r
})
const totalPages = computed(() => Math.max(1, Math.ceil(filtered.value.length / PER_PAGE)))
const startIdx = computed(() => (page.value - 1) * PER_PAGE)
const endIdx = computed(() => startIdx.value + PER_PAGE)
const paginatedPayments = computed(() => filtered.value.slice(startIdx.value, endIdx.value))

const paidPayments = computed(() => filtered.value.filter(p => p.status === 'paid'))
const pendingPayments = computed(() => filtered.value.filter(p => p.status === 'unpaid'))
const totalRevenue = computed(() => filtered.value.reduce((s, p) => s + p.amount, 0))
const totalPaidAmount = computed(() => paidPayments.value.reduce((s, p) => s + p.amount, 0))
const totalPendingAmount = computed(() => pendingPayments.value.reduce((s, p) => s + p.amount, 0))
const collectionRate = computed(() => totalRevenue.value > 0 ? Math.round((totalPaidAmount.value / totalRevenue.value) * 100) : 0)

function applyFilters() { appliedSearch.value = search.value; appliedStatus.value = statusFilter.value; appliedActivity.value = activityFilter.value; page.value = 1 }
function clearFilters() { search.value = ''; statusFilter.value = 'all'; activityFilter.value = 'all'; appliedSearch.value = ''; appliedStatus.value = 'all'; appliedActivity.value = 'all'; page.value = 1 }
function toggleSort(field: string) { if (sortField.value === field) { sortDir.value = sortDir.value === 'asc' ? 'desc' : 'asc' } else { sortField.value = field; sortDir.value = 'asc' } }
function exportCSV() { toast.success(`Exported ${filtered.value.length} payment records`) }

function statusClass(s: string) {
  const m: Record<string, string> = { paid: 'bg-green-100 text-green-700', unpaid: 'bg-yellow-100 text-yellow-700', cancelled: 'bg-gray-100 text-gray-600' }
  return m[s] ?? ''
}
</script>
