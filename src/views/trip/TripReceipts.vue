<template>
  <div class="space-y-4">
    <!-- Header -->
    <div class="flex items-center justify-between">
      <div>
        <h2 class="text-xl font-semibold">Trip Receipts</h2>
        <p class="text-sm text-gray-500">Manage and send field trip payment receipts</p>
      </div>
      <button v-if="selectedIds.size > 0" @click="showBulkResend = true" class="inline-flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700">
        <Send class="w-4 h-4" /> Resend Selected ({{ selectedIds.size }})
      </button>
    </div>

    <!-- Filters -->
    <div class="rounded-lg border bg-white shadow-sm p-4">
      <div class="flex flex-wrap gap-3">
        <div class="relative flex-1 min-w-[200px]">
          <Search class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input v-model="searchStaged" placeholder="Search student, receipt no, trip..." class="w-full pl-9 pr-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
        </div>
        <select v-model="tripStaged" class="px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
          <option value="">All Trips</option>
          <option v-for="t in TRIP_OPTIONS" :key="t.id" :value="t.id">{{ t.name }}</option>
        </select>
        <select v-model="participantTypeStaged" class="px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
          <option value="">All Types</option>
          <option value="internal">Internal</option>
          <option value="external">External</option>
        </select>
        <select v-model="paymentMethodStaged" class="px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
          <option value="">All Methods</option>
          <option value="Bank Transfer">Bank Transfer</option>
          <option value="Credit Card">Credit Card</option>
          <option value="Cash">Cash</option>
          <option value="Online Banking">Online Banking</option>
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
            <th class="px-4 py-3 w-10">
              <input type="checkbox" :checked="allSelected" @change="toggleAll" class="rounded" />
            </th>
            <th class="text-left px-4 py-3 font-medium text-gray-600">Receipt No.</th>
            <th class="text-left px-4 py-3 font-medium text-gray-600">Student</th>
            <th class="text-left px-4 py-3 font-medium text-gray-600">Grade</th>
            <th class="text-left px-4 py-3 font-medium text-gray-600">Trip</th>
            <th class="text-left px-4 py-3 font-medium text-gray-600">Amount</th>
            <th class="text-left px-4 py-3 font-medium text-gray-600">Trip Date</th>
            <th class="text-left px-4 py-3 font-medium text-gray-600">Transaction Date</th>
            <th class="text-left px-4 py-3 font-medium text-gray-600">Method</th>
            <th class="text-left px-4 py-3 font-medium text-gray-600">Type</th>
            <th class="text-left px-4 py-3 font-medium text-gray-600">Email</th>
            <th class="text-left px-4 py-3 font-medium text-gray-600">Actions</th>
          </tr>
        </thead>
        <tbody class="divide-y">
          <tr v-for="r in paginated" :key="r.id" class="hover:bg-gray-50">
            <td class="px-4 py-3">
              <input type="checkbox" :checked="selectedIds.has(r.id)" @change="toggleSelect(r.id)" class="rounded" />
            </td>
            <td class="px-4 py-3 font-mono text-xs text-gray-500">{{ r.receiptNo }}</td>
            <td class="px-4 py-3">
              <div class="font-medium">{{ r.studentName }}</div>
              <div class="text-xs text-gray-400 font-mono">{{ r.studentId }}</div>
            </td>
            <td class="px-4 py-3 text-gray-600">{{ r.grade }}</td>
            <td class="px-4 py-3 text-gray-600 max-w-[130px]"><span class="truncate block text-xs">{{ r.tripName }}</span></td>
            <td class="px-4 py-3 font-medium">฿{{ r.amount.toLocaleString() }}</td>
            <td class="px-4 py-3 text-gray-600 whitespace-nowrap text-xs">{{ formatDate(r.tripDate) }}</td>
            <td class="px-4 py-3 text-gray-600 whitespace-nowrap text-xs">{{ formatDate(r.transactionDate) }}</td>
            <td class="px-4 py-3 text-gray-600 text-xs">{{ r.paymentMethod }}</td>
            <td class="px-4 py-3">
              <span :class="r.isExternal ? 'bg-purple-100 text-purple-700' : 'bg-gray-100 text-gray-600'" class="inline-flex items-center px-1.5 py-0.5 rounded text-xs font-medium">
                {{ r.isExternal ? 'External' : 'Internal' }}
              </span>
            </td>
            <td class="px-4 py-3">
              <span :class="emailBadge(r.emailStatus)" class="inline-flex items-center px-1.5 py-0.5 rounded text-xs font-medium">{{ r.emailStatus }}</span>
            </td>
            <td class="px-4 py-3">
              <div class="flex items-center gap-1">
                <button @click="openDetail(r)" class="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded" title="View"><Eye class="w-4 h-4" /></button>
                <button @click="downloadReceipt(r)" class="p-1.5 text-gray-400 hover:text-green-600 hover:bg-green-50 rounded" title="Download"><Download class="w-4 h-4" /></button>
                <button @click="resendEmail(r)" class="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded" title="Resend Email"><Send class="w-4 h-4" /></button>
              </div>
            </td>
          </tr>
          <tr v-if="paginated.length === 0">
            <td colspan="12" class="px-4 py-10 text-center text-gray-400">No receipts found</td>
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
    <div v-if="showDetail && detailReceipt" class="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div class="bg-white rounded-xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div class="flex items-center justify-between p-6 border-b">
          <div>
            <h3 class="text-lg font-semibold">Receipt Detail</h3>
            <p class="text-xs text-gray-400 font-mono">{{ detailReceipt.receiptNo }}</p>
          </div>
          <button @click="showDetail = false" class="text-gray-400 hover:text-gray-600"><X class="w-5 h-5" /></button>
        </div>
        <div class="p-6 space-y-4 text-sm">
          <div class="grid grid-cols-2 gap-4">
            <div><span class="text-gray-500">Student</span><p class="font-medium mt-1">{{ detailReceipt.studentName }}</p><p class="text-xs text-gray-400 font-mono">{{ detailReceipt.studentId }}</p></div>
            <div><span class="text-gray-500">Grade</span><p class="font-medium mt-1">{{ detailReceipt.grade }}</p></div>
            <div class="col-span-2"><span class="text-gray-500">Trip</span><p class="font-medium mt-1">{{ detailReceipt.tripName }}</p></div>
            <div><span class="text-gray-500">Amount</span><p class="font-medium mt-1 text-lg">฿{{ detailReceipt.amount.toLocaleString() }}</p></div>
            <div><span class="text-gray-500">Participant Type</span><p class="mt-1"><span :class="detailReceipt.isExternal ? 'bg-purple-100 text-purple-700' : 'bg-gray-100 text-gray-600'" class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium">{{ detailReceipt.isExternal ? 'External' : 'Internal' }}</span></p></div>
            <div><span class="text-gray-500">Payment Method</span><p class="font-medium mt-1">{{ detailReceipt.paymentMethod }}</p></div>
            <div><span class="text-gray-500">Email Status</span><p class="mt-1"><span :class="emailBadge(detailReceipt.emailStatus)" class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium">{{ detailReceipt.emailStatus }}</span></p></div>
            <div><span class="text-gray-500">Trip Date</span><p class="font-medium mt-1">{{ formatDate(detailReceipt.tripDate) }}</p></div>
            <div><span class="text-gray-500">Transaction Date</span><p class="font-medium mt-1">{{ formatDate(detailReceipt.transactionDate) }}</p></div>
          </div>
        </div>
        <div class="flex justify-end gap-3 p-6 border-t">
          <button @click="downloadReceipt(detailReceipt)" class="inline-flex items-center gap-2 px-4 py-2 border rounded-lg text-sm hover:bg-gray-50"><Download class="w-4 h-4" /> Download</button>
          <button @click="resendEmail(detailReceipt); showDetail = false" class="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700"><Send class="w-4 h-4" /> Resend Email</button>
        </div>
      </div>
    </div>

    <!-- Bulk Resend Dialog -->
    <div v-if="showBulkResend" class="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div class="bg-white rounded-xl shadow-xl w-full max-w-md">
        <div class="p-6">
          <h3 class="text-lg font-semibold mb-2">Resend Receipts</h3>
          <p class="text-sm text-gray-600">You are about to resend receipts to <span class="font-semibold">{{ selectedIds.size }}</span> student(s). This will send an email to each selected student with their receipt attached.</p>
        </div>
        <div class="flex justify-end gap-3 p-6 border-t">
          <button @click="showBulkResend = false" class="px-4 py-2 border rounded-lg text-sm hover:bg-gray-50">Cancel</button>
          <button @click="confirmBulkResend" class="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700"><Send class="w-4 h-4" /> Confirm Resend</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { Search, Eye, Download, Send, X } from 'lucide-vue-next'
import { toast } from 'vue-sonner'

interface Receipt {
  id: string; receiptNo: string; studentId: string; studentName: string; grade: string
  tripId: string; tripName: string; amount: number; tripDate: string; transactionDate: string
  paymentMethod: string; isExternal: boolean; emailStatus: 'sent' | 'failed' | 'pending'
}

const TRIP_OPTIONS = [
  { id: 'FT001', name: 'Science Museum Bangkok' },
  { id: 'FT002', name: 'Ancient City Tour' },
  { id: 'FT003', name: 'Chao Phraya River Cruise' },
  { id: 'FT004', name: 'Safari World Adventure' },
  { id: 'FT005', name: 'Ayutthaya Historical Park' },
]

const receipts = ref<Receipt[]>([
  { id: 'RCP001', receiptNo: 'FT-RCP-2025-001234', studentId: 'STD001', studentName: 'Aria Thompson', grade: 'Grade 4', tripId: 'FT001', tripName: 'Science Museum Bangkok', amount: 2500, tripDate: '2025-02-15', transactionDate: '2025-01-10', paymentMethod: 'Bank Transfer', isExternal: false, emailStatus: 'sent' },
  { id: 'RCP002', receiptNo: 'FT-RCP-2025-001235', studentId: 'STD002', studentName: 'Ethan Williams', grade: 'Grade 4', tripId: 'FT001', tripName: 'Science Museum Bangkok', amount: 2500, tripDate: '2025-02-15', transactionDate: '2025-01-12', paymentMethod: 'Credit Card', isExternal: false, emailStatus: 'sent' },
  { id: 'RCP003', receiptNo: 'FT-RCP-2025-001236', studentId: 'STD003', studentName: 'Sophia Chen', grade: 'Grade 5', tripId: 'FT001', tripName: 'Science Museum Bangkok', amount: 2500, tripDate: '2025-02-15', transactionDate: '2025-01-14', paymentMethod: 'Online Banking', isExternal: false, emailStatus: 'failed' },
  { id: 'RCP004', receiptNo: 'FT-RCP-2025-001237', studentId: 'EXT001', studentName: 'Charlotte Brown', grade: 'Grade 4', tripId: 'FT001', tripName: 'Science Museum Bangkok', amount: 2500, tripDate: '2025-02-15', transactionDate: '2025-01-16', paymentMethod: 'Cash', isExternal: true, emailStatus: 'pending' },
  { id: 'RCP005', receiptNo: 'FT-RCP-2025-001238', studentId: 'STD004', studentName: 'Liam Johnson', grade: 'Grade 6', tripId: 'FT002', tripName: 'Ancient City Tour', amount: 3200, tripDate: '2025-02-20', transactionDate: '2025-01-15', paymentMethod: 'Online Banking', isExternal: false, emailStatus: 'sent' },
  { id: 'RCP006', receiptNo: 'FT-RCP-2025-001239', studentId: 'STD005', studentName: 'Olivia Park', grade: 'Grade 7', tripId: 'FT002', tripName: 'Ancient City Tour', amount: 3200, tripDate: '2025-02-20', transactionDate: '2025-01-18', paymentMethod: 'Bank Transfer', isExternal: false, emailStatus: 'sent' },
  { id: 'RCP007', receiptNo: 'FT-RCP-2025-001240', studentId: 'EXT002', studentName: 'Oliver Tan', grade: 'Grade 6', tripId: 'FT002', tripName: 'Ancient City Tour', amount: 3200, tripDate: '2025-02-20', transactionDate: '2025-01-20', paymentMethod: 'Credit Card', isExternal: true, emailStatus: 'sent' },
  { id: 'RCP008', receiptNo: 'FT-RCP-2025-001241', studentId: 'STD006', studentName: 'Noah Davis', grade: 'Grade 8', tripId: 'FT003', tripName: 'Chao Phraya River Cruise', amount: 2500, tripDate: '2025-02-10', transactionDate: '2024-12-20', paymentMethod: 'Cash', isExternal: false, emailStatus: 'sent' },
  { id: 'RCP009', receiptNo: 'FT-RCP-2025-001242', studentId: 'STD007', studentName: 'Emma Wilson', grade: 'Grade 9', tripId: 'FT003', tripName: 'Chao Phraya River Cruise', amount: 2500, tripDate: '2025-02-10', transactionDate: '2025-01-05', paymentMethod: 'Bank Transfer', isExternal: false, emailStatus: 'sent' },
  { id: 'RCP010', receiptNo: 'FT-RCP-2025-001243', studentId: 'EXT003', studentName: 'Mia Nakamura', grade: 'Grade 8', tripId: 'FT003', tripName: 'Chao Phraya River Cruise', amount: 2500, tripDate: '2025-02-10', transactionDate: '2025-01-07', paymentMethod: 'Online Banking', isExternal: true, emailStatus: 'failed' },
  { id: 'RCP011', receiptNo: 'FT-RCP-2025-001244', studentId: 'STD008', studentName: 'James Lee', grade: 'Grade 1', tripId: 'FT004', tripName: 'Safari World Adventure', amount: 2800, tripDate: '2025-03-05', transactionDate: '2025-01-22', paymentMethod: 'Bank Transfer', isExternal: false, emailStatus: 'sent' },
  { id: 'RCP012', receiptNo: 'FT-RCP-2025-001245', studentId: 'EXT004', studentName: 'Lucas Martin', grade: 'Grade 2', tripId: 'FT004', tripName: 'Safari World Adventure', amount: 2800, tripDate: '2025-03-05', transactionDate: '2025-01-23', paymentMethod: 'Credit Card', isExternal: true, emailStatus: 'pending' },
])

// Filters
const searchStaged = ref(''); const tripStaged = ref('')
const participantTypeStaged = ref(''); const paymentMethodStaged = ref('')
const searchApplied = ref(''); const tripApplied = ref('')
const participantTypeApplied = ref(''); const paymentMethodApplied = ref('')

function applyFilters() {
  searchApplied.value = searchStaged.value; tripApplied.value = tripStaged.value
  participantTypeApplied.value = participantTypeStaged.value; paymentMethodApplied.value = paymentMethodStaged.value
  page.value = 1
}
function clearFilters() {
  searchStaged.value = ''; tripStaged.value = ''; participantTypeStaged.value = ''; paymentMethodStaged.value = ''
  searchApplied.value = ''; tripApplied.value = ''; participantTypeApplied.value = ''; paymentMethodApplied.value = ''
  page.value = 1
}

const filtered = computed(() => receipts.value.filter(r => {
  const q = searchApplied.value.toLowerCase()
  const matchSearch = !q || r.studentName.toLowerCase().includes(q) || r.receiptNo.toLowerCase().includes(q) || r.tripName.toLowerCase().includes(q)
  const matchTrip = !tripApplied.value || r.tripId === tripApplied.value
  const matchType = !participantTypeApplied.value || (participantTypeApplied.value === 'external' ? r.isExternal : !r.isExternal)
  const matchMethod = !paymentMethodApplied.value || r.paymentMethod === paymentMethodApplied.value
  return matchSearch && matchTrip && matchType && matchMethod
}))

const PER_PAGE = 10
const page = ref(1)
const startIdx = computed(() => (page.value - 1) * PER_PAGE)
const endIdx = computed(() => page.value * PER_PAGE)
const paginated = computed(() => filtered.value.slice(startIdx.value, endIdx.value))

// Checkbox selection
const selectedIds = ref<Set<string>>(new Set())
const allSelected = computed(() => paginated.value.length > 0 && paginated.value.every(r => selectedIds.value.has(r.id)))
function toggleSelect(id: string) {
  const s = new Set(selectedIds.value)
  s.has(id) ? s.delete(id) : s.add(id)
  selectedIds.value = s
}
function toggleAll() {
  if (allSelected.value) {
    const s = new Set(selectedIds.value)
    paginated.value.forEach(r => s.delete(r.id))
    selectedIds.value = s
  } else {
    const s = new Set(selectedIds.value)
    paginated.value.forEach(r => s.add(r.id))
    selectedIds.value = s
  }
}

// Dialogs
const showDetail = ref(false)
const detailReceipt = ref<Receipt | null>(null)
const showBulkResend = ref(false)

function openDetail(r: Receipt) { detailReceipt.value = r; showDetail.value = true }

function downloadReceipt(r: Receipt) {
  const csv = `Receipt No,Student,Grade,Trip,Amount,Trip Date,Transaction Date,Payment Method\n${r.receiptNo},${r.studentName},${r.grade},${r.tripName},${r.amount},${r.tripDate},${r.transactionDate},${r.paymentMethod}`
  const blob = new Blob([csv], { type: 'text/csv' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url; a.download = `${r.receiptNo}.csv`; a.click()
  URL.revokeObjectURL(url)
  toast.success(`Receipt ${r.receiptNo} downloaded`)
}

function resendEmail(r: Receipt) {
  const idx = receipts.value.findIndex(x => x.id === r.id)
  if (idx >= 0) receipts.value[idx] = { ...receipts.value[idx], emailStatus: 'sent' }
  toast.success(`Receipt resent to ${r.studentName}`)
}

function confirmBulkResend() {
  let count = 0
  receipts.value = receipts.value.map(r => {
    if (selectedIds.value.has(r.id)) { count++; return { ...r, emailStatus: 'sent' } }
    return r
  })
  toast.success(`Receipts resent to ${count} student(s)`)
  selectedIds.value = new Set()
  showBulkResend.value = false
}

function formatDate(d: string) {
  if (!d) return '—'
  return new Date(d).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
}
function emailBadge(s: string) {
  return { sent: 'bg-green-100 text-green-700', failed: 'bg-red-100 text-red-700', pending: 'bg-yellow-100 text-yellow-700' }[s] ?? 'bg-gray-100 text-gray-600'
}
</script>
