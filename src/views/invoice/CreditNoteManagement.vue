<template>
  <div class="space-y-6">
    <div>
      <h2 class="text-xl font-semibold">Credit Note Management</h2>
      <p class="text-sm text-gray-500">Manage credit notes linked to student invoices</p>
    </div>

    <!-- Summary Cards -->
    <div class="grid gap-4 md:grid-cols-4">
      <div class="rounded-lg border bg-white shadow-sm p-4">
        <div class="flex items-center justify-between pb-2">
          <p class="text-sm font-medium text-gray-600">Total</p>
          <FileText class="w-4 h-4 text-gray-400" />
        </div>
        <div class="text-2xl font-bold">{{ creditNotes.length }}</div>
        <p class="text-xs text-gray-500">All credit notes</p>
      </div>
      <div class="rounded-lg border bg-white shadow-sm p-4">
        <div class="flex items-center justify-between pb-2">
          <p class="text-sm font-medium text-gray-600">Available</p>
          <CheckCircle class="w-4 h-4 text-blue-600" />
        </div>
        <div class="text-2xl font-bold text-blue-600">{{ availableCount }}</div>
        <p class="text-xs text-gray-500">Ready to use</p>
      </div>
      <div class="rounded-lg border bg-white shadow-sm p-4">
        <div class="flex items-center justify-between pb-2">
          <p class="text-sm font-medium text-gray-600">Applied</p>
          <CheckCircle class="w-4 h-4 text-green-600" />
        </div>
        <div class="text-2xl font-bold text-green-600">{{ appliedCount }}</div>
        <p class="text-xs text-gray-500">Used against invoices</p>
      </div>
      <div class="rounded-lg border bg-white shadow-sm p-4">
        <div class="flex items-center justify-between pb-2">
          <p class="text-sm font-medium text-gray-600">Total Amount</p>
          <Coins class="w-4 h-4 text-gray-400" />
        </div>
        <div class="text-2xl font-bold">฿{{ totalAmount.toLocaleString() }}</div>
        <p class="text-xs text-gray-500">Available credit value</p>
      </div>
    </div>

    <!-- Filters -->
    <div class="rounded-lg border bg-white shadow-sm p-4">
      <div class="grid gap-3 md:grid-cols-4">
        <div class="relative">
          <Search class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input v-model="staged.search" placeholder="Search by CN#, student, or invoice..." class="w-full border rounded-md pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-gray-300" />
        </div>
        <select v-model="staged.status" class="border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-gray-300">
          <option value="">All Status</option>
          <option value="available">Available</option>
          <option value="applied">Applied</option>
          <option value="cancelled">Cancelled</option>
        </select>
        <select v-model="staged.grade" class="border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-gray-300">
          <option value="">All Grades</option>
          <option v-for="g in uniqueGrades" :key="g" :value="g">{{ g }}</option>
        </select>
        <div class="flex gap-2">
          <button @click="clearFilters" class="flex-1 px-3 py-2 text-sm border rounded-md hover:bg-gray-50">Clear All</button>
          <button @click="applyFilters" class="flex-1 px-3 py-2 text-sm bg-gray-900 text-white rounded-md hover:bg-gray-800">Apply</button>
        </div>
      </div>
    </div>

    <!-- Table -->
    <div class="rounded-lg border bg-white shadow-sm overflow-hidden">
      <table class="w-full text-sm">
        <thead class="bg-gray-50 border-b">
          <tr>
            <th class="text-left px-4 py-3 font-medium text-gray-600">CN Number</th>
            <th class="text-left px-4 py-3 font-medium text-gray-600">Invoice Ref</th>
            <th class="text-left px-4 py-3 font-medium text-gray-600">Student</th>
            <th class="text-left px-4 py-3 font-medium text-gray-600">Grade</th>
            <th class="text-left px-4 py-3 font-medium text-gray-600">Credit Amount</th>
            <th class="text-left px-4 py-3 font-medium text-gray-600">Status</th>
            <th class="text-left px-4 py-3 font-medium text-gray-600">Issue Date</th>
            <th class="text-left px-4 py-3 font-medium text-gray-600">Actions</th>
          </tr>
        </thead>
        <tbody class="divide-y">
          <tr v-for="cn in paginated" :key="cn.id" class="hover:bg-gray-50">
            <td class="px-4 py-3 font-mono text-xs font-medium">{{ cn.creditNoteNumber }}</td>
            <td class="px-4 py-3 font-mono text-xs text-gray-500">{{ cn.invoiceNumber }}</td>
            <td class="px-4 py-3">
              <div class="font-medium">{{ cn.studentName }}</div>
              <div class="text-xs text-gray-500">{{ cn.studentId }}</div>
            </td>
            <td class="px-4 py-3 text-gray-600">{{ cn.studentGrade }}</td>
            <td class="px-4 py-3 font-medium text-red-600">-฿{{ cn.creditAmount.toLocaleString() }}</td>
            <td class="px-4 py-3">
              <span class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium" :class="statusBadgeClass(cn.status)">
                {{ cn.status.charAt(0).toUpperCase() + cn.status.slice(1) }}
              </span>
            </td>
            <td class="px-4 py-3 text-gray-600 text-xs">{{ formatDate(cn.issueDate) }}</td>
            <td class="px-4 py-3">
              <div class="flex gap-1">
                <button @click="openView(cn)" class="p-1.5 rounded hover:bg-gray-100 text-gray-600" title="View Details">
                  <Eye class="w-4 h-4" />
                </button>
                <button @click="openEmail(cn)" class="p-1.5 rounded hover:bg-gray-100 text-blue-600" title="Send Email">
                  <Send class="w-4 h-4" />
                </button>
              </div>
            </td>
          </tr>
          <tr v-if="paginated.length === 0">
            <td colspan="8" class="px-4 py-8 text-center text-gray-400">No credit notes found</td>
          </tr>
        </tbody>
      </table>
      <!-- Pagination -->
      <div class="flex items-center justify-between px-4 py-3 border-t">
        <p class="text-xs text-gray-500">Showing {{ filtered.length === 0 ? 0 : startIdx + 1 }}–{{ Math.min(endIdx, filtered.length) }} of {{ filtered.length }}</p>
        <div v-if="totalPages > 1" class="flex items-center gap-1">
          <button @click="page > 1 && page--" :disabled="page === 1" class="p-1 rounded border disabled:opacity-40 hover:bg-gray-50">
            <ChevronLeft class="w-4 h-4" />
          </button>
          <span class="px-2 text-sm">{{ page }} / {{ totalPages }}</span>
          <button @click="page < totalPages && page++" :disabled="page === totalPages" class="p-1 rounded border disabled:opacity-40 hover:bg-gray-50">
            <ChevronRight class="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>

    <!-- View Detail Dialog -->
    <div v-if="viewDialog" class="fixed inset-0 z-50 flex items-center justify-center">
      <div class="absolute inset-0 bg-black/50" @click="viewDialog = false" />
      <div class="relative bg-white rounded-lg shadow-xl w-full max-w-lg mx-4 z-10">
        <div class="flex items-center justify-between p-6 border-b">
          <h3 class="text-lg font-semibold flex items-center gap-2">
            <FileText class="w-5 h-5" />
            Credit Note Details
          </h3>
          <button @click="viewDialog = false" class="text-gray-400 hover:text-gray-600">
            <X class="w-5 h-5" />
          </button>
        </div>
        <div v-if="selectedCN" class="p-6 space-y-4 text-sm">
          <!-- Hero -->
          <div class="bg-gray-50 rounded-lg p-4 text-center">
            <div class="text-xs text-gray-500 mb-1">Credit Note</div>
            <div class="text-2xl font-bold text-red-600">-฿{{ selectedCN.creditAmount.toLocaleString() }}</div>
            <div class="font-mono text-sm text-gray-600 mt-1">{{ selectedCN.creditNoteNumber }}</div>
            <span class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium mt-2" :class="statusBadgeClass(selectedCN.status)">
              {{ selectedCN.status.charAt(0).toUpperCase() + selectedCN.status.slice(1) }}
            </span>
          </div>
          <!-- Details grid -->
          <div class="divide-y">
            <div class="flex justify-between py-2">
              <span class="text-gray-500">Invoice Reference</span>
              <span class="font-mono text-xs">{{ selectedCN.invoiceNumber }}</span>
            </div>
            <div class="flex justify-between py-2">
              <span class="text-gray-500">Student</span>
              <span class="font-medium">{{ selectedCN.studentName }}</span>
            </div>
            <div class="flex justify-between py-2">
              <span class="text-gray-500">Student ID</span>
              <span class="text-gray-600">{{ selectedCN.studentId }}</span>
            </div>
            <div class="flex justify-between py-2">
              <span class="text-gray-500">Grade</span>
              <span class="text-gray-600">{{ selectedCN.studentGrade }}</span>
            </div>
            <div class="flex justify-between py-2">
              <span class="text-gray-500">Parent</span>
              <span class="text-gray-600">{{ selectedCN.parentName }}</span>
            </div>
            <div class="flex justify-between py-2">
              <span class="text-gray-500">Original Amount</span>
              <span class="text-gray-600">฿{{ selectedCN.originalAmount.toLocaleString() }}</span>
            </div>
            <div class="flex justify-between py-2">
              <span class="text-gray-500">Issued By</span>
              <span class="text-gray-600">{{ selectedCN.issuedBy }}</span>
            </div>
            <div v-if="selectedCN.approvedBy" class="flex justify-between py-2">
              <span class="text-gray-500">Approved By</span>
              <span class="text-gray-600">{{ selectedCN.approvedBy }}</span>
            </div>
            <div class="flex justify-between py-2">
              <span class="text-gray-500">Issue Date</span>
              <span class="text-gray-600">{{ formatDate(selectedCN.issueDate) }}</span>
            </div>
            <div v-if="selectedCN.appliedDate" class="flex justify-between py-2">
              <span class="text-gray-500">Applied Date</span>
              <span class="text-gray-600">{{ formatDate(selectedCN.appliedDate) }}</span>
            </div>
          </div>
          <div>
            <p class="text-gray-500 mb-1">Reason</p>
            <p class="text-gray-700 bg-gray-50 rounded p-3">{{ selectedCN.reason }}</p>
          </div>
          <div v-if="selectedCN.notes">
            <p class="text-gray-500 mb-1">Notes</p>
            <p class="text-gray-700 bg-gray-50 rounded p-3">{{ selectedCN.notes }}</p>
          </div>
        </div>
        <div class="flex justify-end gap-2 px-6 py-4 border-t">
          <button @click="viewDialog = false" class="px-4 py-2 text-sm border rounded-md hover:bg-gray-50">Close</button>
          <button @click="() => { viewDialog = false; openEmail(selectedCN!) }" class="flex items-center gap-2 px-4 py-2 text-sm bg-gray-900 text-white rounded-md hover:bg-gray-800">
            <Send class="w-4 h-4" />
            Send Email
          </button>
        </div>
      </div>
    </div>

    <!-- Email Template Dialog -->
    <div v-if="emailDialog" class="fixed inset-0 z-50 flex items-center justify-center">
      <div class="absolute inset-0 bg-black/50" @click="emailDialog = false" />
      <div class="relative bg-white rounded-lg shadow-xl w-full max-w-2xl mx-4 z-10 max-h-[90vh] overflow-y-auto">
        <div class="flex items-center justify-between p-6 border-b">
          <h3 class="text-lg font-semibold flex items-center gap-2">
            <Send class="w-5 h-5" />
            Send Credit Note Email
          </h3>
          <button @click="emailDialog = false" class="text-gray-400 hover:text-gray-600">
            <X class="w-5 h-5" />
          </button>
        </div>
        <div v-if="selectedCN" class="p-6 space-y-4 text-sm">
          <div class="bg-blue-50 border border-blue-200 rounded-lg p-3 text-blue-700 text-xs">
            Sending to: <strong>{{ selectedCN.parentName }}</strong> — credit note <strong>{{ selectedCN.creditNoteNumber }}</strong> for <strong>-฿{{ selectedCN.creditAmount.toLocaleString() }}</strong>
          </div>
          <div class="space-y-1">
            <label class="text-sm font-medium">Subject</label>
            <input v-model="emailForm.subject" class="w-full border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-gray-300" />
          </div>
          <div class="space-y-1">
            <label class="text-sm font-medium">Message Template</label>
            <textarea v-model="emailForm.body" rows="8" class="w-full border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-gray-300 font-mono resize-none" />
          </div>
          <div class="space-y-1">
            <label class="text-sm font-medium text-gray-500">Preview</label>
            <div class="border rounded-lg p-4 bg-gray-50 text-gray-700 whitespace-pre-wrap text-xs leading-relaxed">{{ renderedPreview }}</div>
          </div>
        </div>
        <div class="flex justify-end gap-2 px-6 py-4 border-t">
          <button @click="emailDialog = false" class="px-4 py-2 text-sm border rounded-md hover:bg-gray-50">Cancel</button>
          <button @click="handleSendEmail" class="flex items-center gap-2 px-4 py-2 text-sm bg-gray-900 text-white rounded-md hover:bg-gray-800">
            <Send class="w-4 h-4" />
            Send Email
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { FileText, CheckCircle, Coins, Search, Eye, Send, X, ChevronLeft, ChevronRight } from 'lucide-vue-next'
import { toast } from 'vue-sonner'

interface CreditNote {
  id: string
  creditNoteNumber: string
  invoiceNumber: string
  studentName: string
  studentId: string
  studentGrade: string
  parentName: string
  originalAmount: number
  creditAmount: number
  reason: string
  status: 'available' | 'applied' | 'cancelled'
  issueDate: Date
  appliedDate?: Date
  amount: number
  relatedInvoice: string
  issuedBy: string
  approvedBy?: string
  notes: string
}

const creditNotes = ref<CreditNote[]>([
  { id: '1', creditNoteNumber: 'CN-2025-001234', invoiceNumber: 'INV-2025-001234', studentName: 'Yichen Wang', studentId: 'ST001234', studentGrade: 'Grade 3', parentName: 'Wei Wang', originalAmount: 80000, creditAmount: 20000, reason: 'Partial refund due to early withdrawal from swimming program', status: 'available', issueDate: new Date('2025-08-25'), amount: 20000, relatedInvoice: 'INV-2025-001234', issuedBy: 'Finance Team', notes: 'Student withdrew after 2 weeks of the term' },
  { id: '2', creditNoteNumber: 'CN-2025-001235', invoiceNumber: 'INV-2025-001235', studentName: 'Mingyu Zhang', studentId: 'ST001235', studentGrade: 'Grade 5', parentName: 'Haoran Zhang', originalAmount: 42000, creditAmount: 5000, reason: 'Additional sibling discount for multiple activity enrollment', status: 'applied', issueDate: new Date('2025-08-16'), appliedDate: new Date('2025-08-22'), amount: 5000, relatedInvoice: 'INV-2025-001235', issuedBy: 'Admin Office', approvedBy: 'Principal', notes: 'Family discount per school policy' },
  { id: '3', creditNoteNumber: 'CN-2025-001236', invoiceNumber: 'INV-2025-001236', studentName: 'Ploy Sriprasert', studentId: 'ST001236', studentGrade: 'Grade 4', parentName: 'Siriporn Sriprasert', originalAmount: 80000, creditAmount: 80000, reason: 'Course cancellation - Advanced Physics class discontinued', status: 'available', issueDate: new Date('2025-08-12'), amount: 80000, relatedInvoice: 'INV-2025-001236', issuedBy: 'Academic Office', notes: 'Course cancelled due to insufficient enrollment' },
  { id: '4', creditNoteNumber: 'CN-2025-001237', invoiceNumber: 'INV-2025-001237', studentName: 'Jiahao Li', studentId: 'ST001237', studentGrade: 'Grade 6', parentName: 'Xinyi Li', originalAmount: 35000, creditAmount: 5000, reason: 'Billing adjustment for incorrect music lesson fee', status: 'available', issueDate: new Date('2025-08-14'), amount: 5000, relatedInvoice: 'INV-2025-001237', issuedBy: 'Finance Team', notes: 'Correction for overcharged lesson fee' },
  { id: '5', creditNoteNumber: 'CN-2025-001238', invoiceNumber: 'INV-2025-001238', studentName: 'Nattapong Chaiyaphum', studentId: 'ST001238', studentGrade: 'Grade 2', parentName: 'Somchai Chaiyaphum', originalAmount: 80000, creditAmount: 15000, reason: 'Partial refund for unused trip accommodation', status: 'applied', issueDate: new Date('2025-08-02'), appliedDate: new Date('2025-08-05'), amount: 15000, relatedInvoice: 'INV-2025-001238', issuedBy: 'Finance Team', approvedBy: 'Finance Manager', notes: 'Hotel rebate passed to student' },
  { id: '6', creditNoteNumber: 'CN-2025-001239', invoiceNumber: 'INV-2025-001239', studentName: 'Zihan Huang', studentId: 'ST001239', studentGrade: 'Grade 4', parentName: 'Liwei Huang', originalAmount: 60000, creditAmount: 8000, reason: 'Adjustment for equipment damage deposit return', status: 'available', issueDate: new Date('2025-08-20'), amount: 8000, relatedInvoice: 'INV-2025-001239', issuedBy: 'Finance Team', notes: 'Deposit refund after equipment inspection' },
  { id: '7', creditNoteNumber: 'CN-2025-001240', invoiceNumber: 'INV-2025-001240', studentName: 'Kaimook Tangsiri', studentId: 'ST001240', studentGrade: 'Grade 5', parentName: 'Pranee Tangsiri', originalAmount: 42000, creditAmount: 10000, reason: 'Partial refund for reduced session count', status: 'available', issueDate: new Date('2025-08-15'), amount: 10000, relatedInvoice: 'INV-2025-001240', issuedBy: 'Admin Office', notes: 'Art program reduced from 20 to 16 sessions' },
  { id: '8', creditNoteNumber: 'CN-2025-001241', invoiceNumber: 'INV-2025-001241', studentName: 'Tianyu Wu', studentId: 'ST001241', studentGrade: 'Grade 3', parentName: 'Jing Wu', originalAmount: 45000, creditAmount: 4500, reason: 'Early registration discount 10%', status: 'applied', issueDate: new Date('2025-08-23'), appliedDate: new Date('2025-08-24'), amount: 4500, relatedInvoice: 'INV-2025-001241', issuedBy: 'Admin Office', approvedBy: 'Principal', notes: 'Early-bird trip registration discount' },
  { id: '9', creditNoteNumber: 'CN-2025-001242', invoiceNumber: 'INV-2025-001244', studentName: 'Yuki Nakamura', studentId: 'ST001244', studentGrade: 'Grade 5', parentName: 'Kenji Nakamura', originalAmount: 45000, creditAmount: 12000, reason: 'Refund for missed trip sessions due to illness', status: 'applied', issueDate: new Date('2025-08-03'), appliedDate: new Date('2025-08-08'), amount: 12000, relatedInvoice: 'INV-2025-001244', issuedBy: 'Finance Team', approvedBy: 'Finance Manager', notes: 'Medical absence refund per policy' },
  { id: '10', creditNoteNumber: 'CN-2025-001243', invoiceNumber: 'INV-2025-001245', studentName: 'Pim Viriyakul', studentId: 'ST001245', studentGrade: 'Grade 3', parentName: 'Napha Viriyakul', originalAmount: 50000, creditAmount: 7500, reason: 'Billing correction for duplicate charge', status: 'available', issueDate: new Date('2025-08-28'), amount: 7500, relatedInvoice: 'INV-2025-001245', issuedBy: 'Finance Team', notes: 'System billing error corrected' },
  { id: '11', creditNoteNumber: 'CN-2025-001244', invoiceNumber: 'INV-2025-001247', studentName: 'Somying Rattanakul', studentId: 'ST001247', studentGrade: 'Grade 5', parentName: 'Wanchai Rattanakul', originalAmount: 60000, creditAmount: 18000, reason: 'Partial refund for withdrawn football training', status: 'applied', issueDate: new Date('2025-07-28'), appliedDate: new Date('2025-07-30'), amount: 18000, relatedInvoice: 'INV-2025-001247', issuedBy: 'Finance Team', approvedBy: 'Finance Manager', notes: 'Student transferred to different ECA' },
  { id: '12', creditNoteNumber: 'CN-2025-001245', invoiceNumber: 'INV-2025-001248', studentName: 'Bowen Zhang', studentId: 'ST001248', studentGrade: 'Grade 6', parentName: 'Fang Zhang', originalAmount: 35000, creditAmount: 3500, reason: 'Price correction for updated music lesson rate', status: 'available', issueDate: new Date('2025-07-18'), amount: 3500, relatedInvoice: 'INV-2025-001248', issuedBy: 'Finance Team', notes: 'Rate adjustment pending approval' },
  { id: '13', creditNoteNumber: 'CN-2025-001246', invoiceNumber: 'INV-2025-001252', studentName: 'Ploy Sriprasert', studentId: 'ST001236', studentGrade: 'Grade 4', parentName: 'Siriporn Sriprasert', originalAmount: 55000, creditAmount: 55000, reason: 'Full cancellation credit for cancelled Ayutthaya trip', status: 'available', issueDate: new Date('2025-06-05'), amount: 55000, relatedInvoice: 'INV-2025-001252', issuedBy: 'Finance Team', approvedBy: 'Finance Manager', notes: 'Trip cancelled — full credit issued' },
  { id: '14', creditNoteNumber: 'CN-2025-001247', invoiceNumber: 'INV-2025-001255', studentName: 'Tianyu Wu', studentId: 'ST001241', studentGrade: 'Grade 3', parentName: 'Jing Wu', originalAmount: 80000, creditAmount: 20000, reason: 'Refund for reduced Term 2 swimming sessions', status: 'available', issueDate: new Date('2025-09-08'), amount: 20000, relatedInvoice: 'INV-2025-001255', issuedBy: 'Finance Team', notes: 'Pool maintenance reduced session count' },
  { id: '15', creditNoteNumber: 'CN-2025-001248', invoiceNumber: 'INV-2025-001257', studentName: 'Somying Rattanakul', studentId: 'ST001247', studentGrade: 'Grade 5', parentName: 'Wanchai Rattanakul', originalAmount: 15000, creditAmount: 15000, reason: 'Cancellation credit voided — refund processed separately', status: 'cancelled', issueDate: new Date('2025-05-18'), amount: 15000, relatedInvoice: 'INV-2025-001257', issuedBy: 'Admin Office', notes: 'Credit note superseded by direct bank transfer refund' },
])

const staged = ref({ search: '', status: '', grade: '' })
const appliedFilters = ref({ search: '', status: '', grade: '' })

const PER_PAGE = 10
const page = ref(1)

const uniqueGrades = computed(() => [...new Set(creditNotes.value.map(cn => cn.studentGrade))].sort())

const filtered = computed(() => {
  return creditNotes.value.filter(cn => {
    if (appliedFilters.value.search) {
      const q = appliedFilters.value.search.toLowerCase()
      if (!cn.creditNoteNumber.toLowerCase().includes(q) && !cn.studentName.toLowerCase().includes(q) && !cn.invoiceNumber.toLowerCase().includes(q)) return false
    }
    if (appliedFilters.value.status && cn.status !== appliedFilters.value.status) return false
    if (appliedFilters.value.grade && cn.studentGrade !== appliedFilters.value.grade) return false
    return true
  })
})

const totalPages = computed(() => Math.max(1, Math.ceil(filtered.value.length / PER_PAGE)))
const startIdx = computed(() => (page.value - 1) * PER_PAGE)
const endIdx = computed(() => startIdx.value + PER_PAGE)
const paginated = computed(() => filtered.value.slice(startIdx.value, endIdx.value))

const availableCount = computed(() => creditNotes.value.filter(cn => cn.status === 'available').length)
const appliedCount = computed(() => creditNotes.value.filter(cn => cn.status === 'applied').length)
const totalAmount = computed(() => creditNotes.value.filter(cn => cn.status === 'available').reduce((s, cn) => s + cn.creditAmount, 0))

function applyFilters() { appliedFilters.value = { ...staged.value }; page.value = 1 }
function clearFilters() { staged.value = { search: '', status: '', grade: '' }; appliedFilters.value = { search: '', status: '', grade: '' }; page.value = 1 }

function formatDate(d: Date) {
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
}

function statusBadgeClass(status: string) {
  const map: Record<string, string> = { available: 'bg-blue-100 text-blue-700', applied: 'bg-green-100 text-green-700', cancelled: 'bg-red-100 text-red-700' }
  return map[status] ?? 'bg-gray-100 text-gray-700'
}

// View Dialog
const viewDialog = ref(false)
const selectedCN = ref<CreditNote | null>(null)
function openView(cn: CreditNote) { selectedCN.value = cn; viewDialog.value = true }

// Email Dialog
const emailDialog = ref(false)
const emailForm = ref({ subject: '', body: '' })

function openEmail(cn: CreditNote) {
  selectedCN.value = cn
  emailForm.value.subject = `Credit Note ${cn.creditNoteNumber} - ${cn.studentName}`
  emailForm.value.body = `Dear ${cn.parentName},\n\nWe are writing to inform you of a credit note issued for your child ${cn.studentName}.\n\nCredit Note No.: ${cn.creditNoteNumber}\nOriginal Invoice: ${cn.invoiceNumber}\nCredit Amount: -฿${cn.creditAmount.toLocaleString()}\nIssue Date: ${formatDate(cn.issueDate)}\n\nReason: ${cn.reason}\n\nPlease contact the Finance office if you have any questions.\n\nSincerely,\nSISB Finance Team`
  emailDialog.value = true
}

const renderedPreview = computed(() => {
  if (!selectedCN.value) return ''
  return emailForm.value.body
    .replace(/\{studentName\}/g, selectedCN.value.studentName)
    .replace(/\{parentName\}/g, selectedCN.value.parentName)
    .replace(/\{creditNoteNumber\}/g, selectedCN.value.creditNoteNumber)
    .replace(/\{creditAmount\}/g, `฿${selectedCN.value.creditAmount.toLocaleString()}`)
})

function handleSendEmail() {
  toast.success(`Credit note email sent to ${selectedCN.value?.parentName}`)
  emailDialog.value = false
}
</script>
