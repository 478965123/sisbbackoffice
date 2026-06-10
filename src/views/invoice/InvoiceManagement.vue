<template>
  <div class="space-y-6">
    <div class="flex items-start justify-between">
      <div>
        <h2 class="text-xl font-semibold">Invoice Management</h2>
        <p class="text-sm text-gray-500">Manage student invoices across all activity categories</p>
      </div>
      <button @click="openCreate" class="flex items-center gap-2 px-4 py-2 text-sm bg-gray-900 text-white rounded-md hover:bg-gray-800">
        <Plus class="w-4 h-4" />
        Create Invoice
      </button>
    </div>

    <!-- Summary Cards -->
    <div class="grid gap-4 md:grid-cols-5">
      <div class="rounded-lg border bg-white shadow-sm p-4">
        <div class="flex items-center justify-between pb-2">
          <p class="text-sm font-medium text-gray-600">Total</p>
          <FileText class="w-4 h-4 text-gray-400" />
        </div>
        <div class="text-2xl font-bold">{{ invoices.length }}</div>
        <p class="text-xs text-gray-500">All invoices</p>
      </div>
      <div class="rounded-lg border bg-white shadow-sm p-4">
        <div class="flex items-center justify-between pb-2">
          <p class="text-sm font-medium text-gray-600">Sent</p>
          <Send class="w-4 h-4 text-blue-500" />
        </div>
        <div class="text-2xl font-bold text-blue-600">{{ sentCount }}</div>
        <p class="text-xs text-gray-500">Awaiting payment</p>
      </div>
      <div class="rounded-lg border bg-white shadow-sm p-4">
        <div class="flex items-center justify-between pb-2">
          <p class="text-sm font-medium text-gray-600">Paid</p>
          <CheckCircle class="w-4 h-4 text-green-600" />
        </div>
        <div class="text-2xl font-bold text-green-600">{{ paidCount }}</div>
        <p class="text-xs text-gray-500">Fully settled</p>
      </div>
      <div class="rounded-lg border bg-white shadow-sm p-4">
        <div class="flex items-center justify-between pb-2">
          <p class="text-sm font-medium text-gray-600">Overdue</p>
          <AlertCircle class="w-4 h-4 text-red-600" />
        </div>
        <div class="text-2xl font-bold text-red-600">{{ overdueCount }}</div>
        <p class="text-xs text-gray-500">Past due date</p>
      </div>
      <div class="rounded-lg border bg-white shadow-sm p-4">
        <div class="flex items-center justify-between pb-2">
          <p class="text-sm font-medium text-gray-600">Total Revenue</p>
          <Coins class="w-4 h-4 text-gray-400" />
        </div>
        <div class="text-xl font-bold">฿{{ totalRevenue.toLocaleString() }}</div>
        <p class="text-xs text-gray-500">From paid invoices</p>
      </div>
    </div>

    <!-- Filters -->
    <div class="rounded-lg border bg-white shadow-sm p-4">
      <div class="grid gap-3 md:grid-cols-4">
        <div class="relative">
          <Search class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input v-model="staged.search" placeholder="Search by invoice#, student, or grade..." class="w-full border rounded-md pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-gray-300" />
        </div>
        <select v-model="staged.status" class="border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-gray-300">
          <option value="">All Status</option>
          <option value="draft">Draft</option>
          <option value="available">Draft</option>
          <option value="sent">Sent</option>
          <option value="paid">Paid</option>
          <option value="overdue">Overdue</option>
          <option value="cancelled">Cancelled</option>
          <option value="hold">Hold</option>
        </select>
        <select v-model="staged.category" class="border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-gray-300">
          <option value="">All Categories</option>
          <option value="ECA&EAS">ECA & EAS</option>
          <option value="Camp">Camp</option>
          <option value="Event&Exam">Event & Exam</option>
          <option value="Trip">Trip</option>
        </select>
        <div class="flex gap-2">
          <button @click="clearFilters" class="flex-1 px-3 py-2 text-sm border rounded-md hover:bg-gray-50">Clear All</button>
          <button @click="applyFilters" class="flex-1 px-3 py-2 text-sm bg-gray-900 text-white rounded-md hover:bg-gray-800">Apply</button>
        </div>
      </div>
    </div>

    <!-- Table -->
    <div class="rounded-lg border bg-white shadow-sm overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full text-sm">
          <thead class="bg-gray-50 border-b">
            <tr>
              <th class="text-left px-4 py-3 font-medium text-gray-600 whitespace-nowrap">Invoice #</th>
              <th class="text-left px-4 py-3 font-medium text-gray-600">Student</th>
              <th class="text-left px-4 py-3 font-medium text-gray-600">Grade</th>
              <th class="text-left px-4 py-3 font-medium text-gray-600">Category</th>
              <th class="text-left px-4 py-3 font-medium text-gray-600">Amount</th>
              <th class="text-left px-4 py-3 font-medium text-gray-600">Status</th>
              <th class="text-left px-4 py-3 font-medium text-gray-600 whitespace-nowrap">Issue Date</th>
              <th class="text-left px-4 py-3 font-medium text-gray-600 whitespace-nowrap">Due Date</th>
              <th class="text-left px-4 py-3 font-medium text-gray-600">Actions</th>
            </tr>
          </thead>
          <tbody class="divide-y">
            <tr v-for="inv in paginated" :key="inv.id" class="hover:bg-gray-50">
              <td class="px-4 py-3 font-mono text-xs">{{ inv.invoiceNumber }}</td>
              <td class="px-4 py-3">
                <div class="font-medium">{{ inv.studentName }}</div>
                <div class="text-xs text-gray-500">{{ inv.studentId }}</div>
              </td>
              <td class="px-4 py-3 text-gray-600 whitespace-nowrap">{{ inv.studentGrade }}</td>
              <td class="px-4 py-3">
                <span class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium" :class="categoryBadgeClass(inv.category)">
                  {{ inv.category }}
                </span>
              </td>
              <td class="px-4 py-3">
                <div class="font-medium">฿{{ inv.finalAmount.toLocaleString() }}</div>
                <div v-if="inv.discountAmount > 0" class="text-xs text-gray-400 line-through">฿{{ inv.totalAmount.toLocaleString() }}</div>
              </td>
              <td class="px-4 py-3">
                <span class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium" :class="statusBadgeClass(inv.status)">
                  {{ statusLabel(inv.status) }}
                </span>
              </td>
              <td class="px-4 py-3 text-gray-600 text-xs whitespace-nowrap">{{ formatDate(inv.issueDate) }}</td>
              <td class="px-4 py-3 text-gray-600 text-xs whitespace-nowrap">{{ formatDate(inv.dueDate) }}</td>
              <td class="px-4 py-3">
                <div class="flex gap-1">
                  <button @click="openView(inv)" class="p-1.5 rounded hover:bg-gray-100 text-gray-600" title="View">
                    <Eye class="w-4 h-4" />
                  </button>
                  <button v-if="inv.status === 'hold'" @click="openHoldRelease(inv)" class="p-1.5 rounded hover:bg-amber-100 text-amber-600" title="Release Hold">
                    <AlertCircle class="w-4 h-4" />
                  </button>
                  <button v-if="inv.status === 'draft' || inv.status === 'available'" @click="handleDelete(inv)" class="p-1.5 rounded hover:bg-red-100 text-red-600" title="Delete">
                    <Trash2 class="w-4 h-4" />
                  </button>
                </div>
              </td>
            </tr>
            <tr v-if="paginated.length === 0">
              <td colspan="9" class="px-4 py-8 text-center text-gray-400">No invoices found</td>
            </tr>
          </tbody>
        </table>
      </div>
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

    <!-- View Dialog -->
    <div v-if="viewDialog" class="fixed inset-0 z-50 flex items-center justify-center">
      <div class="absolute inset-0 bg-black/50" @click="viewDialog = false" />
      <div class="relative bg-white rounded-lg shadow-xl w-full max-w-xl mx-4 z-10 max-h-[90vh] overflow-y-auto">
        <div class="flex items-center justify-between p-6 border-b">
          <h3 class="text-lg font-semibold flex items-center gap-2">
            <FileText class="w-5 h-5" />
            Invoice Details
          </h3>
          <button @click="viewDialog = false" class="text-gray-400 hover:text-gray-600"><X class="w-5 h-5" /></button>
        </div>
        <div v-if="selectedInv" class="p-6 space-y-4 text-sm">
          <!-- Hero -->
          <div class="bg-gray-50 rounded-lg p-4 flex items-center justify-between">
            <div>
              <div class="font-mono text-xs text-gray-500">{{ selectedInv.invoiceNumber }}</div>
              <div class="text-2xl font-bold mt-1">฿{{ selectedInv.finalAmount.toLocaleString() }}</div>
              <div v-if="selectedInv.discountAmount > 0" class="text-xs text-gray-400 line-through">฿{{ selectedInv.totalAmount.toLocaleString() }}</div>
            </div>
            <span class="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium" :class="statusBadgeClass(selectedInv.status)">
              {{ statusLabel(selectedInv.status) }}
            </span>
          </div>
          <!-- Student Info -->
          <div>
            <h4 class="font-medium mb-2 text-gray-700">Student Information</h4>
            <div class="bg-gray-50 rounded p-3 space-y-2 divide-y">
              <div class="flex justify-between py-1"><span class="text-gray-500">Name</span><span class="font-medium">{{ selectedInv.studentName }}</span></div>
              <div class="flex justify-between py-1"><span class="text-gray-500">ID</span><span>{{ selectedInv.studentId }}</span></div>
              <div class="flex justify-between py-1"><span class="text-gray-500">Grade</span><span>{{ selectedInv.studentGrade }}</span></div>
              <div class="flex justify-between py-1"><span class="text-gray-500">Parent</span><span>{{ selectedInv.parentName }}</span></div>
              <div class="flex justify-between py-1"><span class="text-gray-500">Email</span><span class="text-xs">{{ selectedInv.parentEmail }}</span></div>
            </div>
          </div>
          <!-- Invoice Items -->
          <div>
            <h4 class="font-medium mb-2 text-gray-700">Invoice Items</h4>
            <div class="border rounded-lg overflow-hidden">
              <table class="w-full text-xs">
                <thead class="bg-gray-50">
                  <tr>
                    <th class="text-left px-3 py-2 font-medium">Description</th>
                    <th class="text-right px-3 py-2 font-medium">Amount</th>
                    <th class="text-right px-3 py-2 font-medium">Discount</th>
                    <th class="text-right px-3 py-2 font-medium">Total</th>
                  </tr>
                </thead>
                <tbody class="divide-y">
                  <tr v-for="item in selectedInv.items" :key="item.id">
                    <td class="px-3 py-2">{{ item.description }}</td>
                    <td class="px-3 py-2 text-right">฿{{ item.amount.toLocaleString() }}</td>
                    <td class="px-3 py-2 text-right">{{ item.discountPercent > 0 ? item.discountPercent + '%' : '—' }}</td>
                    <td class="px-3 py-2 text-right font-medium">฿{{ item.discountedAmount.toLocaleString() }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
          <!-- Dates -->
          <div class="grid grid-cols-2 gap-3">
            <div class="bg-gray-50 rounded p-3">
              <div class="text-xs text-gray-500 mb-1">Issue Date</div>
              <div class="font-medium">{{ formatDate(selectedInv.issueDate) }}</div>
            </div>
            <div class="bg-gray-50 rounded p-3">
              <div class="text-xs text-gray-500 mb-1">Due Date</div>
              <div class="font-medium">{{ formatDate(selectedInv.dueDate) }}</div>
            </div>
          </div>
          <div v-if="selectedInv.notes" class="bg-gray-50 rounded p-3">
            <div class="text-xs text-gray-500 mb-1">Notes</div>
            <div class="text-gray-700">{{ selectedInv.notes }}</div>
          </div>
        </div>
        <div class="flex justify-end px-6 py-4 border-t">
          <button @click="viewDialog = false" class="px-4 py-2 text-sm border rounded-md hover:bg-gray-50">Close</button>
        </div>
      </div>
    </div>

    <!-- Hold Release Dialog -->
    <div v-if="holdDialog" class="fixed inset-0 z-50 flex items-center justify-center">
      <div class="absolute inset-0 bg-black/50" @click="holdDialog = false" />
      <div class="relative bg-white rounded-lg shadow-xl w-full max-w-md mx-4 z-10">
        <div class="flex items-center justify-between p-6 border-b">
          <h3 class="text-lg font-semibold flex items-center gap-2 text-amber-600">
            <AlertCircle class="w-5 h-5" />
            Release Invoice Hold
          </h3>
          <button @click="holdDialog = false" class="text-gray-400 hover:text-gray-600"><X class="w-5 h-5" /></button>
        </div>
        <div v-if="selectedInv" class="p-6 space-y-4 text-sm">
          <div class="bg-amber-50 border border-amber-200 rounded-lg p-4">
            <p class="text-amber-800 text-xs leading-relaxed">{{ selectedInv.notes }}</p>
          </div>
          <div class="space-y-2">
            <div class="flex justify-between items-center bg-gray-50 rounded p-3">
              <span class="text-gray-500">Original Amount</span>
              <span class="font-medium">฿{{ selectedInv.originalAmount?.toLocaleString() }}</span>
            </div>
            <div class="flex items-center justify-center text-gray-400">↓</div>
            <div class="flex justify-between items-center bg-blue-50 rounded p-3">
              <span class="text-blue-700">New Amount (D365)</span>
              <span class="font-bold text-blue-700">฿{{ selectedInv.pendingAmount?.toLocaleString() }}</span>
            </div>
          </div>
          <p class="text-gray-600">Releasing this hold will update the invoice to the new amount and mark it as <strong>Sent</strong>.</p>
          <div class="space-y-1">
            <label class="text-sm font-medium">Resolution Notes</label>
            <textarea v-model="holdNote" rows="2" placeholder="Add notes about this decision..." class="w-full border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-gray-300 resize-none" />
          </div>
        </div>
        <div class="flex justify-end gap-2 px-6 py-4 border-t">
          <button @click="holdDialog = false" class="px-4 py-2 text-sm border rounded-md hover:bg-gray-50">Cancel</button>
          <button @click="confirmReleaseHold('reject')" class="px-4 py-2 text-sm border border-red-300 text-red-600 rounded-md hover:bg-red-50">Keep Original</button>
          <button @click="confirmReleaseHold('accept')" class="px-4 py-2 text-sm bg-amber-600 text-white rounded-md hover:bg-amber-700">Accept New Amount</button>
        </div>
      </div>
    </div>

    <!-- Create Invoice Dialog -->
    <div v-if="createDialog" class="fixed inset-0 z-50 flex items-center justify-center">
      <div class="absolute inset-0 bg-black/50" @click="createDialog = false" />
      <div class="relative bg-white rounded-lg shadow-xl w-full max-w-2xl mx-4 z-10 max-h-[90vh] overflow-y-auto">
        <div class="flex items-center justify-between p-6 border-b">
          <h3 class="text-lg font-semibold flex items-center gap-2">
            <Plus class="w-5 h-5" />
            Create Invoice
          </h3>
          <button @click="createDialog = false" class="text-gray-400 hover:text-gray-600"><X class="w-5 h-5" /></button>
        </div>
        <div class="p-6 space-y-4 text-sm">
          <!-- Step indicator -->
          <div class="flex items-center gap-2 mb-4">
            <div v-for="(step, i) in createSteps" :key="i" class="flex items-center gap-2">
              <div class="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold" :class="createStep === i + 1 ? 'bg-gray-900 text-white' : createStep > i + 1 ? 'bg-green-500 text-white' : 'bg-gray-200 text-gray-500'">
                {{ createStep > i + 1 ? '✓' : i + 1 }}
              </div>
              <span class="text-xs" :class="createStep === i + 1 ? 'font-medium' : 'text-gray-400'">{{ step }}</span>
              <div v-if="i < createSteps.length - 1" class="w-8 h-px bg-gray-200" />
            </div>
          </div>

          <!-- Step 1: Select Grade -->
          <div v-if="createStep === 1" class="space-y-3">
            <h4 class="font-medium">Select Grade</h4>
            <div class="grid grid-cols-4 gap-2">
              <button
                v-for="grade in ALL_GRADES" :key="grade"
                @click="createForm.grade = grade"
                class="px-3 py-2 text-sm border rounded-md transition-colors"
                :class="createForm.grade === grade ? 'bg-gray-900 text-white border-gray-900' : 'hover:bg-gray-50'"
              >
                {{ grade }}
              </button>
            </div>
          </div>

          <!-- Step 2: Select Items -->
          <div v-if="createStep === 2" class="space-y-3">
            <h4 class="font-medium">Select Items</h4>
            <div class="grid grid-cols-2 gap-3">
              <button
                v-for="item in PRE_CREATED_ITEMS" :key="item.id"
                @click="toggleItem(item)"
                class="p-3 border rounded-lg text-left transition-all"
                :class="createForm.selectedItems.find(i => i.id === item.id) ? 'border-gray-900 bg-gray-50' : 'hover:border-gray-300'"
              >
                <div class="font-medium text-sm">{{ item.description }}</div>
                <div class="text-xs text-gray-500 mt-1">฿{{ item.amount.toLocaleString() }}</div>
                <div class="text-xs text-gray-400">{{ item.applicableGrades.join(', ') }}</div>
              </button>
            </div>
            <div v-if="createForm.selectedItems.length > 0" class="bg-gray-50 rounded p-3 text-sm">
              <strong>Selected:</strong> {{ createForm.selectedItems.map(i => i.description).join(', ') }}
              <div class="font-bold mt-1">Total: ฿{{ createForm.selectedItems.reduce((s, i) => s + i.amount, 0).toLocaleString() }}</div>
            </div>
          </div>

          <!-- Step 3: Select Student -->
          <div v-if="createStep === 3" class="space-y-3">
            <h4 class="font-medium">Select Student</h4>
            <div class="relative">
              <Search class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input v-model="studentSearch" placeholder="Search student name or ID..." class="w-full border rounded-md pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-gray-300" />
            </div>
            <div class="border rounded-md max-h-48 overflow-y-auto">
              <div
                v-for="s in filteredStudents" :key="s.id"
                @click="createForm.student = s"
                class="flex items-center justify-between px-3 py-2 cursor-pointer hover:bg-gray-50 border-b last:border-b-0"
                :class="createForm.student?.id === s.id ? 'bg-blue-50' : ''"
              >
                <div>
                  <div class="font-medium text-sm">{{ s.name }}</div>
                  <div class="text-xs text-gray-500">{{ s.id }} · {{ s.grade }}</div>
                </div>
                <CheckCircle v-if="createForm.student?.id === s.id" class="w-4 h-4 text-blue-600" />
              </div>
            </div>
          </div>

          <!-- Step 4: Summary -->
          <div v-if="createStep === 4" class="space-y-3">
            <h4 class="font-medium">Invoice Summary</h4>
            <div class="bg-gray-50 rounded-lg p-4 space-y-3 text-sm">
              <div class="flex justify-between"><span class="text-gray-500">Student</span><span class="font-medium">{{ createForm.student?.name }}</span></div>
              <div class="flex justify-between"><span class="text-gray-500">Grade</span><span>{{ createForm.grade }}</span></div>
              <div class="flex justify-between"><span class="text-gray-500">Category</span>
                <select v-model="createForm.category" class="border rounded px-2 py-0.5 text-xs">
                  <option value="ECA&EAS">ECA & EAS</option>
                  <option value="Camp">Camp</option>
                  <option value="Event&Exam">Event & Exam</option>
                  <option value="Trip">Trip</option>
                </select>
              </div>
              <div class="border-t pt-2">
                <div class="text-xs text-gray-500 mb-2">Items</div>
                <div v-for="item in createForm.selectedItems" :key="item.id" class="flex justify-between py-1">
                  <span>{{ item.description }}</span>
                  <span class="font-medium">฿{{ item.amount.toLocaleString() }}</span>
                </div>
              </div>
              <div class="border-t pt-2 flex justify-between font-bold">
                <span>Total</span>
                <span>฿{{ createForm.selectedItems.reduce((s, i) => s + i.amount, 0).toLocaleString() }}</span>
              </div>
            </div>
            <div class="grid grid-cols-2 gap-3">
              <div class="space-y-1">
                <label class="text-xs font-medium">Due Date</label>
                <input type="date" v-model="createForm.dueDate" class="w-full border rounded-md px-3 py-2 text-sm" />
              </div>
            </div>
            <textarea v-model="createForm.notes" placeholder="Notes (optional)..." rows="2" class="w-full border rounded-md px-3 py-2 text-sm resize-none" />
          </div>
        </div>
        <div class="flex justify-between px-6 py-4 border-t">
          <button v-if="createStep > 1" @click="createStep--" class="px-4 py-2 text-sm border rounded-md hover:bg-gray-50">Back</button>
          <div v-else />
          <div class="flex gap-2">
            <button @click="createDialog = false" class="px-4 py-2 text-sm border rounded-md hover:bg-gray-50">Cancel</button>
            <button v-if="createStep < 4" @click="nextStep" class="px-4 py-2 text-sm bg-gray-900 text-white rounded-md hover:bg-gray-800">Next</button>
            <button v-else @click="handleCreate" class="px-4 py-2 text-sm bg-gray-900 text-white rounded-md hover:bg-gray-800">Create Invoice</button>
          </div>
        </div>
      </div>
    </div>

    <!-- Delete Confirm Dialog -->
    <div v-if="deleteDialog" class="fixed inset-0 z-50 flex items-center justify-center">
      <div class="absolute inset-0 bg-black/50" @click="deleteDialog = false" />
      <div class="relative bg-white rounded-lg shadow-xl w-full max-w-sm mx-4 z-10 p-6 space-y-4">
        <h3 class="text-lg font-semibold text-red-600 flex items-center gap-2"><Trash2 class="w-5 h-5" />Delete Invoice</h3>
        <p class="text-sm text-gray-600">Are you sure you want to delete invoice <strong>{{ selectedInv?.invoiceNumber }}</strong>? This action cannot be undone.</p>
        <div class="flex justify-end gap-2">
          <button @click="deleteDialog = false" class="px-4 py-2 text-sm border rounded-md hover:bg-gray-50">Cancel</button>
          <button @click="confirmDelete" class="px-4 py-2 text-sm bg-red-600 text-white rounded-md hover:bg-red-700">Delete</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { FileText, CheckCircle, AlertCircle, Coins, Search, Plus, Eye, Send, Trash2, X, ChevronLeft, ChevronRight } from 'lucide-vue-next'
import { toast } from 'vue-sonner'

interface InvoiceItem { id: string; description: string; amount: number; discountPercent: number; discountedAmount: number }
interface Invoice {
  id: string; invoiceNumber: string; studentName: string; studentId: string; studentGrade: string
  parentName: string; parentEmail: string; totalAmount: number; discountAmount: number; finalAmount: number
  status: 'draft' | 'available' | 'sent' | 'paid' | 'overdue' | 'cancelled' | 'hold'
  category: 'ECA&EAS' | 'Camp' | 'Event&Exam' | 'Trip'
  issueDate: Date; dueDate: Date; paidDate?: Date; pendingAmount?: number; originalAmount?: number
  issuedBy: string; items: InvoiceItem[]; notes: string
}

const ALL_GRADES = ['KG1', 'KG2', 'Grade 1', 'Grade 2', 'Grade 3', 'Grade 4', 'Grade 5', 'Grade 6', 'Grade 7', 'Grade 8', 'Grade 9', 'Grade 10', 'Grade 11', 'Grade 12']

const PRE_CREATED_ITEMS = [
  { id: '1', description: 'Swimming Program', amount: 80000, applicableGrades: ['Grade 1–6'] },
  { id: '2', description: 'Advanced Mathematics', amount: 50000, applicableGrades: ['Grade 7–12'] },
  { id: '3', description: 'Science Laboratory Fee', amount: 30000, applicableGrades: ['Grade 4–12'] },
  { id: '4', description: 'Art & Craft Program', amount: 42000, applicableGrades: ['KG1–Grade 6'] },
  { id: '5', description: 'Music Lessons', amount: 35000, applicableGrades: ['All Grades'] },
  { id: '6', description: 'Computer Programming Course', amount: 45000, applicableGrades: ['Grade 3–12'] },
  { id: '7', description: 'Trip Allowance', amount: 25000, applicableGrades: ['All Grades'] },
  { id: '8', description: 'Uniform & Textbooks', amount: 15000, applicableGrades: ['All Grades'] },
]

const MOCK_STUDENTS = [
  { id: 'ST001234', name: 'Yichen Wang', grade: 'Grade 3', parentName: 'Wei Wang', email: 'wei.wang@sisb.ac.th' },
  { id: 'ST001235', name: 'Mingyu Zhang', grade: 'Grade 5', parentName: 'Haoran Zhang', email: 'haoran.zhang@sisb.ac.th' },
  { id: 'ST001236', name: 'Ploy Sriprasert', grade: 'Grade 4', parentName: 'Siriporn Sriprasert', email: 'siriporn@sisb.ac.th' },
  { id: 'ST001237', name: 'Jiahao Li', grade: 'Grade 6', parentName: 'Xinyi Li', email: 'xinyi.li@sisb.ac.th' },
  { id: 'ST001238', name: 'Nattapong Chaiyaphum', grade: 'Grade 2', parentName: 'Somchai Chaiyaphum', email: 'somchai@sisb.ac.th' },
  { id: 'ST001239', name: 'Zihan Huang', grade: 'Grade 4', parentName: 'Liwei Huang', email: 'liwei.huang@sisb.ac.th' },
  { id: 'ST001240', name: 'Kaimook Tangsiri', grade: 'Grade 5', parentName: 'Pranee Tangsiri', email: 'pranee@sisb.ac.th' },
  { id: 'ST001241', name: 'Tianyu Wu', grade: 'Grade 3', parentName: 'Jing Wu', email: 'jing.wu@sisb.ac.th' },
  { id: 'ST001242', name: 'Praew Suwannarat', grade: 'Grade 6', parentName: 'Ladda Suwannarat', email: 'ladda@sisb.ac.th' },
  { id: 'ST001243', name: 'Haoyu Chen', grade: 'Grade 4', parentName: 'Min Chen', email: 'min.chen@sisb.ac.th' },
  { id: 'ST001244', name: 'Yuki Nakamura', grade: 'Grade 5', parentName: 'Kenji Nakamura', email: 'kenji.nakamura@sisb.ac.th' },
  { id: 'ST001245', name: 'Pim Viriyakul', grade: 'Grade 3', parentName: 'Napha Viriyakul', email: 'napha@sisb.ac.th' },
  { id: 'ST001246', name: 'Weilin Liu', grade: 'Grade 4', parentName: 'Hua Liu', email: 'hua.liu@sisb.ac.th' },
  { id: 'ST001247', name: 'Somying Rattanakul', grade: 'Grade 5', parentName: 'Wanchai Rattanakul', email: 'wanchai@sisb.ac.th' },
  { id: 'ST001248', name: 'Bowen Zhang', grade: 'Grade 6', parentName: 'Fang Zhang', email: 'fang.zhang@sisb.ac.th' },
  { id: 'ST001249', name: 'Naphat Kosin', grade: 'Grade 1', parentName: 'Sutthipong Kosin', email: 'naphat.k@sisb.ac.th' },
]

const invoices = ref<Invoice[]>([
  { id: '1', invoiceNumber: 'INV-2025-001234', studentName: 'Yichen Wang', studentId: 'ST001234', studentGrade: 'Grade 3', parentName: 'Wei Wang', parentEmail: 'wei.wang@sisb.ac.th', totalAmount: 80000, discountAmount: 0, finalAmount: 80000, status: 'sent', category: 'ECA&EAS', issueDate: new Date('2025-08-20'), dueDate: new Date('2025-09-20'), issuedBy: 'Finance Team', items: [{ id: '1', description: 'Swimming Program - Term 1', amount: 80000, discountPercent: 0, discountedAmount: 80000 }], notes: 'ECA swimming program Term 1' },
  { id: '2', invoiceNumber: 'INV-2025-001235', studentName: 'Mingyu Zhang', studentId: 'ST001235', studentGrade: 'Grade 5', parentName: 'Haoran Zhang', parentEmail: 'haoran.zhang@sisb.ac.th', totalAmount: 42000, discountAmount: 2100, finalAmount: 39900, status: 'paid', category: 'ECA&EAS', issueDate: new Date('2025-08-15'), dueDate: new Date('2025-09-15'), paidDate: new Date('2025-08-22'), issuedBy: 'Admin Office', items: [{ id: '1', description: 'Art & Craft Program', amount: 42000, discountPercent: 5, discountedAmount: 39900 }], notes: 'Sibling discount 5% applied' },
  { id: '3', invoiceNumber: 'INV-2025-001236', studentName: 'Ploy Sriprasert', studentId: 'ST001236', studentGrade: 'Grade 4', parentName: 'Siriporn Sriprasert', parentEmail: 'siriporn@sisb.ac.th', totalAmount: 80000, discountAmount: 0, finalAmount: 80000, status: 'overdue', category: 'ECA&EAS', issueDate: new Date('2025-07-10'), dueDate: new Date('2025-08-10'), issuedBy: 'Finance Team', items: [{ id: '1', description: 'Advanced Mathematics', amount: 50000, discountPercent: 0, discountedAmount: 50000 }, { id: '2', description: 'Science Laboratory Fee', amount: 30000, discountPercent: 0, discountedAmount: 30000 }], notes: 'Academic enrichment package' },
  { id: '4', invoiceNumber: 'INV-2025-001237', studentName: 'Jiahao Li', studentId: 'ST001237', studentGrade: 'Grade 6', parentName: 'Xinyi Li', parentEmail: 'xinyi.li@sisb.ac.th', totalAmount: 35000, discountAmount: 0, finalAmount: 35000, status: 'paid', category: 'ECA&EAS', issueDate: new Date('2025-08-01'), dueDate: new Date('2025-09-01'), paidDate: new Date('2025-08-10'), issuedBy: 'Finance Team', items: [{ id: '1', description: 'Music Lessons - Term 1', amount: 35000, discountPercent: 0, discountedAmount: 35000 }], notes: 'ECA music lessons' },
  { id: '5', invoiceNumber: 'INV-2025-001238', studentName: 'Nattapong Chaiyaphum', studentId: 'ST001238', studentGrade: 'Grade 2', parentName: 'Somchai Chaiyaphum', parentEmail: 'somchai@sisb.ac.th', totalAmount: 80000, discountAmount: 0, finalAmount: 80000, status: 'paid', category: 'Trip', issueDate: new Date('2025-07-20'), dueDate: new Date('2025-08-20'), paidDate: new Date('2025-07-28'), issuedBy: 'Admin Office', items: [{ id: '1', description: 'Bangkok City Tour', amount: 80000, discountPercent: 0, discountedAmount: 80000 }], notes: 'Educational trip - Bangkok City' },
  { id: '6', invoiceNumber: 'INV-2025-001239', studentName: 'Zihan Huang', studentId: 'ST001239', studentGrade: 'Grade 4', parentName: 'Liwei Huang', parentEmail: 'liwei.huang@sisb.ac.th', totalAmount: 60000, discountAmount: 0, finalAmount: 60000, status: 'sent', category: 'ECA&EAS', issueDate: new Date('2025-08-18'), dueDate: new Date('2025-09-18'), issuedBy: 'Finance Team', items: [{ id: '1', description: 'Football Training - Term 1', amount: 60000, discountPercent: 0, discountedAmount: 60000 }], notes: 'ECA football training' },
  { id: '7', invoiceNumber: 'INV-2025-001240', studentName: 'Kaimook Tangsiri', studentId: 'ST001240', studentGrade: 'Grade 5', parentName: 'Pranee Tangsiri', parentEmail: 'pranee@sisb.ac.th', totalAmount: 42000, discountAmount: 4200, finalAmount: 37800, status: 'paid', category: 'ECA&EAS', issueDate: new Date('2025-08-05'), dueDate: new Date('2025-09-05'), paidDate: new Date('2025-08-12'), issuedBy: 'Admin Office', items: [{ id: '1', description: 'Art & Craft Program', amount: 42000, discountPercent: 10, discountedAmount: 37800 }], notes: 'Early payment discount 10%' },
  { id: '8', invoiceNumber: 'INV-2025-001241', studentName: 'Tianyu Wu', studentId: 'ST001241', studentGrade: 'Grade 3', parentName: 'Jing Wu', parentEmail: 'jing.wu@sisb.ac.th', totalAmount: 45000, discountAmount: 0, finalAmount: 45000, status: 'sent', category: 'Camp', issueDate: new Date('2025-08-22'), dueDate: new Date('2025-09-22'), issuedBy: 'Finance Team', items: [{ id: '1', description: 'Science Museum Trip', amount: 45000, discountPercent: 0, discountedAmount: 45000 }], notes: 'Educational camp - National Science Museum' },
  { id: '9', invoiceNumber: 'INV-2025-001242', studentName: 'Praew Suwannarat', studentId: 'ST001242', studentGrade: 'Grade 6', parentName: 'Ladda Suwannarat', parentEmail: 'ladda@sisb.ac.th', totalAmount: 15000, discountAmount: 0, finalAmount: 15000, status: 'paid', category: 'Event&Exam', issueDate: new Date('2025-07-15'), dueDate: new Date('2025-08-15'), paidDate: new Date('2025-07-20'), issuedBy: 'Admin Office', items: [{ id: '1', description: 'Annual Sports Day', amount: 15000, discountPercent: 0, discountedAmount: 15000 }], notes: 'Annual school sports competition' },
  { id: '10', invoiceNumber: 'INV-2025-001243', studentName: 'Haoyu Chen', studentId: 'ST001243', studentGrade: 'Grade 4', parentName: 'Min Chen', parentEmail: 'min.chen@sisb.ac.th', totalAmount: 42000, discountAmount: 0, finalAmount: 42000, status: 'available', category: 'ECA&EAS', issueDate: new Date('2025-09-01'), dueDate: new Date('2025-10-01'), issuedBy: 'Finance Team', items: [{ id: '1', description: 'Art & Craft Program', amount: 42000, discountPercent: 0, discountedAmount: 42000 }], notes: 'Creative arts program KG2' },
  { id: '11', invoiceNumber: 'INV-2025-001244', studentName: 'Yuki Nakamura', studentId: 'ST001244', studentGrade: 'Grade 5', parentName: 'Kenji Nakamura', parentEmail: 'kenji.nakamura@sisb.ac.th', totalAmount: 45000, discountAmount: 2250, finalAmount: 42750, status: 'paid', category: 'Trip', issueDate: new Date('2025-07-22'), dueDate: new Date('2025-08-22'), paidDate: new Date('2025-08-01'), issuedBy: 'Finance Team', items: [{ id: '1', description: 'Science Museum Trip', amount: 45000, discountPercent: 5, discountedAmount: 42750 }], notes: 'Sibling discount 5%' },
  { id: '12', invoiceNumber: 'INV-2025-001245', studentName: 'Pim Viriyakul', studentId: 'ST001245', studentGrade: 'Grade 3', parentName: 'Napha Viriyakul', parentEmail: 'napha@sisb.ac.th', totalAmount: 50000, discountAmount: 0, finalAmount: 50000, status: 'sent', category: 'ECA&EAS', issueDate: new Date('2025-08-25'), dueDate: new Date('2025-09-25'), issuedBy: 'Finance Team', items: [{ id: '1', description: 'Advanced Mathematics', amount: 50000, discountPercent: 0, discountedAmount: 50000 }], notes: 'Academic enrichment - Advanced Math' },
  { id: '13', invoiceNumber: 'INV-2025-001246', studentName: 'Weilin Liu', studentId: 'ST001246', studentGrade: 'Grade 4', parentName: 'Hua Liu', parentEmail: 'hua.liu@sisb.ac.th', totalAmount: 80000, discountAmount: 0, finalAmount: 80000, status: 'overdue', category: 'ECA&EAS', issueDate: new Date('2025-07-01'), dueDate: new Date('2025-08-01'), issuedBy: 'Finance Team', items: [{ id: '1', description: 'Swimming Program - Term 1', amount: 80000, discountPercent: 0, discountedAmount: 80000 }], notes: 'ECA swimming program - payment overdue' },
  { id: '14', invoiceNumber: 'INV-2025-001247', studentName: 'Somying Rattanakul', studentId: 'ST001247', studentGrade: 'Grade 5', parentName: 'Wanchai Rattanakul', parentEmail: 'wanchai@sisb.ac.th', totalAmount: 60000, discountAmount: 0, finalAmount: 60000, status: 'paid', category: 'ECA&EAS', issueDate: new Date('2025-07-18'), dueDate: new Date('2025-08-18'), paidDate: new Date('2025-07-25'), issuedBy: 'Admin Office', items: [{ id: '1', description: 'Football Training - Term 1', amount: 60000, discountPercent: 0, discountedAmount: 60000 }], notes: 'ECA football training' },
  { id: '15', invoiceNumber: 'INV-2025-001248', studentName: 'Bowen Zhang', studentId: 'ST001248', studentGrade: 'Grade 6', parentName: 'Fang Zhang', parentEmail: 'fang.zhang@sisb.ac.th', totalAmount: 35000, discountAmount: 0, finalAmount: 35000, status: 'paid', category: 'ECA&EAS', issueDate: new Date('2025-07-10'), dueDate: new Date('2025-08-10'), paidDate: new Date('2025-07-15'), issuedBy: 'Finance Team', items: [{ id: '1', description: 'Music Lessons - Term 1', amount: 35000, discountPercent: 0, discountedAmount: 35000 }], notes: 'ECA music lessons' },
  { id: '16', invoiceNumber: 'INV-2025-001249', studentName: 'Naphat Kosin', studentId: 'ST001249', studentGrade: 'Grade 1', parentName: 'Sutthipong Kosin', parentEmail: 'naphat.k@sisb.ac.th', totalAmount: 42000, discountAmount: 0, finalAmount: 42000, status: 'sent', category: 'ECA&EAS', issueDate: new Date('2025-08-28'), dueDate: new Date('2025-09-28'), issuedBy: 'Admin Office', items: [{ id: '1', description: 'Art & Craft Program', amount: 42000, discountPercent: 0, discountedAmount: 42000 }], notes: 'Creative arts for Grade 1' },
  { id: '17', invoiceNumber: 'INV-2025-001250', studentName: 'Yichen Wang', studentId: 'ST001234', studentGrade: 'Grade 3', parentName: 'Wei Wang', parentEmail: 'wei.wang@sisb.ac.th', totalAmount: 45000, discountAmount: 0, finalAmount: 45000, status: 'paid', category: 'ECA&EAS', issueDate: new Date('2025-06-10'), dueDate: new Date('2025-07-10'), paidDate: new Date('2025-06-20'), issuedBy: 'Finance Team', items: [{ id: '1', description: 'Computer Programming Course', amount: 45000, discountPercent: 0, discountedAmount: 45000 }], notes: 'Technology elective' },
  { id: '18', invoiceNumber: 'INV-2025-001251', studentName: 'Mingyu Zhang', studentId: 'ST001235', studentGrade: 'Grade 5', parentName: 'Haoran Zhang', parentEmail: 'haoran.zhang@sisb.ac.th', totalAmount: 80000, discountAmount: 0, finalAmount: 80000, status: 'paid', category: 'Trip', issueDate: new Date('2025-06-15'), dueDate: new Date('2025-07-15'), paidDate: new Date('2025-06-22'), issuedBy: 'Admin Office', items: [{ id: '1', description: 'Bangkok City Tour', amount: 80000, discountPercent: 0, discountedAmount: 80000 }], notes: 'Educational trip' },
  { id: '19', invoiceNumber: 'INV-2025-001252', studentName: 'Ploy Sriprasert', studentId: 'ST001236', studentGrade: 'Grade 4', parentName: 'Siriporn Sriprasert', parentEmail: 'siriporn@sisb.ac.th', totalAmount: 55000, discountAmount: 0, finalAmount: 55000, status: 'cancelled', category: 'Camp', issueDate: new Date('2025-06-01'), dueDate: new Date('2025-07-01'), issuedBy: 'Finance Team', items: [{ id: '1', description: 'Ayutthaya Historical Tour', amount: 55000, discountPercent: 0, discountedAmount: 55000 }], notes: 'Trip cancelled due to insufficient enrollment' },
  { id: '20', invoiceNumber: 'INV-2025-001253', studentName: 'Zihan Huang', studentId: 'ST001239', studentGrade: 'Grade 4', parentName: 'Liwei Huang', parentEmail: 'liwei.huang@sisb.ac.th', totalAmount: 30000, discountAmount: 0, finalAmount: 30000, status: 'overdue', category: 'ECA&EAS', issueDate: new Date('2025-06-20'), dueDate: new Date('2025-07-20'), issuedBy: 'Finance Team', items: [{ id: '1', description: 'Science Laboratory Fee', amount: 30000, discountPercent: 0, discountedAmount: 30000 }], notes: 'Academic lab fee - overdue' },
  { id: '21', invoiceNumber: 'INV-2025-001254', studentName: 'Kaimook Tangsiri', studentId: 'ST001240', studentGrade: 'Grade 5', parentName: 'Pranee Tangsiri', parentEmail: 'pranee@sisb.ac.th', totalAmount: 15000, discountAmount: 0, finalAmount: 15000, status: 'sent', category: 'Event&Exam', issueDate: new Date('2025-09-01'), dueDate: new Date('2025-10-01'), issuedBy: 'Admin Office', items: [{ id: '1', description: 'Annual Sports Day Fee', amount: 15000, discountPercent: 0, discountedAmount: 15000 }], notes: 'Annual sports competition fee' },
  { id: '22', invoiceNumber: 'INV-2025-001255', studentName: 'Tianyu Wu', studentId: 'ST001241', studentGrade: 'Grade 3', parentName: 'Jing Wu', parentEmail: 'jing.wu@sisb.ac.th', totalAmount: 80000, discountAmount: 0, finalAmount: 80000, status: 'sent', category: 'ECA&EAS', issueDate: new Date('2025-09-05'), dueDate: new Date('2025-10-05'), issuedBy: 'Finance Team', items: [{ id: '1', description: 'Swimming Program - Term 2', amount: 80000, discountPercent: 0, discountedAmount: 80000 }], notes: 'ECA swimming program Term 2' },
  { id: '23', invoiceNumber: 'INV-2025-001256', studentName: 'Weilin Liu', studentId: 'ST001246', studentGrade: 'Grade 4', parentName: 'Hua Liu', parentEmail: 'hua.liu@sisb.ac.th', totalAmount: 45000, discountAmount: 0, finalAmount: 45000, status: 'available', category: 'ECA&EAS', issueDate: new Date('2025-09-10'), dueDate: new Date('2025-10-10'), issuedBy: 'Finance Team', items: [{ id: '1', description: 'Computer Programming Course', amount: 45000, discountPercent: 0, discountedAmount: 45000 }], notes: 'Technology elective - draft' },
  { id: '24', invoiceNumber: 'INV-2025-001257', studentName: 'Somying Rattanakul', studentId: 'ST001247', studentGrade: 'Grade 5', parentName: 'Wanchai Rattanakul', parentEmail: 'wanchai@sisb.ac.th', totalAmount: 15000, discountAmount: 0, finalAmount: 15000, status: 'cancelled', category: 'Event&Exam', issueDate: new Date('2025-05-15'), dueDate: new Date('2025-06-15'), issuedBy: 'Admin Office', items: [{ id: '1', description: 'Annual Sports Day Fee', amount: 15000, discountPercent: 0, discountedAmount: 15000 }], notes: 'Cancelled by parent request' },
  { id: '25', invoiceNumber: 'INV-2025-001258', studentName: 'Pim Viriyakul', studentId: 'ST001245', studentGrade: 'Grade 3', parentName: 'Napha Viriyakul', parentEmail: 'napha@sisb.ac.th', totalAmount: 35000, discountAmount: 0, finalAmount: 35000, status: 'available', category: 'ECA&EAS', issueDate: new Date('2025-09-08'), dueDate: new Date('2025-10-08'), issuedBy: 'Finance Team', items: [{ id: '1', description: 'Music Lessons - Term 1', amount: 35000, discountPercent: 0, discountedAmount: 35000 }], notes: 'Creative arts - music' },
  { id: '26', invoiceNumber: 'INV-2025-001259', studentName: 'Praew Suwannarat', studentId: 'ST001242', studentGrade: 'Grade 6', parentName: 'Ladda Suwannarat', parentEmail: 'ladda@sisb.ac.th', totalAmount: 60000, discountAmount: 0, finalAmount: 60000, status: 'hold', category: 'ECA&EAS', issueDate: new Date('2025-09-10'), dueDate: new Date('2025-10-10'), issuedBy: 'Finance Team', pendingAmount: 65000, originalAmount: 60000, items: [{ id: '1', description: 'ECA Activity Fee - Term 1', amount: 60000, discountPercent: 0, discountedAmount: 60000 }], notes: 'Invoice on hold: D365 sync detected amount change from ฿60,000 → ฿65,000. Awaiting staff review.' },
  { id: '27', invoiceNumber: 'INV-2025-001260', studentName: 'Haoyu Chen', studentId: 'ST001243', studentGrade: 'Grade 4', parentName: 'Min Chen', parentEmail: 'min.chen@sisb.ac.th', totalAmount: 45000, discountAmount: 0, finalAmount: 45000, status: 'hold', category: 'Trip', issueDate: new Date('2025-09-12'), dueDate: new Date('2025-10-12'), issuedBy: 'Finance Team', pendingAmount: 38000, originalAmount: 45000, items: [{ id: '1', description: 'Educational Trip Fee', amount: 45000, discountPercent: 0, discountedAmount: 45000 }], notes: 'Invoice on hold: D365 sync detected amount change from ฿45,000 → ฿38,000. Awaiting staff review.' },
  { id: '28', invoiceNumber: 'INV-2025-001261', studentName: 'Pim Viriyakul', studentId: 'ST001245', studentGrade: 'Grade 3', parentName: 'Napha Viriyakul', parentEmail: 'napha@sisb.ac.th', totalAmount: 65000, discountAmount: 0, finalAmount: 65000, status: 'hold', category: 'Event&Exam', issueDate: new Date('2025-09-15'), dueDate: new Date('2025-10-15'), issuedBy: 'Finance Team', pendingAmount: 72000, originalAmount: 65000, items: [{ id: '1', description: 'Exam & Event Fee - Term 1', amount: 65000, discountPercent: 0, discountedAmount: 65000 }], notes: 'Invoice on hold: D365 sync detected amount change from ฿65,000 → ฿72,000. Awaiting staff review.' },
])

const staged = ref({ search: '', status: '', category: '' })
const appliedFilters = ref({ search: '', status: '', category: '' })

const PER_PAGE = 10
const page = ref(1)

const filtered = computed(() => {
  return invoices.value.filter(inv => {
    if (appliedFilters.value.search) {
      const q = appliedFilters.value.search.toLowerCase()
      if (!inv.invoiceNumber.toLowerCase().includes(q) && !inv.studentName.toLowerCase().includes(q) && !inv.studentGrade.toLowerCase().includes(q)) return false
    }
    if (appliedFilters.value.status && inv.status !== appliedFilters.value.status) return false
    if (appliedFilters.value.category && inv.category !== appliedFilters.value.category) return false
    return true
  })
})

const totalPages = computed(() => Math.max(1, Math.ceil(filtered.value.length / PER_PAGE)))
const startIdx = computed(() => (page.value - 1) * PER_PAGE)
const endIdx = computed(() => startIdx.value + PER_PAGE)
const paginated = computed(() => filtered.value.slice(startIdx.value, endIdx.value))

const sentCount = computed(() => invoices.value.filter(i => i.status === 'sent').length)
const paidCount = computed(() => invoices.value.filter(i => i.status === 'paid').length)
const overdueCount = computed(() => invoices.value.filter(i => i.status === 'overdue').length)
const totalRevenue = computed(() => invoices.value.filter(i => i.status === 'paid').reduce((s, i) => s + i.finalAmount, 0))

function applyFilters() { appliedFilters.value = { ...staged.value }; page.value = 1 }
function clearFilters() { staged.value = { search: '', status: '', category: '' }; appliedFilters.value = { search: '', status: '', category: '' }; page.value = 1 }

function formatDate(d: Date) { return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) }

function statusLabel(status: string) {
  const map: Record<string, string> = { draft: 'Draft', available: 'Draft', sent: 'Sent', paid: 'Paid', overdue: 'Overdue', cancelled: 'Cancelled', hold: 'Hold' }
  return map[status] ?? status
}

function statusBadgeClass(status: string) {
  const map: Record<string, string> = { draft: 'bg-gray-100 text-gray-600', available: 'bg-gray-100 text-gray-600', sent: 'bg-blue-100 text-blue-700', paid: 'bg-green-100 text-green-700', overdue: 'bg-red-100 text-red-700', cancelled: 'bg-gray-100 text-gray-500', hold: 'bg-amber-100 text-amber-700' }
  return map[status] ?? 'bg-gray-100 text-gray-700'
}

function categoryBadgeClass(category: string) {
  const map: Record<string, string> = { 'ECA&EAS': 'bg-blue-100 text-blue-700', 'Camp': 'bg-green-100 text-green-700', 'Event&Exam': 'bg-purple-100 text-purple-700', 'Trip': 'bg-amber-100 text-amber-700' }
  return map[category] ?? 'bg-gray-100 text-gray-700'
}

// View Dialog
const viewDialog = ref(false)
const selectedInv = ref<Invoice | null>(null)
function openView(inv: Invoice) { selectedInv.value = inv; viewDialog.value = true }

// Hold Release Dialog
const holdDialog = ref(false)
const holdNote = ref('')
function openHoldRelease(inv: Invoice) { selectedInv.value = inv; holdNote.value = ''; holdDialog.value = true }
function confirmReleaseHold(action: 'accept' | 'reject') {
  if (!selectedInv.value) return
  const inv = invoices.value.find(i => i.id === selectedInv.value!.id)
  if (!inv) return
  if (action === 'accept') {
    inv.finalAmount = inv.pendingAmount!
    inv.totalAmount = inv.pendingAmount!
    inv.items[0].amount = inv.pendingAmount!
    inv.items[0].discountedAmount = inv.pendingAmount!
    inv.status = 'sent'
    toast.success(`Invoice ${inv.invoiceNumber} updated to ฿${inv.finalAmount.toLocaleString()} and released`)
  } else {
    inv.status = 'sent'
    toast.success(`Invoice ${inv.invoiceNumber} kept at original amount and released`)
  }
  holdDialog.value = false
}

// Delete Dialog
const deleteDialog = ref(false)
function handleDelete(inv: Invoice) { selectedInv.value = inv; deleteDialog.value = true }
function confirmDelete() {
  if (!selectedInv.value) return
  invoices.value = invoices.value.filter(i => i.id !== selectedInv.value!.id)
  toast.success(`Invoice ${selectedInv.value.invoiceNumber} deleted`)
  deleteDialog.value = false
}

// Create Dialog
const createDialog = ref(false)
const createStep = ref(1)
const createSteps = ['Select Grade', 'Select Items', 'Select Student', 'Review & Create']
const studentSearch = ref('')
const createForm = ref({
  grade: '',
  selectedItems: [] as typeof PRE_CREATED_ITEMS,
  student: null as typeof MOCK_STUDENTS[0] | null,
  category: 'ECA&EAS' as Invoice['category'],
  dueDate: '',
  notes: '',
})

const filteredStudents = computed(() => {
  const q = studentSearch.value.toLowerCase()
  return MOCK_STUDENTS.filter(s => s.name.toLowerCase().includes(q) || s.id.toLowerCase().includes(q))
})

function openCreate() {
  createStep.value = 1
  createForm.value = { grade: '', selectedItems: [], student: null, category: 'ECA&EAS', dueDate: '', notes: '' }
  studentSearch.value = ''
  createDialog.value = true
}

function toggleItem(item: typeof PRE_CREATED_ITEMS[0]) {
  const idx = createForm.value.selectedItems.findIndex(i => i.id === item.id)
  if (idx >= 0) createForm.value.selectedItems.splice(idx, 1)
  else createForm.value.selectedItems.push(item)
}

function nextStep() {
  if (createStep.value === 1 && !createForm.value.grade) { toast.error('Please select a grade'); return }
  if (createStep.value === 2 && createForm.value.selectedItems.length === 0) { toast.error('Please select at least one item'); return }
  if (createStep.value === 3 && !createForm.value.student) { toast.error('Please select a student'); return }
  createStep.value++
}

function handleCreate() {
  const student = createForm.value.student!
  const total = createForm.value.selectedItems.reduce((s, i) => s + i.amount, 0)
  const nextId = String(invoices.value.length + 1)
  const newInv: Invoice = {
    id: nextId,
    invoiceNumber: `INV-2025-${String(1260 + invoices.value.length).padStart(6, '0')}`,
    studentName: student.name,
    studentId: student.id,
    studentGrade: student.grade,
    parentName: student.parentName,
    parentEmail: student.email,
    totalAmount: total,
    discountAmount: 0,
    finalAmount: total,
    status: 'draft',
    category: createForm.value.category,
    issueDate: new Date(),
    dueDate: createForm.value.dueDate ? new Date(createForm.value.dueDate) : new Date(Date.now() + 30 * 86400000),
    issuedBy: 'Finance Team',
    items: createForm.value.selectedItems.map((item, i) => ({ id: String(i + 1), description: item.description, amount: item.amount, discountPercent: 0, discountedAmount: item.amount })),
    notes: createForm.value.notes,
  }
  invoices.value.unshift(newInv)
  createDialog.value = false
  toast.success(`Invoice ${newInv.invoiceNumber} created for ${student.name}`)
}
</script>
