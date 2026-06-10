<template>
  <div class="space-y-6">
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <div>
        <h2 class="text-xl font-semibold">Event Receipt Management</h2>
        <p class="text-sm text-gray-500">View and download event and exam payment receipts</p>
      </div>
      <div class="flex gap-2">
        <button
          @click="handleBulkResend"
          :disabled="selectedIds.length === 0"
          class="inline-flex items-center gap-2 h-9 px-4 text-sm rounded-md border border-gray-300 hover:bg-gray-50 font-medium disabled:opacity-50"
        >
          <Mail class="w-4 h-4" />
          Bulk Resend <span v-if="selectedIds.length > 0">({{ selectedIds.length }})</span>
        </button>
        <button @click="exportCSV" class="inline-flex items-center gap-2 h-9 px-4 text-sm rounded-md border border-gray-300 hover:bg-gray-50 font-medium">
          <Download class="w-4 h-4" /> Export CSV
        </button>
      </div>
    </div>

    <!-- Filters -->
    <div class="rounded-lg border bg-white shadow-sm p-5">
      <div class="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
        <div class="relative lg:col-span-2">
          <Search class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
          <input v-model="searchTerm" placeholder="Search by event, participant, or parent..." class="w-full h-10 rounded-md border border-gray-300 pl-10 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary" />
        </div>
        <select v-model="methodFilter" class="h-10 rounded-md border border-gray-300 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary">
          <option value="all">All Methods</option>
          <option value="Credit Card">Credit Card</option>
          <option value="PromptPay">PromptPay</option>
          <option value="Bank Counter">Bank Counter</option>
          <option value="WeChat Pay">WeChat Pay</option>
          <option value="Alipay">Alipay</option>
        </select>
        <select v-model="typeFilter" class="h-10 rounded-md border border-gray-300 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary">
          <option value="all">All Participants</option>
          <option value="internal">Internal</option>
          <option value="external">External</option>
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
              <th class="px-4 py-3 w-10">
                <input type="checkbox" :checked="isAllSelected" @change="toggleSelectAll" class="rounded border-gray-300" />
              </th>
              <th class="px-4 py-3 text-left font-medium text-gray-600">Receipt Number</th>
              <th class="px-4 py-3 text-left font-medium text-gray-600">Event Details</th>
              <th class="px-4 py-3 text-left font-medium text-gray-600">Type</th>
              <th class="px-4 py-3 text-left font-medium text-gray-600">Participant</th>
              <th class="px-4 py-3 text-left font-medium text-gray-600">Parent</th>
              <th class="px-4 py-3 text-left font-medium text-gray-600">Amount</th>
              <th class="px-4 py-3 text-left font-medium text-gray-600">Payment Method</th>
              <th class="px-4 py-3 text-left font-medium text-gray-600">Date</th>
              <th class="px-4 py-3 text-left font-medium text-gray-600">Email</th>
              <th class="px-4 py-3 text-center font-medium text-gray-600">Actions</th>
            </tr>
          </thead>
          <tbody class="divide-y">
            <tr v-for="r in paginatedReceipts" :key="r.id" class="hover:bg-gray-50">
              <td class="px-4 py-3">
                <input type="checkbox" :checked="selectedIds.includes(r.id)" @change="toggleSelect(r.id)" class="rounded border-gray-300" />
              </td>
              <td class="px-4 py-3 font-mono text-sm">{{ r.receiptNumber }}</td>
              <td class="px-4 py-3">
                <div class="font-medium">{{ r.eventName }}</div>
                <div class="text-xs text-gray-500">{{ r.eventType }}</div>
              </td>
              <td class="px-4 py-3">
                <span v-if="r.isExternal" class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-500">External</span>
                <span v-else class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-900 text-white">Internal</span>
              </td>
              <td class="px-4 py-3">
                <div class="font-medium">{{ r.participantName }}</div>
                <div v-if="r.isExternal && r.school" class="text-xs text-gray-500">{{ r.school }}</div>
                <div class="text-xs text-gray-500">{{ r.participantGrade }}</div>
              </td>
              <td class="px-4 py-3">
                <div class="text-sm">{{ r.parentName }}</div>
                <div class="text-xs text-gray-500">{{ r.parentEmail }}</div>
              </td>
              <td class="px-4 py-3 font-medium">฿{{ r.amount.toLocaleString() }}</td>
              <td class="px-4 py-3 text-sm">{{ r.paymentMethod }}</td>
              <td class="px-4 py-3 text-sm">{{ formatDate(r.transactionDate) }}</td>
              <td class="px-4 py-3">
                <span v-if="r.emailStatus === 'sent'" class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-900 text-white">Sent</span>
                <span v-else-if="r.emailStatus === 'pending'" class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-500">Pending</span>
                <span v-else class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-red-100 text-red-700">Failed</span>
              </td>
              <td class="px-4 py-3 text-center">
                <div class="flex justify-center gap-1">
                  <button @click="selectedReceipt = r" class="h-7 w-7 rounded hover:bg-gray-100 flex items-center justify-center"><Eye class="w-4 h-4" /></button>
                  <button @click="resendReceipt(r)" class="h-7 w-7 rounded hover:bg-gray-100 flex items-center justify-center"><Mail class="w-4 h-4" /></button>
                </div>
              </td>
            </tr>
            <tr v-if="!paginatedReceipts.length">
              <td colspan="11" class="px-4 py-8 text-center text-gray-500">No receipts found.</td>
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

    <!-- Receipt Detail Dialog -->
    <div v-if="selectedReceipt" class="fixed inset-0 z-50 flex items-center justify-center">
      <div class="absolute inset-0 bg-black/50" @click="selectedReceipt = null"></div>
      <div class="relative bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 z-10 m-4">
        <button @click="selectedReceipt = null" class="absolute top-4 right-4 p-1 rounded hover:bg-gray-100"><X class="w-5 h-5 text-gray-400" /></button>
        <h3 class="text-lg font-semibold mb-4">Receipt Details</h3>
        <div class="space-y-4">
          <!-- Hero -->
          <div class="flex items-start justify-between border-b pb-4">
            <div>
              <div class="font-mono text-lg font-semibold">{{ selectedReceipt.receiptNumber }}</div>
              <div class="text-sm text-gray-500">{{ formatDate(selectedReceipt.transactionDate) }}</div>
            </div>
            <div class="text-right">
              <div class="text-xl font-bold">฿{{ selectedReceipt.amount.toLocaleString() }}</div>
            </div>
          </div>
          <!-- Event Info -->
          <div class="space-y-3 border-b pb-4">
            <h4 class="text-sm font-semibold">Event Information</h4>
            <div class="grid grid-cols-2 gap-x-6 gap-y-3">
              <div><p class="text-sm text-gray-500">Event Name</p><p class="font-medium">{{ selectedReceipt.eventName }}</p></div>
              <div><p class="text-sm text-gray-500">Event Date</p><p class="font-medium">{{ formatDate(selectedReceipt.eventDate) }}</p></div>
              <div><p class="text-sm text-gray-500">Location</p><p class="font-medium">{{ selectedReceipt.location }}</p></div>
            </div>
          </div>
          <!-- Participant -->
          <div class="space-y-3 border-b pb-4">
            <h4 class="text-sm font-semibold">Participant</h4>
            <div class="grid grid-cols-2 gap-x-6 gap-y-3">
              <div><p class="text-sm text-gray-500">Participant Name</p><p class="font-medium">{{ selectedReceipt.participantName }}</p></div>
              <div><p class="text-sm text-gray-500">Grade</p><p class="font-medium">{{ selectedReceipt.participantGrade }}</p></div>
              <div><p class="text-sm text-gray-500">Participant ID</p><p class="font-medium">{{ selectedReceipt.participantId }}</p></div>
              <div>
                <p class="text-sm text-gray-500">Type</p>
                <span v-if="selectedReceipt.isExternal" class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-500">External</span>
                <span v-else class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-900 text-white">Internal</span>
              </div>
              <div v-if="selectedReceipt.isExternal && selectedReceipt.school">
                <p class="text-sm text-gray-500">School</p><p class="font-medium">{{ selectedReceipt.school }}</p>
              </div>
            </div>
          </div>
          <!-- Payment -->
          <div class="space-y-3 border-b pb-4">
            <h4 class="text-sm font-semibold">Payment</h4>
            <div class="grid grid-cols-2 gap-x-6 gap-y-3">
              <div><p class="text-sm text-gray-500">Parent Name</p><p class="font-medium">{{ selectedReceipt.parentName }}</p></div>
              <div><p class="text-sm text-gray-500">Parent Email</p><p class="font-medium break-all">{{ selectedReceipt.parentEmail }}</p></div>
              <div><p class="text-sm text-gray-500">Payment Method</p><p class="font-medium">{{ selectedReceipt.paymentMethod }}</p></div>
              <div>
                <p class="text-sm text-gray-500">Email Status</p>
                <span v-if="selectedReceipt.emailStatus === 'sent'" class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-900 text-white">Sent</span>
                <span v-else-if="selectedReceipt.emailStatus === 'pending'" class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-500">Pending</span>
                <span v-else class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-red-100 text-red-700">Failed</span>
              </div>
            </div>
          </div>
          <div class="flex justify-end pt-2">
            <button @click="selectedReceipt = null" class="h-9 px-4 text-sm rounded-md border border-gray-300 hover:bg-gray-50 font-medium">Close</button>
          </div>
        </div>
      </div>
    </div>

    <!-- Bulk Resend Dialog -->
    <div v-if="showBulkResend" class="fixed inset-0 z-50 flex items-center justify-center">
      <div class="absolute inset-0 bg-black/50" @click="showBulkResend = false"></div>
      <div class="relative bg-white rounded-lg shadow-xl w-full max-w-md p-6 z-10">
        <h3 class="text-lg font-semibold mb-2">Confirm Bulk Resend</h3>
        <p class="text-sm text-gray-500 mb-6">
          Are you sure you want to resend {{ selectedIds.length }} receipt{{ selectedIds.length !== 1 ? 's' : '' }} to the selected parents?
        </p>
        <div class="flex justify-end gap-2">
          <button @click="showBulkResend = false" class="h-9 px-4 text-sm rounded-md border border-gray-300 hover:bg-gray-50 font-medium">Cancel</button>
          <button @click="confirmBulkResend" class="inline-flex items-center gap-2 h-9 px-4 text-sm rounded-md bg-primary text-white font-medium hover:bg-primary/90">
            <Mail class="w-4 h-4" />
            Resend {{ selectedIds.length }} Receipt{{ selectedIds.length !== 1 ? 's' : '' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { toast } from 'vue-sonner'
import { Search, Download, Eye, Mail, ChevronLeft, ChevronRight, X } from 'lucide-vue-next'

interface EventReceipt {
  id: string; receiptNumber: string; eventName: string; eventType: string; eventDate: Date
  location: string; participantName: string; participantId: string; participantGrade: string
  parentName: string; parentEmail: string; school?: string; amount: number; paymentMethod: string
  transactionDate: Date; isExternal: boolean; emailStatus: 'sent' | 'pending' | 'failed'
}

const STUDENT_ROSTER = [
  { id: 'ST001234', name: 'Yichen Wang', grade: 'Grade 3', parent: 'Wei Wang', email: 'wei.wang@sisb.ac.th' },
  { id: 'ST001235', name: 'Mingyu Zhang', grade: 'Grade 5', parent: 'Haoran Zhang', email: 'haoran.zhang@sisb.ac.th' },
  { id: 'ST001236', name: 'Ploy Sriprasert', grade: 'Grade 4', parent: 'Siriporn Sriprasert', email: 'siriporn@sisb.ac.th' },
  { id: 'ST001237', name: 'Jiahao Li', grade: 'Grade 6', parent: 'Xinyi Li', email: 'xinyi.li@sisb.ac.th' },
  { id: 'ST001238', name: 'Nattapong Chaiyaphum', grade: 'Grade 2', parent: 'Somchai Chaiyaphum', email: 'somchai@sisb.ac.th' },
  { id: 'ST001239', name: 'Zihan Huang', grade: 'Grade 4', parent: 'Liwei Huang', email: 'liwei.huang@sisb.ac.th' },
  { id: 'ST001240', name: 'Kaimook Tangsiri', grade: 'Grade 5', parent: 'Pranee Tangsiri', email: 'pranee@sisb.ac.th' },
  { id: 'ST001241', name: 'Tianyu Wu', grade: 'Grade 3', parent: 'Jing Wu', email: 'jing.wu@sisb.ac.th' },
  { id: 'ST001242', name: 'Praew Suwannarat', grade: 'Grade 6', parent: 'Ladda Suwannarat', email: 'ladda@sisb.ac.th' },
  { id: 'ST001243', name: 'Haoyu Chen', grade: 'Grade 4', parent: 'Min Chen', email: 'min.chen@sisb.ac.th' },
]
const EVENT_ACTIVITIES = [
  { name: 'Songkran STEM Festival', category: 'Events', internalFee: 1200, externalFee: 1200 },
  { name: 'Inter-School Science Fair', category: 'Events', internalFee: 0, externalFee: 500 },
  { name: 'End-of-Year Music Gala', category: 'Events', internalFee: 0, externalFee: 0 },
  { name: 'Mid-Year Assessment 2026', category: 'Exams', internalFee: 0, externalFee: 0 },
  { name: 'Cambridge English Test', category: 'Exams', internalFee: 2800, externalFee: 3500 },
]
const LOCATIONS = [
  'SISB Main Auditorium, Bangkok', 'SISB Science Block, Lab 2', 'SISB Performing Arts Centre',
  'SISB Sports Hall', 'SISB Conference Room A', 'Siam Paragon Exhibition Hall, Bangkok',
  'Queen Sirikit National Convention Centre',
]
const PAYMENT_METHODS = ['Credit Card', 'PromptPay', 'Bank Counter', 'WeChat Pay', 'Alipay']
const EMAIL_STATUSES: Array<'sent' | 'pending' | 'failed'> = ['sent', 'sent', 'sent', 'pending', 'failed']
const EXTERNAL_SCHOOLS = ['Bangkok International School', 'Shrewsbury International School', 'Harrow International School Bangkok', 'British International School']
const ACTIVITY_TYPE_MAP: Record<string, string> = { 'Songkran STEM Festival': 'Events', 'Inter-School Science Fair': 'Events', 'End-of-Year Music Gala': 'Events', 'Mid-Year Assessment 2026': 'Exams', 'Cambridge English Test': 'Exams' }

const allReceipts: EventReceipt[] = Array.from({ length: 15 }, (_, i) => {
  const idx = i + 1
  const student = STUDENT_ROSTER[i % STUDENT_ROSTER.length]
  const activity = EVENT_ACTIVITIES[(idx * 4) % EVENT_ACTIVITIES.length]
  const isExternal = (idx * 7) % 10 < 4
  const amount = isExternal ? activity.externalFee : activity.internalFee
  const paymentMethod = PAYMENT_METHODS[(idx * 3) % PAYMENT_METHODS.length]
  const location = LOCATIONS[(idx * 11) % LOCATIONS.length]
  const eventMonth = 3 + (idx % 8)
  const eventDay = ((idx * 3) % 25) + 1
  const txOffsetDays = (idx % 14) + 1
  const eventDate = new Date(2025, eventMonth, eventDay)
  const transactionDate = new Date(2025, eventMonth, Math.max(1, eventDay - txOffsetDays))
  return {
    id: `EVT-REC-${String(idx).padStart(3, '0')}`,
    receiptNumber: `EVT-RCP-2025-${String(100000 + idx).slice(1)}`,
    eventName: activity.name,
    eventType: ACTIVITY_TYPE_MAP[activity.name] ?? 'Events',
    eventDate,
    location,
    participantName: student.name,
    participantId: isExternal ? `EXT-${student.id}` : student.id,
    participantGrade: student.grade,
    parentName: student.parent,
    parentEmail: isExternal ? `${student.parent.toLowerCase().replace(/\s+/g,'.')}@example.com` : student.email,
    school: isExternal ? EXTERNAL_SCHOOLS[idx % EXTERNAL_SCHOOLS.length] : undefined,
    amount,
    paymentMethod,
    transactionDate,
    isExternal,
    emailStatus: EMAIL_STATUSES[idx % EMAIL_STATUSES.length],
  }
})

const searchTerm = ref('')
const methodFilter = ref('all')
const typeFilter = ref('all')
const appliedSearch = ref('')
const appliedMethod = ref('all')
const appliedType = ref('all')
const page = ref(1)
const PER_PAGE = 10
const selectedReceipt = ref<EventReceipt | null>(null)
const selectedIds = ref<string[]>([])
const showBulkResend = ref(false)

const filtered = computed(() => {
  let r = allReceipts
  if (appliedSearch.value) { const s = appliedSearch.value.toLowerCase(); r = r.filter(x => x.receiptNumber.toLowerCase().includes(s) || x.eventName.toLowerCase().includes(s) || x.participantName.toLowerCase().includes(s) || x.parentName.toLowerCase().includes(s)) }
  if (appliedMethod.value !== 'all') r = r.filter(x => x.paymentMethod === appliedMethod.value)
  if (appliedType.value !== 'all') r = r.filter(x => appliedType.value === 'external' ? x.isExternal : !x.isExternal)
  return r
})
const totalPages = computed(() => Math.max(1, Math.ceil(filtered.value.length / PER_PAGE)))
const startIdx = computed(() => (page.value - 1) * PER_PAGE)
const endIdx = computed(() => startIdx.value + PER_PAGE)
const paginatedReceipts = computed(() => filtered.value.slice(startIdx.value, endIdx.value))
const isAllSelected = computed(() => paginatedReceipts.value.length > 0 && paginatedReceipts.value.every(r => selectedIds.value.includes(r.id)))

function applyFilters() { appliedSearch.value = searchTerm.value; appliedMethod.value = methodFilter.value; appliedType.value = typeFilter.value; page.value = 1 }
function clearFilters() { searchTerm.value = ''; methodFilter.value = 'all'; typeFilter.value = 'all'; appliedSearch.value = ''; appliedMethod.value = 'all'; appliedType.value = 'all'; page.value = 1 }
function toggleSelect(id: string) { selectedIds.value = selectedIds.value.includes(id) ? selectedIds.value.filter(x => x !== id) : [...selectedIds.value, id] }
function toggleSelectAll() { if (isAllSelected.value) { selectedIds.value = [] } else { selectedIds.value = paginatedReceipts.value.map(r => r.id) } }
function handleBulkResend() { if (selectedIds.value.length === 0) { toast.error('Please select at least one receipt'); return }; showBulkResend.value = true }
function confirmBulkResend() { toast.success(`Resending ${selectedIds.value.length} receipts...`); selectedIds.value = []; showBulkResend.value = false }
function resendReceipt(r: EventReceipt) { toast.success(`Receipt resent to ${r.parentName}`) }
function exportCSV() { toast.success(`Exported ${filtered.value.length} receipts`) }
function formatDate(d: Date) {
  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']
  return `${months[d.getMonth()]} ${String(d.getDate()).padStart(2,'0')}, ${d.getFullYear()}`
}
</script>
