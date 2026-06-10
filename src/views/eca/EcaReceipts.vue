<template>
  <div class="space-y-6">
    <div>
      <h2 class="text-xl font-semibold">ECA &amp; EAS Receipts</h2>
      <p class="text-sm text-gray-500">View and download receipts for ECA &amp; EAS activity payments</p>
    </div>

    <!-- Filters -->
    <div class="rounded-lg border bg-white shadow-sm">
      <div class="flex items-center gap-2 px-6 py-4 border-b">
        <Filter class="w-4 h-4" />
        <h3 class="font-semibold">Search &amp; Filter</h3>
      </div>
      <div class="p-6 space-y-4">
        <div class="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
          <div class="space-y-2 lg:col-span-2">
            <label class="text-sm font-medium">Search</label>
            <div class="relative">
              <Search class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input v-model="search" placeholder="Receipt no., student name, activity…" class="w-full h-10 rounded-md border border-gray-300 pl-10 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary" />
            </div>
          </div>
          <div class="space-y-2">
            <label class="text-sm font-medium">Activity Type</label>
            <select v-model="typeFilter" class="filter-select">
              <option value="all">All Types</option>
              <option value="ECA">ECA</option>
              <option value="EAS">EAS</option>
            </select>
          </div>
          <div class="space-y-2">
            <label class="text-sm font-medium">Payment Channel</label>
            <select v-model="channelFilter" class="filter-select">
              <option value="all">All Channels</option>
              <option value="credit_card">Credit Card</option>
              <option value="qr_payment">Prompt Pay</option>
              <option value="counter_bank">Bank Counter</option>
              <option value="wechat_pay">WeChat Pay</option>
              <option value="alipay">Alipay</option>
            </select>
          </div>
        </div>
        <div class="flex justify-end gap-2">
          <button @click="clearFilters" class="h-9 px-4 text-sm rounded-md border border-gray-300 hover:bg-gray-50 font-medium">Clear</button>
          <button @click="applyFilters" class="h-9 px-4 text-sm rounded-md bg-primary text-white font-medium hover:bg-primary/90">Apply</button>
        </div>
      </div>
    </div>

    <!-- Table -->
    <div class="rounded-lg border bg-white shadow-sm overflow-hidden">
      <div class="flex justify-between items-center px-6 py-4 border-b">
        <span class="text-sm text-gray-500">{{ filteredReceipts.length }} receipts</span>
        <button @click="exportAll" class="inline-flex items-center gap-2 h-8 px-3 text-xs rounded-md border border-gray-300 hover:bg-gray-50">
          <Download class="w-3.5 h-3.5" />
          Export CSV
        </button>
      </div>
      <div class="overflow-x-auto">
        <table class="w-full text-sm">
          <thead class="bg-gray-50 border-b">
            <tr>
              <th class="px-4 py-3 text-left font-medium text-gray-600">Receipt No.</th>
              <th class="px-4 py-3 text-left font-medium text-gray-600">Student</th>
              <th class="px-4 py-3 text-left font-medium text-gray-600">Activity</th>
              <th class="px-4 py-3 text-left font-medium text-gray-600">Type</th>
              <th class="px-4 py-3 text-left font-medium text-gray-600">Amount</th>
              <th class="px-4 py-3 text-left font-medium text-gray-600">Channel</th>
              <th class="px-4 py-3 text-left font-medium text-gray-600">Date</th>
              <th class="px-4 py-3 text-left font-medium text-gray-600">D365</th>
              <th class="px-4 py-3 text-left font-medium text-gray-600">Actions</th>
            </tr>
          </thead>
          <tbody class="divide-y">
            <tr v-for="r in paginatedReceipts" :key="r.id" class="hover:bg-gray-50">
              <td class="px-4 py-3 font-mono text-sm">{{ r.receiptNumber }}</td>
              <td class="px-4 py-3">
                <div class="font-medium">{{ r.studentName }}</div>
                <div class="text-xs text-gray-500">{{ r.studentId }}</div>
              </td>
              <td class="px-4 py-3 text-sm">{{ r.activityName }}</td>
              <td class="px-4 py-3">
                <span class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium"
                  :class="r.activityType === 'ECA' ? 'bg-primary/10 text-primary' : 'bg-purple-100 text-purple-700'">
                  {{ r.activityType }}
                </span>
              </td>
              <td class="px-4 py-3 font-medium">฿{{ r.amount.toLocaleString() }}</td>
              <td class="px-4 py-3 text-sm">{{ channelLabel(r.paymentChannel) }}</td>
              <td class="px-4 py-3 text-sm">{{ formatDate(r.transactionDate) }}</td>
              <td class="px-4 py-3">
                <span class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium" :class="d365Class(r.d365Status)">
                  {{ r.d365Status.replace('_', ' ') }}
                </span>
              </td>
              <td class="px-4 py-3">
                <div class="flex gap-1">
                  <button @click="selectedReceipt = r" class="inline-flex items-center justify-center h-7 w-7 rounded hover:bg-gray-100">
                    <Eye class="w-4 h-4" />
                  </button>
                  <button @click="downloadReceipt(r)" class="inline-flex items-center justify-center h-7 w-7 rounded hover:bg-gray-100">
                    <Download class="w-4 h-4" />
                  </button>
                </div>
              </td>
            </tr>
            <tr v-if="paginatedReceipts.length === 0">
              <td colspan="9" class="px-4 py-8 text-center text-gray-500">No receipts found.</td>
            </tr>
          </tbody>
        </table>
      </div>
      <div class="flex justify-between items-center px-6 py-3 border-t text-sm text-gray-500">
        <span>{{ startIdx + 1 }}–{{ Math.min(endIdx, filteredReceipts.length) }} of {{ filteredReceipts.length }}</span>
        <div class="flex items-center gap-1">
          <button @click="page = Math.max(1, page - 1)" :disabled="page === 1" class="h-7 w-7 rounded border disabled:opacity-50 hover:bg-gray-50 flex items-center justify-center">
            <ChevronLeft class="w-4 h-4" />
          </button>
          <span>{{ page }} / {{ totalPages }}</span>
          <button @click="page = Math.min(totalPages, page + 1)" :disabled="page === totalPages" class="h-7 w-7 rounded border disabled:opacity-50 hover:bg-gray-50 flex items-center justify-center">
            <ChevronRight class="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>

    <!-- Detail Dialog -->
    <div v-if="selectedReceipt" class="fixed inset-0 z-50 flex items-center justify-center">
      <div class="absolute inset-0 bg-black/50" @click="selectedReceipt = null"></div>
      <div class="relative bg-white rounded-lg shadow-xl w-full max-w-md p-6 z-10 m-4">
        <button @click="selectedReceipt = null" class="absolute top-4 right-4 p-1 rounded hover:bg-gray-100">
          <X class="w-5 h-5 text-gray-400" />
        </button>
        <h3 class="text-lg font-semibold mb-4 flex items-center gap-2">
          <Receipt class="w-5 h-5" />
          Receipt Details
        </h3>
        <div class="space-y-3 text-sm">
          <div class="p-3 bg-gray-50 rounded-lg">
            <p class="text-xs text-gray-500">Amount</p>
            <p class="text-2xl font-bold">฿{{ selectedReceipt.amount.toLocaleString() }}</p>
          </div>
          <div class="grid grid-cols-2 gap-3">
            <div><p class="text-gray-500">Receipt No.</p><p class="font-mono font-medium">{{ selectedReceipt.receiptNumber }}</p></div>
            <div><p class="text-gray-500">Student</p><p class="font-medium">{{ selectedReceipt.studentName }}</p></div>
            <div><p class="text-gray-500">Activity</p><p>{{ selectedReceipt.activityName }}</p></div>
            <div><p class="text-gray-500">Type</p>
              <span class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium"
                :class="selectedReceipt.activityType === 'ECA' ? 'bg-primary/10 text-primary' : 'bg-purple-100 text-purple-700'">
                {{ selectedReceipt.activityType }}
              </span>
            </div>
            <div><p class="text-gray-500">Payment Channel</p><p>{{ channelLabel(selectedReceipt.paymentChannel) }}</p></div>
            <div><p class="text-gray-500">Date</p><p>{{ formatDate(selectedReceipt.transactionDate) }}</p></div>
            <div><p class="text-gray-500">Ref No.</p><p class="font-mono text-xs">{{ selectedReceipt.referenceNumber || 'N/A' }}</p></div>
            <div><p class="text-gray-500">D365 Status</p>
              <span class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium" :class="d365Class(selectedReceipt.d365Status)">
                {{ selectedReceipt.d365Status.replace('_', ' ') }}
              </span>
            </div>
          </div>
        </div>
        <div class="flex justify-end mt-4">
          <button @click="downloadReceipt(selectedReceipt)" class="inline-flex items-center gap-2 h-9 px-4 text-sm rounded-md border border-gray-300 hover:bg-gray-50 font-medium">
            <Download class="w-4 h-4" />
            Download Receipt
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { format } from 'date-fns'
import { toast } from 'vue-sonner'
import { Search, Filter, Eye, Download, ChevronLeft, ChevronRight, X, Receipt } from 'lucide-vue-next'

interface EcaReceipt {
  id: string; receiptNumber: string; studentName: string; studentId: string
  activityName: string; activityType: 'ECA' | 'EAS'; amount: number
  paymentChannel: string; transactionDate: Date; referenceNumber?: string
  d365Status: 'synced' | 'pending' | 'failed' | 'not_synced'
}

const ACTIVITIES = ['Swimming - Beginner', 'Art & Craft Workshop', 'Drama Club', 'Music Theory', 'Piano Lessons', 'Chess Club', 'Football Training', 'Basketball Skills']
const CHANNELS = ['credit_card', 'qr_payment', 'counter_bank', 'wechat_pay', 'alipay']
const D365 = ['synced', 'pending', 'failed', 'not_synced'] as const
const FIRST = ['John', 'Sarah', 'Mike', 'Lisa', 'David', 'Emma', 'James', 'Sophia']
const LAST = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis']

const allReceipts: EcaReceipt[] = Array.from({ length: 48 }, (_, i) => ({
  id: String(i + 1),
  receiptNumber: `ECA-REC-2025-${String(i + 3001).padStart(6, '0')}`,
  studentName: `${FIRST[i % FIRST.length]} ${LAST[(i + 1) % LAST.length]}`,
  studentId: `ST${String(i + 3001).padStart(6, '0')}`,
  activityName: ACTIVITIES[i % ACTIVITIES.length],
  activityType: i % 2 === 0 ? 'ECA' : 'EAS',
  amount: [800, 600, 700, 650, 900, 500, 400, 350][i % 8],
  paymentChannel: CHANNELS[i % CHANNELS.length],
  transactionDate: new Date(2026, 0, 15 + (i % 28)),
  referenceNumber: `TXN-ECA-${String(10000 + i).padStart(8, '0')}`,
  d365Status: D365[i % 4]
}))

const search = ref('')
const typeFilter = ref('all')
const channelFilter = ref('all')
const filteredReceipts = ref<EcaReceipt[]>(allReceipts)
const page = ref(1)
const PER_PAGE = 10
const selectedReceipt = ref<EcaReceipt | null>(null)

const totalPages = computed(() => Math.max(1, Math.ceil(filteredReceipts.value.length / PER_PAGE)))
const startIdx = computed(() => (page.value - 1) * PER_PAGE)
const endIdx = computed(() => startIdx.value + PER_PAGE)
const paginatedReceipts = computed(() => filteredReceipts.value.slice(startIdx.value, endIdx.value))

function applyFilters() {
  let result = allReceipts
  if (search.value) {
    const s = search.value.toLowerCase()
    result = result.filter(r => r.receiptNumber.toLowerCase().includes(s) || r.studentName.toLowerCase().includes(s) || r.activityName.toLowerCase().includes(s))
  }
  if (typeFilter.value !== 'all') result = result.filter(r => r.activityType === typeFilter.value)
  if (channelFilter.value !== 'all') result = result.filter(r => r.paymentChannel === channelFilter.value)
  filteredReceipts.value = result
  page.value = 1
}
function clearFilters() {
  search.value = ''; typeFilter.value = 'all'; channelFilter.value = 'all'
  filteredReceipts.value = allReceipts; page.value = 1
}
function exportAll() { toast.success(`Exported ${filteredReceipts.value.length} receipts`) }
function downloadReceipt(r: EcaReceipt) { toast.success(`Receipt ${r.receiptNumber} downloaded`) }

function formatDate(d: Date) { return format(d, 'MMM dd, yyyy') }
function channelLabel(ch: string) {
  const m: Record<string, string> = { credit_card: 'Credit Card', qr_payment: 'Prompt Pay', counter_bank: 'Bank Counter', wechat_pay: 'WeChat Pay', alipay: 'Alipay' }
  return m[ch] ?? ch
}
function d365Class(s: string) {
  const m: Record<string, string> = { synced: 'bg-green-100 text-green-700', pending: 'bg-yellow-100 text-yellow-700', failed: 'bg-red-100 text-red-700', not_synced: 'bg-gray-100 text-gray-600' }
  return m[s] ?? 'bg-gray-100 text-gray-700'
}
</script>

<style scoped>
.filter-select {
  @apply w-full h-10 rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary;
}
</style>
