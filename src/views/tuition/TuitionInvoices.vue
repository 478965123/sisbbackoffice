<template>
  <div class="space-y-6">
    <div>
      <h2 class="text-xl font-semibold mb-1">Invoices &amp; Receipts</h2>
      <p class="text-sm text-gray-500">Manage invoices and receipts for tuition fees</p>
    </div>

    <!-- Tabs -->
    <div>
      <div class="flex border-b mb-6">
        <button
          v-for="tab in tabs"
          :key="tab.key"
          @click="activeTab = tab.key"
          :class="[
            'px-4 py-2 text-sm font-medium border-b-2 -mb-px transition-colors',
            activeTab === tab.key
              ? 'border-primary text-primary'
              : 'border-transparent text-gray-500 hover:text-gray-700'
          ]"
        >
          {{ tab.label }}
        </button>
      </div>

      <!-- ─── INVOICES TAB ─── -->
      <div v-if="activeTab === 'invoices'" class="space-y-6">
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
                  <input
                    v-model="invoiceSearch"
                    placeholder="Search by invoice no., student name, ID…"
                    class="w-full h-10 rounded-md border border-gray-300 pl-10 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
              </div>
              <div class="space-y-2">
                <label class="text-sm font-medium">Status</label>
                <select v-model="invoiceStatusFilter" class="filter-select">
                  <option value="all">All Statuses</option>
                  <option value="paid">Paid</option>
                  <option value="unpaid">Unpaid</option>
                  <option value="overdue">Overdue</option>
                  <option value="cancelled">Cancelled</option>
                  <option value="on_hold">On Hold</option>
                </select>
              </div>
              <div class="space-y-2">
                <label class="text-sm font-medium">Payment Type</label>
                <select v-model="invoiceTypeFilter" class="filter-select">
                  <option value="all">All Types</option>
                  <option value="yearly">Yearly</option>
                  <option value="termly">Termly</option>
                </select>
              </div>
            </div>
            <div class="flex justify-end gap-2">
              <button @click="clearInvoiceFilters" class="h-9 px-4 text-sm rounded-md border border-gray-300 hover:bg-gray-50 font-medium">Clear</button>
              <button @click="applyInvoiceFilters" class="h-9 px-4 text-sm rounded-md bg-primary text-white font-medium hover:bg-primary/90">Apply</button>
            </div>
          </div>
        </div>

        <!-- Invoice Table -->
        <div class="rounded-lg border bg-white shadow-sm overflow-hidden">
          <div class="flex justify-between items-center px-6 py-4 border-b">
            <span class="text-sm text-gray-500">{{ filteredInvoices.length }} invoices</span>
            <button @click="exportInvoices" class="inline-flex items-center gap-2 h-8 px-3 text-xs rounded-md border border-gray-300 hover:bg-gray-50">
              <Download class="w-3.5 h-3.5" />
              Export CSV
            </button>
          </div>
          <div class="overflow-x-auto">
            <table class="w-full text-sm">
              <thead class="bg-gray-50 border-b">
                <tr>
                  <th class="px-4 py-3 text-left font-medium text-gray-600">Invoice No.</th>
                  <th class="px-4 py-3 text-left font-medium text-gray-600">Student</th>
                  <th class="px-4 py-3 text-left font-medium text-gray-600">Grade</th>
                  <th class="px-4 py-3 text-left font-medium text-gray-600">Amount</th>
                  <th class="px-4 py-3 text-left font-medium text-gray-600">Type</th>
                  <th class="px-4 py-3 text-left font-medium text-gray-600">Due Date</th>
                  <th class="px-4 py-3 text-left font-medium text-gray-600">Status</th>
                  <th class="px-4 py-3 text-left font-medium text-gray-600">Email</th>
                  <th class="px-4 py-3 text-left font-medium text-gray-600">Actions</th>
                </tr>
              </thead>
              <tbody class="divide-y">
                <tr v-for="inv in paginatedInvoices" :key="inv.id" class="hover:bg-gray-50">
                  <td class="px-4 py-3 font-mono text-sm">{{ inv.invoiceNumber }}</td>
                  <td class="px-4 py-3">
                    <div class="font-medium">{{ inv.studentName }}</div>
                    <div class="text-xs text-gray-500">{{ inv.studentId }}</div>
                  </td>
                  <td class="px-4 py-3">
                    <span class="inline-flex items-center px-2 py-0.5 rounded text-xs bg-gray-100 text-gray-700">{{ inv.studentGrade }}</span>
                  </td>
                  <td class="px-4 py-3 font-medium">฿{{ inv.amount.toLocaleString() }}</td>
                  <td class="px-4 py-3">
                    <span class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium"
                      :class="inv.paymentType === 'yearly' ? 'bg-blue-100 text-blue-700' : 'border border-gray-300 text-gray-700'">
                      {{ inv.paymentType === 'yearly' ? 'Yearly' : 'Termly' }}
                    </span>
                  </td>
                  <td class="px-4 py-3 text-sm">{{ formatDate(inv.dueDate) }}</td>
                  <td class="px-4 py-3">
                    <span class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium" :class="statusClass(inv.status)">
                      {{ inv.status.replace('_', ' ').replace(/^\w/, c => c.toUpperCase()) }}
                    </span>
                  </td>
                  <td class="px-4 py-3">
                    <span class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium" :class="emailClass(inv.emailStatus)">
                      {{ inv.emailStatus }}
                    </span>
                  </td>
                  <td class="px-4 py-3">
                    <button @click="selectedInvoice = inv" class="inline-flex items-center justify-center h-7 w-7 rounded hover:bg-gray-100">
                      <Eye class="w-4 h-4" />
                    </button>
                  </td>
                </tr>
                <tr v-if="paginatedInvoices.length === 0">
                  <td colspan="9" class="px-4 py-8 text-center text-gray-500">No invoices found.</td>
                </tr>
              </tbody>
            </table>
          </div>
          <!-- Pagination -->
          <div class="flex justify-between items-center px-6 py-3 border-t text-sm text-gray-500">
            <span>{{ invoiceStartIdx + 1 }}–{{ Math.min(invoiceEndIdx, filteredInvoices.length) }} of {{ filteredInvoices.length }}</span>
            <div class="flex items-center gap-1">
              <button @click="invoicePage = Math.max(1, invoicePage - 1)" :disabled="invoicePage === 1"
                class="h-7 w-7 rounded border disabled:opacity-50 hover:bg-gray-50 flex items-center justify-center">
                <ChevronLeft class="w-4 h-4" />
              </button>
              <span>{{ invoicePage }} / {{ invoiceTotalPages }}</span>
              <button @click="invoicePage = Math.min(invoiceTotalPages, invoicePage + 1)" :disabled="invoicePage === invoiceTotalPages"
                class="h-7 w-7 rounded border disabled:opacity-50 hover:bg-gray-50 flex items-center justify-center">
                <ChevronRight class="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- ─── RECEIPTS TAB ─── -->
      <div v-if="activeTab === 'receipts'" class="space-y-6">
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
                  <input
                    v-model="receiptSearch"
                    placeholder="Search by receipt no., student name…"
                    class="w-full h-10 rounded-md border border-gray-300 pl-10 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
              </div>
              <div class="space-y-2">
                <label class="text-sm font-medium">Status</label>
                <select v-model="receiptStatusFilter" class="filter-select">
                  <option value="all">All Statuses</option>
                  <option value="paid">Paid</option>
                  <option value="unpaid">Unpaid</option>
                </select>
              </div>
              <div class="space-y-2">
                <label class="text-sm font-medium">Payment Channel</label>
                <select v-model="receiptChannelFilter" class="filter-select">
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
              <button @click="clearReceiptFilters" class="h-9 px-4 text-sm rounded-md border border-gray-300 hover:bg-gray-50 font-medium">Clear</button>
              <button @click="applyReceiptFilters" class="h-9 px-4 text-sm rounded-md bg-primary text-white font-medium hover:bg-primary/90">Apply</button>
            </div>
          </div>
        </div>

        <!-- Receipt Table -->
        <div class="rounded-lg border bg-white shadow-sm overflow-hidden">
          <div class="flex justify-between items-center px-6 py-4 border-b">
            <span class="text-sm text-gray-500">{{ filteredReceipts.length }} receipts</span>
            <button @click="exportReceipts" class="inline-flex items-center gap-2 h-8 px-3 text-xs rounded-md border border-gray-300 hover:bg-gray-50">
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
                  <th class="px-4 py-3 text-left font-medium text-gray-600">Grade</th>
                  <th class="px-4 py-3 text-left font-medium text-gray-600">Amount</th>
                  <th class="px-4 py-3 text-left font-medium text-gray-600">Channel</th>
                  <th class="px-4 py-3 text-left font-medium text-gray-600">Date</th>
                  <th class="px-4 py-3 text-left font-medium text-gray-600">D365</th>
                  <th class="px-4 py-3 text-left font-medium text-gray-600">Actions</th>
                </tr>
              </thead>
              <tbody class="divide-y">
                <tr v-for="rec in paginatedReceipts" :key="rec.id" class="hover:bg-gray-50">
                  <td class="px-4 py-3 font-mono text-sm">{{ rec.receiptNumber }}</td>
                  <td class="px-4 py-3">
                    <div class="font-medium">{{ rec.studentName }}</div>
                    <div class="text-xs text-gray-500">{{ rec.studentId }}</div>
                  </td>
                  <td class="px-4 py-3">
                    <span class="inline-flex items-center px-2 py-0.5 rounded text-xs bg-gray-100 text-gray-700">{{ rec.studentGrade }}</span>
                  </td>
                  <td class="px-4 py-3 font-medium">฿{{ rec.amount.toLocaleString() }}</td>
                  <td class="px-4 py-3 text-sm">{{ channelLabel(rec.paymentChannel) }}</td>
                  <td class="px-4 py-3 text-sm">{{ formatDate(rec.transactionDate) }}</td>
                  <td class="px-4 py-3">
                    <span class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium" :class="d365Class(rec.d365Status)">
                      {{ rec.d365Status.replace('_', ' ') }}
                    </span>
                  </td>
                  <td class="px-4 py-3">
                    <button @click="selectedReceipt = rec" class="inline-flex items-center justify-center h-7 w-7 rounded hover:bg-gray-100">
                      <Eye class="w-4 h-4" />
                    </button>
                  </td>
                </tr>
                <tr v-if="paginatedReceipts.length === 0">
                  <td colspan="8" class="px-4 py-8 text-center text-gray-500">No receipts found.</td>
                </tr>
              </tbody>
            </table>
          </div>
          <div class="flex justify-between items-center px-6 py-3 border-t text-sm text-gray-500">
            <span>{{ receiptStartIdx + 1 }}–{{ Math.min(receiptEndIdx, filteredReceipts.length) }} of {{ filteredReceipts.length }}</span>
            <div class="flex items-center gap-1">
              <button @click="receiptPage = Math.max(1, receiptPage - 1)" :disabled="receiptPage === 1"
                class="h-7 w-7 rounded border disabled:opacity-50 hover:bg-gray-50 flex items-center justify-center">
                <ChevronLeft class="w-4 h-4" />
              </button>
              <span>{{ receiptPage }} / {{ receiptTotalPages }}</span>
              <button @click="receiptPage = Math.min(receiptTotalPages, receiptPage + 1)" :disabled="receiptPage === receiptTotalPages"
                class="h-7 w-7 rounded border disabled:opacity-50 hover:bg-gray-50 flex items-center justify-center">
                <ChevronRight class="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Invoice Detail Dialog -->
    <div v-if="selectedInvoice" class="fixed inset-0 z-50 flex items-center justify-center">
      <div class="absolute inset-0 bg-black/50" @click="selectedInvoice = null"></div>
      <div class="relative bg-white rounded-lg shadow-xl w-full max-w-lg p-6 z-10 m-4">
        <button @click="selectedInvoice = null" class="absolute top-4 right-4 p-1 rounded hover:bg-gray-100">
          <X class="w-5 h-5 text-gray-400" />
        </button>
        <h3 class="text-lg font-semibold mb-4 flex items-center gap-2">
          <FileText class="w-5 h-5" />
          Invoice Details
          <span class="font-mono text-sm font-bold text-primary bg-primary/10 px-2 py-0.5 rounded">
            {{ selectedInvoice.invoiceNumber }}
          </span>
        </h3>
        <div class="space-y-3 text-sm">
          <div class="grid grid-cols-2 gap-3">
            <div><p class="text-gray-500">Student</p><p class="font-medium">{{ selectedInvoice.studentName }}</p></div>
            <div><p class="text-gray-500">Student ID</p><p class="font-mono">{{ selectedInvoice.studentId }}</p></div>
            <div><p class="text-gray-500">Grade</p><p>{{ selectedInvoice.studentGrade }} / {{ selectedInvoice.studentRoom }}</p></div>
            <div><p class="text-gray-500">Academic Year</p><p>{{ selectedInvoice.academicYear }}</p></div>
            <div><p class="text-gray-500">Amount</p><p class="font-semibold text-lg">฿{{ selectedInvoice.amount.toLocaleString() }}</p></div>
            <div>
              <p class="text-gray-500">Status</p>
              <span class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium" :class="statusClass(selectedInvoice.status)">
                {{ selectedInvoice.status.replace('_', ' ').replace(/^\w/, c => c.toUpperCase()) }}
              </span>
            </div>
            <div><p class="text-gray-500">Issue Date</p><p>{{ formatDate(selectedInvoice.issueDate) }}</p></div>
            <div><p class="text-gray-500">Due Date</p><p>{{ formatDate(selectedInvoice.dueDate) }}</p></div>
            <div><p class="text-gray-500">Payment Type</p><p class="capitalize">{{ selectedInvoice.paymentType }}</p></div>
            <div><p class="text-gray-500">Reminders Sent</p><p>{{ selectedInvoice.remindersSent }}</p></div>
          </div>
        </div>
      </div>
    </div>

    <!-- Receipt Detail Dialog -->
    <div v-if="selectedReceipt" class="fixed inset-0 z-50 flex items-center justify-center">
      <div class="absolute inset-0 bg-black/50" @click="selectedReceipt = null"></div>
      <div class="relative bg-white rounded-lg shadow-xl w-full max-w-lg p-6 z-10 m-4">
        <button @click="selectedReceipt = null" class="absolute top-4 right-4 p-1 rounded hover:bg-gray-100">
          <X class="w-5 h-5 text-gray-400" />
        </button>
        <h3 class="text-lg font-semibold mb-4 flex items-center gap-2">
          <Receipt class="w-5 h-5" />
          Receipt Details
          <span class="font-mono text-sm font-bold text-primary bg-primary/10 px-2 py-0.5 rounded">
            {{ selectedReceipt.receiptNumber }}
          </span>
        </h3>
        <div class="space-y-3 text-sm">
          <div class="grid grid-cols-2 gap-3">
            <div><p class="text-gray-500">Student</p><p class="font-medium">{{ selectedReceipt.studentName }}</p></div>
            <div><p class="text-gray-500">Student ID</p><p class="font-mono">{{ selectedReceipt.studentId }}</p></div>
            <div><p class="text-gray-500">Amount</p><p class="font-semibold text-lg">฿{{ selectedReceipt.amount.toLocaleString() }}</p></div>
            <div><p class="text-gray-500">Payment Channel</p><p>{{ channelLabel(selectedReceipt.paymentChannel) }}</p></div>
            <div><p class="text-gray-500">Transaction Date</p><p>{{ formatDate(selectedReceipt.transactionDate) }}</p></div>
            <div><p class="text-gray-500">Due Date</p><p>{{ formatDate(selectedReceipt.dueDate) }}</p></div>
            <div><p class="text-gray-500">Academic Year</p><p>{{ selectedReceipt.academicYear }}</p></div>
            <div>
              <p class="text-gray-500">D365 Status</p>
              <span class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium" :class="d365Class(selectedReceipt.d365Status)">
                {{ selectedReceipt.d365Status.replace('_', ' ') }}
              </span>
            </div>
          </div>
        </div>
        <div class="flex justify-end mt-4">
          <button class="inline-flex items-center gap-2 h-9 px-4 text-sm rounded-md border border-gray-300 hover:bg-gray-50 font-medium">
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
import { Search, Download, Filter, Eye, ChevronLeft, ChevronRight, X, FileText, Receipt } from 'lucide-vue-next'

// ─── TABS ─────────────────────────────────────────────────────────────────────
const tabs = [
  { key: 'invoices', label: 'Invoice' },
  { key: 'receipts', label: 'Receipts' }
]
const activeTab = ref('invoices')

// ─── TYPES ────────────────────────────────────────────────────────────────────
interface Invoice {
  id: string
  invoiceNumber: string
  studentName: string
  studentId: string
  studentGrade: string
  studentRoom: string
  schoolLevel: 'nk' | 'pri' | 'sf'
  amount: number
  dueDate: Date
  issueDate: Date
  status: 'paid' | 'unpaid' | 'cancelled' | 'overdue' | 'on_hold'
  academicYear: string
  term: string
  paymentType: 'yearly' | 'termly'
  emailStatus: 'completed' | 'pending' | 'failed'
  remindersSent: number
}

interface ReceiptRecord {
  id: string
  receiptNumber: string
  invoiceNumber: string
  studentName: string
  studentId: string
  studentGrade: string
  studentRoom: string
  schoolLevel: 'nk' | 'pri' | 'sf'
  academicYear: string
  amount: number
  paymentChannel: string
  transactionDate: Date
  dueDate: Date
  paymentType: 'yearly' | 'termly'
  term: string
  status: string
  emailStatus: 'completed' | 'pending' | 'failed'
  d365Status: 'synced' | 'pending' | 'failed' | 'not_synced'
  downloadCount: number
}

// ─── MOCK DATA ────────────────────────────────────────────────────────────────
const GRADES = ['G1', 'G2', 'G3', 'G4', 'G5', 'G6', 'G7', 'G8', 'G9', 'G10', 'G11', 'G12', 'KG 1', 'KG 2', 'KG 3']
const FIRST_NAMES = ['John', 'Sarah', 'Mike', 'Lisa', 'David', 'Emma', 'James', 'Sophia', 'William', 'Olivia']
const LAST_NAMES = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis']
const STATUSES: Invoice['status'][] = ['paid', 'unpaid', 'overdue', 'cancelled', 'on_hold']
const EMAIL_STATUSES: Invoice['emailStatus'][] = ['completed', 'pending', 'failed']
const CHANNELS = ['credit_card', 'qr_payment', 'counter_bank', 'wechat_pay', 'alipay']
const D365_STATUSES: ReceiptRecord['d365Status'][] = ['synced', 'pending', 'failed', 'not_synced']

function generateInvoices(): Invoice[] {
  return Array.from({ length: 80 }, (_, i) => {
    const due = new Date(2026, (i % 12), 15)
    return {
      id: String(i + 1),
      invoiceNumber: `INV-2025-${String(i + 1001).padStart(6, '0')}`,
      studentName: `${FIRST_NAMES[i % FIRST_NAMES.length]} ${LAST_NAMES[i % LAST_NAMES.length]}`,
      studentId: `ST${String(i + 1001).padStart(6, '0')}`,
      studentGrade: GRADES[i % GRADES.length],
      studentRoom: ['A', 'B', 'C'][i % 3],
      schoolLevel: (['nk', 'pri', 'sf'] as const)[i % 3],
      amount: i % 3 === 0 ? 125000 : 42000,
      dueDate: due,
      issueDate: new Date(due.getTime() - 30 * 24 * 60 * 60 * 1000),
      status: STATUSES[i % STATUSES.length],
      academicYear: '2025/2026',
      term: i % 3 === 0 ? 'Full Year' : `Term ${1 + (i % 3)}`,
      paymentType: i % 3 === 0 ? 'yearly' : 'termly',
      emailStatus: EMAIL_STATUSES[i % EMAIL_STATUSES.length],
      remindersSent: i % 4
    }
  })
}

function generateReceipts(): ReceiptRecord[] {
  return Array.from({ length: 60 }, (_, i) => ({
    id: String(i + 1),
    receiptNumber: `REC-2025-${String(i + 2001).padStart(6, '0')}`,
    invoiceNumber: `INV-2025-${String(i + 1001).padStart(6, '0')}`,
    studentName: `${FIRST_NAMES[i % FIRST_NAMES.length]} ${LAST_NAMES[(i + 1) % LAST_NAMES.length]}`,
    studentId: `ST${String(i + 2001).padStart(6, '0')}`,
    studentGrade: GRADES[i % GRADES.length],
    studentRoom: ['A', 'B'][i % 2],
    schoolLevel: (['nk', 'pri', 'sf'] as const)[i % 3],
    academicYear: '2025/2026',
    amount: i % 2 === 0 ? 125000 : 42000,
    paymentChannel: CHANNELS[i % CHANNELS.length],
    transactionDate: new Date(2025, 8 + (i % 4), 1 + (i * 3 % 28)),
    dueDate: new Date(2025, 9 + (i % 4), 15),
    paymentType: i % 2 === 0 ? 'yearly' : 'termly',
    term: i % 2 === 0 ? 'Full Year' : `Term ${1 + (i % 3)}`,
    status: i % 5 === 2 ? 'unpaid' : 'paid',
    emailStatus: EMAIL_STATUSES[i % EMAIL_STATUSES.length],
    d365Status: D365_STATUSES[i % D365_STATUSES.length],
    downloadCount: i % 3
  }))
}

const allInvoices = generateInvoices()
const allReceipts = generateReceipts()

// ─── INVOICE FILTER STATE ─────────────────────────────────────────────────────
const invoiceSearch = ref('')
const invoiceStatusFilter = ref('all')
const invoiceTypeFilter = ref('all')
const filteredInvoices = ref<Invoice[]>(allInvoices)
const invoicePage = ref(1)
const INVOICE_PER_PAGE = 10
const selectedInvoice = ref<Invoice | null>(null)

const invoiceTotalPages = computed(() => Math.ceil(filteredInvoices.value.length / INVOICE_PER_PAGE))
const invoiceStartIdx = computed(() => (invoicePage.value - 1) * INVOICE_PER_PAGE)
const invoiceEndIdx = computed(() => invoiceStartIdx.value + INVOICE_PER_PAGE)
const paginatedInvoices = computed(() => filteredInvoices.value.slice(invoiceStartIdx.value, invoiceEndIdx.value))

function applyInvoiceFilters() {
  let result = allInvoices
  if (invoiceSearch.value) {
    const s = invoiceSearch.value.toLowerCase()
    result = result.filter(inv =>
      inv.invoiceNumber.toLowerCase().includes(s) ||
      inv.studentName.toLowerCase().includes(s) ||
      inv.studentId.toLowerCase().includes(s)
    )
  }
  if (invoiceStatusFilter.value !== 'all') result = result.filter(inv => inv.status === invoiceStatusFilter.value)
  if (invoiceTypeFilter.value !== 'all') result = result.filter(inv => inv.paymentType === invoiceTypeFilter.value)
  filteredInvoices.value = result
  invoicePage.value = 1
}

function clearInvoiceFilters() {
  invoiceSearch.value = ''
  invoiceStatusFilter.value = 'all'
  invoiceTypeFilter.value = 'all'
  filteredInvoices.value = allInvoices
  invoicePage.value = 1
}

function exportInvoices() {
  toast.success(`Exported ${filteredInvoices.value.length} invoices`)
}

// ─── RECEIPT FILTER STATE ─────────────────────────────────────────────────────
const receiptSearch = ref('')
const receiptStatusFilter = ref('all')
const receiptChannelFilter = ref('all')
const filteredReceipts = ref<ReceiptRecord[]>(allReceipts)
const receiptPage = ref(1)
const RECEIPT_PER_PAGE = 10
const selectedReceipt = ref<ReceiptRecord | null>(null)

const receiptTotalPages = computed(() => Math.ceil(filteredReceipts.value.length / RECEIPT_PER_PAGE))
const receiptStartIdx = computed(() => (receiptPage.value - 1) * RECEIPT_PER_PAGE)
const receiptEndIdx = computed(() => receiptStartIdx.value + RECEIPT_PER_PAGE)
const paginatedReceipts = computed(() => filteredReceipts.value.slice(receiptStartIdx.value, receiptEndIdx.value))

function applyReceiptFilters() {
  let result = allReceipts
  if (receiptSearch.value) {
    const s = receiptSearch.value.toLowerCase()
    result = result.filter(r =>
      r.receiptNumber.toLowerCase().includes(s) ||
      r.studentName.toLowerCase().includes(s) ||
      r.studentId.toLowerCase().includes(s)
    )
  }
  if (receiptStatusFilter.value !== 'all') result = result.filter(r => r.status === receiptStatusFilter.value)
  if (receiptChannelFilter.value !== 'all') result = result.filter(r => r.paymentChannel === receiptChannelFilter.value)
  filteredReceipts.value = result
  receiptPage.value = 1
}

function clearReceiptFilters() {
  receiptSearch.value = ''
  receiptStatusFilter.value = 'all'
  receiptChannelFilter.value = 'all'
  filteredReceipts.value = allReceipts
  receiptPage.value = 1
}

function exportReceipts() {
  toast.success(`Exported ${filteredReceipts.value.length} receipts`)
}

// ─── HELPERS ─────────────────────────────────────────────────────────────────
function formatDate(d: Date): string {
  return format(d, 'MMM dd, yyyy')
}

function channelLabel(ch: string): string {
  const m: Record<string, string> = {
    credit_card: 'Credit Card',
    qr_payment: 'Prompt Pay',
    counter_bank: 'Bank Counter',
    wechat_pay: 'WeChat Pay',
    alipay: 'Alipay'
  }
  return m[ch] ?? ch
}

function statusClass(status: string): string {
  const m: Record<string, string> = {
    paid: 'bg-green-100 text-green-700',
    unpaid: 'bg-yellow-100 text-yellow-700',
    overdue: 'bg-red-100 text-red-700',
    cancelled: 'bg-gray-100 text-gray-600',
    on_hold: 'bg-orange-100 text-orange-700'
  }
  return m[status] ?? 'bg-gray-100 text-gray-700'
}

function emailClass(status: string): string {
  const m: Record<string, string> = {
    completed: 'bg-green-100 text-green-700',
    pending: 'bg-yellow-100 text-yellow-700',
    failed: 'bg-red-100 text-red-700'
  }
  return m[status] ?? 'bg-gray-100 text-gray-700'
}

function d365Class(status: string): string {
  const m: Record<string, string> = {
    synced: 'bg-green-100 text-green-700',
    pending: 'bg-yellow-100 text-yellow-700',
    failed: 'bg-red-100 text-red-700',
    not_synced: 'bg-gray-100 text-gray-600'
  }
  return m[status] ?? 'bg-gray-100 text-gray-700'
}
</script>

<style scoped>
.filter-select {
  @apply w-full h-10 rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary;
}
</style>
