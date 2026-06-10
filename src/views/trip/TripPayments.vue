<template>
  <div class="space-y-4">
    <!-- Header -->
    <div>
      <h2 class="text-xl font-semibold">Trip Payment Reports</h2>
      <p class="text-sm text-gray-500">Track and manage field trip payment transactions</p>
    </div>

    <!-- Summary Cards -->
    <div class="grid gap-4 md:grid-cols-2">
      <div class="rounded-lg border bg-white shadow-sm p-4">
        <div class="flex items-center justify-between pb-2">
          <p class="text-sm font-medium text-gray-600">Total Collected</p>
          <Coins class="w-4 h-4 text-green-500" />
        </div>
        <div class="text-2xl font-bold text-green-600">฿{{ totalCollected.toLocaleString() }}</div>
        <p class="text-xs text-gray-500 mt-1">Collection rate: {{ collectionRate }}%</p>
        <div class="mt-2 h-1.5 rounded-full bg-gray-200">
          <div class="h-1.5 rounded-full bg-green-500 transition-all" :style="{ width: collectionRate + '%' }" />
        </div>
      </div>
      <div class="rounded-lg border bg-white shadow-sm p-4">
        <div class="flex items-center justify-between pb-2">
          <p class="text-sm font-medium text-gray-600">Total Unpaid</p>
          <AlertCircle class="w-4 h-4 text-red-500" />
        </div>
        <div class="text-2xl font-bold text-red-600">฿{{ totalUnpaid.toLocaleString() }}</div>
        <p class="text-xs text-gray-500 mt-1">{{ unpaidCount }} pending transactions</p>
      </div>
    </div>

    <!-- Filters -->
    <div class="rounded-lg border bg-white shadow-sm p-4">
      <div class="flex flex-wrap gap-3">
        <div class="relative flex-1 min-w-[200px]">
          <Search class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input v-model="searchStaged" placeholder="Search student, ID, trip, transaction..." class="w-full pl-9 pr-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
        </div>
        <select v-model="statusStaged" class="px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
          <option value="">All Status</option>
          <option value="paid">Paid</option>
          <option value="pending">Pending</option>
          <option value="failed">Failed</option>
          <option value="refunded">Refunded</option>
        </select>
        <select v-model="tripStaged" class="px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
          <option value="">All Trips</option>
          <option v-for="t in TRIP_OPTIONS" :key="t.id" :value="t.id">{{ t.name }}</option>
        </select>
        <input v-model="dateFromStaged" type="date" class="px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
        <input v-model="dateToStaged" type="date" class="px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
        <button @click="applyFilters" class="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700">Apply</button>
        <button @click="clearFilters" class="px-4 py-2 border rounded-lg text-sm hover:bg-gray-50">Clear</button>
      </div>
    </div>

    <!-- Table -->
    <div class="rounded-lg border bg-white shadow-sm overflow-hidden">
      <table class="w-full text-sm">
        <thead class="bg-gray-50 border-b">
          <tr>
            <th class="text-left px-4 py-3 font-medium text-gray-600">Transaction No.</th>
            <th class="text-left px-4 py-3 font-medium text-gray-600 cursor-pointer select-none" @click="toggleSort('studentName')">
              <span class="flex items-center gap-1">Student <ArrowUpDown class="w-3 h-3" /></span>
            </th>
            <th class="text-left px-4 py-3 font-medium text-gray-600">Grade</th>
            <th class="text-left px-4 py-3 font-medium text-gray-600">Trip</th>
            <th class="text-left px-4 py-3 font-medium text-gray-600">Amount</th>
            <th class="text-left px-4 py-3 font-medium text-gray-600 cursor-pointer select-none" @click="toggleSort('date')">
              <span class="flex items-center gap-1">Payment Date <ArrowUpDown class="w-3 h-3" /></span>
            </th>
            <th class="text-left px-4 py-3 font-medium text-gray-600">Due Date</th>
            <th class="text-left px-4 py-3 font-medium text-gray-600">Status</th>
            <th class="text-left px-4 py-3 font-medium text-gray-600">Method</th>
            <th class="text-left px-4 py-3 font-medium text-gray-600">Actions</th>
          </tr>
        </thead>
        <tbody class="divide-y">
          <tr v-for="pay in paginated" :key="pay.id" class="hover:bg-gray-50">
            <td class="px-4 py-3 font-mono text-xs text-gray-500">{{ pay.transactionId }}</td>
            <td class="px-4 py-3">
              <div class="font-medium">{{ pay.studentName }}</div>
              <div class="text-xs text-gray-400 font-mono">{{ pay.studentId }}</div>
            </td>
            <td class="px-4 py-3 text-gray-600">{{ pay.grade }}</td>
            <td class="px-4 py-3 text-gray-600 max-w-[140px]"><span class="truncate block text-xs">{{ pay.tripName }}</span></td>
            <td class="px-4 py-3 font-medium">฿{{ pay.amount.toLocaleString() }}</td>
            <td class="px-4 py-3 text-gray-600 whitespace-nowrap">{{ pay.paymentDate ? formatDate(pay.paymentDate) : '—' }}</td>
            <td class="px-4 py-3 text-gray-600 whitespace-nowrap">{{ formatDate(pay.dueDate) }}</td>
            <td class="px-4 py-3">
              <span :class="payStatusBadge(pay.status)" class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium">{{ pay.status }}</span>
            </td>
            <td class="px-4 py-3 text-gray-600 text-xs">{{ pay.paymentMethod || '—' }}</td>
            <td class="px-4 py-3">
              <button @click="openDetail(pay)" class="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded" title="View"><Eye class="w-4 h-4" /></button>
            </td>
          </tr>
          <tr v-if="paginated.length === 0">
            <td colspan="10" class="px-4 py-10 text-center text-gray-400">No payment records found</td>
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

    <!-- Detail Dialog -->
    <div v-if="showDetail && detailPay" class="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div class="bg-white rounded-xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div class="flex items-center justify-between p-6 border-b">
          <div>
            <h3 class="text-lg font-semibold">Payment Detail</h3>
            <p class="text-xs text-gray-400 font-mono">{{ detailPay.transactionId }}</p>
          </div>
          <button @click="showDetail = false" class="text-gray-400 hover:text-gray-600"><X class="w-5 h-5" /></button>
        </div>
        <div class="p-6 space-y-4 text-sm">
          <div class="grid grid-cols-2 gap-4">
            <div><span class="text-gray-500">Student</span><p class="font-medium mt-1">{{ detailPay.studentName }}</p><p class="text-xs text-gray-400 font-mono">{{ detailPay.studentId }}</p></div>
            <div><span class="text-gray-500">Grade</span><p class="font-medium mt-1">{{ detailPay.grade }}</p></div>
            <div class="col-span-2"><span class="text-gray-500">Trip</span><p class="font-medium mt-1">{{ detailPay.tripName }}</p></div>
            <div><span class="text-gray-500">Amount</span><p class="font-medium mt-1 text-lg">฿{{ detailPay.amount.toLocaleString() }}</p></div>
            <div><span class="text-gray-500">Status</span><p class="mt-1"><span :class="payStatusBadge(detailPay.status)" class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium">{{ detailPay.status }}</span></p></div>
            <div><span class="text-gray-500">Payment Date</span><p class="font-medium mt-1">{{ detailPay.paymentDate ? formatDate(detailPay.paymentDate) : '—' }}</p></div>
            <div><span class="text-gray-500">Due Date</span><p class="font-medium mt-1">{{ formatDate(detailPay.dueDate) }}</p></div>
            <div><span class="text-gray-500">Payment Method</span><p class="font-medium mt-1">{{ detailPay.paymentMethod || '—' }}</p></div>
            <div><span class="text-gray-500">Transaction ID</span><p class="font-mono text-xs mt-1">{{ detailPay.transactionId }}</p></div>
            <div v-if="detailPay.ref1"><span class="text-gray-500">Ref 1</span><p class="font-mono text-xs mt-1">{{ detailPay.ref1 }}</p></div>
            <div v-if="detailPay.ref2"><span class="text-gray-500">Ref 2</span><p class="font-mono text-xs mt-1">{{ detailPay.ref2 }}</p></div>
          </div>
          <div v-if="detailPay.notes" class="pt-2 border-t">
            <span class="text-gray-500">Notes</span>
            <p class="mt-1 text-gray-700">{{ detailPay.notes }}</p>
          </div>
        </div>
        <div class="flex justify-end p-6 border-t">
          <button @click="showDetail = false" class="px-4 py-2 border rounded-lg text-sm hover:bg-gray-50">Close</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { Coins, AlertCircle, Search, Eye, X, ArrowUpDown } from 'lucide-vue-next'

interface PaymentRecord {
  id: string; transactionId: string; studentId: string; studentName: string; grade: string
  tripId: string; tripName: string; amount: number; paymentDate: string | null; dueDate: string
  status: 'paid' | 'pending' | 'failed' | 'refunded'; paymentMethod: string; ref1?: string; ref2?: string; notes?: string
}

const TRIP_OPTIONS = [
  { id: 'FT001', name: 'Science Museum Bangkok' },
  { id: 'FT002', name: 'Ancient City Tour' },
  { id: 'FT003', name: 'Chao Phraya River Cruise' },
  { id: 'FT004', name: 'Safari World Adventure' },
  { id: 'FT005', name: 'Ayutthaya Historical Park' },
]

const payments = ref<PaymentRecord[]>([
  { id: 'PAY001', transactionId: 'TXN-2025-001001', studentId: 'STD001', studentName: 'Aria Thompson', grade: 'Grade 4', tripId: 'FT001', tripName: 'Science Museum Bangkok', amount: 2500, paymentDate: '2025-01-10', dueDate: '2025-01-31', status: 'paid', paymentMethod: 'Bank Transfer', ref1: 'REF-001-A', ref2: 'REF-001-B' },
  { id: 'PAY002', transactionId: 'TXN-2025-001002', studentId: 'STD002', studentName: 'Ethan Williams', grade: 'Grade 4', tripId: 'FT001', tripName: 'Science Museum Bangkok', amount: 2500, paymentDate: '2025-01-12', dueDate: '2025-01-31', status: 'paid', paymentMethod: 'Credit Card', ref1: 'REF-002-A' },
  { id: 'PAY003', transactionId: 'TXN-2025-001003', studentId: 'STD003', studentName: 'Sophia Chen', grade: 'Grade 5', tripId: 'FT001', tripName: 'Science Museum Bangkok', amount: 2500, paymentDate: null, dueDate: '2025-01-31', status: 'pending', paymentMethod: '' },
  { id: 'PAY004', transactionId: 'TXN-2025-001004', studentId: 'STD004', studentName: 'Liam Johnson', grade: 'Grade 6', tripId: 'FT002', tripName: 'Ancient City Tour', amount: 3200, paymentDate: '2025-01-15', dueDate: '2025-02-05', status: 'paid', paymentMethod: 'Online Banking', ref1: 'REF-004-A' },
  { id: 'PAY005', transactionId: 'TXN-2025-001005', studentId: 'STD005', studentName: 'Olivia Park', grade: 'Grade 7', tripId: 'FT002', tripName: 'Ancient City Tour', amount: 3200, paymentDate: null, dueDate: '2025-02-05', status: 'pending', paymentMethod: '' },
  { id: 'PAY006', transactionId: 'TXN-2025-001006', studentId: 'STD006', studentName: 'Noah Davis', grade: 'Grade 8', tripId: 'FT003', tripName: 'Chao Phraya River Cruise', amount: 2500, paymentDate: '2024-12-20', dueDate: '2025-01-31', status: 'paid', paymentMethod: 'Cash', ref1: 'CASH-006' },
  { id: 'PAY007', transactionId: 'TXN-2025-001007', studentId: 'STD007', studentName: 'Emma Wilson', grade: 'Grade 9', tripId: 'FT003', tripName: 'Chao Phraya River Cruise', amount: 2500, paymentDate: '2025-01-05', dueDate: '2025-01-31', status: 'paid', paymentMethod: 'Bank Transfer', ref1: 'REF-007-A', ref2: 'REF-007-B' },
  { id: 'PAY008', transactionId: 'TXN-2025-001008', studentId: 'STD008', studentName: 'James Lee', grade: 'Grade 1', tripId: 'FT004', tripName: 'Safari World Adventure', amount: 2800, paymentDate: null, dueDate: '2025-02-20', status: 'pending', paymentMethod: '', notes: 'Parent requested extension' },
])

// Filters
const searchStaged = ref(''); const statusStaged = ref(''); const tripStaged = ref('')
const dateFromStaged = ref(''); const dateToStaged = ref('')
const searchApplied = ref(''); const statusApplied = ref(''); const tripApplied = ref('')
const dateFromApplied = ref(''); const dateToApplied = ref('')

function applyFilters() {
  searchApplied.value = searchStaged.value; statusApplied.value = statusStaged.value
  tripApplied.value = tripStaged.value; dateFromApplied.value = dateFromStaged.value
  dateToApplied.value = dateToStaged.value; page.value = 1
}
function clearFilters() {
  searchStaged.value = ''; statusStaged.value = ''; tripStaged.value = ''
  dateFromStaged.value = ''; dateToStaged.value = ''
  searchApplied.value = ''; statusApplied.value = ''; tripApplied.value = ''
  dateFromApplied.value = ''; dateToApplied.value = ''; page.value = 1
}

// Sort
const sortField = ref<'studentName' | 'date' | ''>('')
const sortDir = ref<'asc' | 'desc'>('asc')
function toggleSort(field: 'studentName' | 'date') {
  if (sortField.value === field) sortDir.value = sortDir.value === 'asc' ? 'desc' : 'asc'
  else { sortField.value = field; sortDir.value = 'asc' }
}

const filtered = computed(() => {
  let list = payments.value.filter(p => {
    const q = searchApplied.value.toLowerCase()
    const matchSearch = !q || p.studentName.toLowerCase().includes(q) || p.studentId.toLowerCase().includes(q) || p.tripName.toLowerCase().includes(q) || p.transactionId.toLowerCase().includes(q)
    const matchStatus = !statusApplied.value || p.status === statusApplied.value
    const matchTrip = !tripApplied.value || p.tripId === tripApplied.value
    const matchFrom = !dateFromApplied.value || (p.paymentDate && p.paymentDate >= dateFromApplied.value)
    const matchTo = !dateToApplied.value || (p.paymentDate && p.paymentDate <= dateToApplied.value)
    return matchSearch && matchStatus && matchTrip && matchFrom && matchTo
  })
  if (sortField.value) {
    list = [...list].sort((a, b) => {
      const va = sortField.value === 'studentName' ? a.studentName : (a.paymentDate ?? '')
      const vb = sortField.value === 'studentName' ? b.studentName : (b.paymentDate ?? '')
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

// Summary stats
const totalCollected = computed(() => payments.value.filter(p => p.status === 'paid').reduce((s, p) => s + p.amount, 0))
const totalUnpaid = computed(() => payments.value.filter(p => p.status === 'pending' || p.status === 'failed').reduce((s, p) => s + p.amount, 0))
const unpaidCount = computed(() => payments.value.filter(p => p.status === 'pending' || p.status === 'failed').length)
const collectionRate = computed(() => {
  const total = payments.value.reduce((s, p) => s + p.amount, 0)
  return total > 0 ? Math.round((totalCollected.value / total) * 100) : 0
})

// Detail dialog
const showDetail = ref(false)
const detailPay = ref<PaymentRecord | null>(null)
function openDetail(p: PaymentRecord) { detailPay.value = p; showDetail.value = true }

function formatDate(d: string | null) {
  if (!d) return '—'
  return new Date(d).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
}
function payStatusBadge(s: string) {
  return {
    paid: 'bg-green-100 text-green-700',
    pending: 'bg-yellow-100 text-yellow-700',
    failed: 'bg-red-100 text-red-700',
    refunded: 'bg-gray-100 text-gray-600',
  }[s] ?? 'bg-gray-100 text-gray-600'
}
</script>
