<template>
  <div class="space-y-6">
    <div>
      <h2 class="text-xl font-semibold">Email Jobs Management</h2>
      <p class="text-sm text-gray-500">Monitor and manage bulk email notification jobs</p>
    </div>

    <!-- Summary Cards -->
    <div class="grid gap-4 md:grid-cols-4">
      <div class="rounded-lg border bg-white shadow-sm p-4">
        <div class="flex items-center justify-between pb-2">
          <p class="text-sm font-medium text-gray-600">Total Jobs</p>
          <Mail class="w-4 h-4 text-gray-400" />
        </div>
        <div class="text-2xl font-bold">{{ jobs.length }}</div>
        <p class="text-xs text-gray-500">Email batch jobs</p>
      </div>
      <div class="rounded-lg border bg-white shadow-sm p-4">
        <div class="flex items-center justify-between pb-2">
          <p class="text-sm font-medium text-gray-600">Completed</p>
          <CheckCircle class="w-4 h-4 text-green-600" />
        </div>
        <div class="text-2xl font-bold text-green-600">{{ completedCount }}</div>
        <p class="text-xs text-gray-500">Successfully sent</p>
      </div>
      <div class="rounded-lg border bg-white shadow-sm p-4">
        <div class="flex items-center justify-between pb-2">
          <p class="text-sm font-medium text-gray-600">Pending</p>
          <Clock class="w-4 h-4 text-yellow-600" />
        </div>
        <div class="text-2xl font-bold text-yellow-600">{{ pendingCount }}</div>
        <p class="text-xs text-gray-500">In queue</p>
      </div>
      <div class="rounded-lg border bg-white shadow-sm p-4">
        <div class="flex items-center justify-between pb-2">
          <p class="text-sm font-medium text-gray-600">Failed</p>
          <XCircle class="w-4 h-4 text-red-600" />
        </div>
        <div class="text-2xl font-bold text-red-600">{{ failedCount }}</div>
        <p class="text-xs text-gray-500">Failed jobs</p>
      </div>
    </div>

    <!-- Filters + Create -->
    <div class="rounded-lg border bg-white shadow-sm p-4">
      <div class="flex flex-col md:flex-row gap-3">
        <div class="relative flex-1">
          <Search class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input v-model="staged.search" placeholder="Search by batch ID, description, or grade..." class="w-full border rounded-md pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-gray-300" />
        </div>
        <select v-model="staged.status" class="border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-gray-300 min-w-36">
          <option value="">All Status</option>
          <option value="completed">Completed</option>
          <option value="pending">Pending</option>
          <option value="failed">Failed</option>
        </select>
        <select v-model="staged.type" class="border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-gray-300 min-w-36">
          <option value="">All Types</option>
          <option value="tuition">Tuition</option>
          <option value="eca">ECA & EAS</option>
          <option value="camp">Camp</option>
          <option value="trip">Trip</option>
          <option value="event">Event</option>
          <option value="exam">Exam</option>
        </select>
        <div class="flex gap-2">
          <button @click="clearFilters" class="px-3 py-2 text-sm border rounded-md hover:bg-gray-50">Clear</button>
          <button @click="applyFilters" class="px-3 py-2 text-sm border rounded-md hover:bg-gray-50">Apply</button>
          <button @click="createDialog = true" class="flex items-center gap-2 px-3 py-2 text-sm bg-gray-900 text-white rounded-md hover:bg-gray-800">
            <Plus class="w-4 h-4" />
            Create Job
          </button>
        </div>
      </div>
    </div>

    <!-- Table -->
    <div class="rounded-lg border bg-white shadow-sm overflow-hidden">
      <table class="w-full text-sm">
        <thead class="bg-gray-50 border-b">
          <tr>
            <th class="text-left px-4 py-3 font-medium text-gray-600">Batch ID</th>
            <th class="text-left px-4 py-3 font-medium text-gray-600">Type</th>
            <th class="text-left px-4 py-3 font-medium text-gray-600">Grade</th>
            <th class="text-left px-4 py-3 font-medium text-gray-600">Description</th>
            <th class="text-left px-4 py-3 font-medium text-gray-600">Total</th>
            <th class="text-left px-4 py-3 font-medium text-gray-600">Success Rate</th>
            <th class="text-left px-4 py-3 font-medium text-gray-600">Status</th>
            <th class="text-left px-4 py-3 font-medium text-gray-600">Created</th>
            <th class="text-left px-4 py-3 font-medium text-gray-600">Actions</th>
          </tr>
        </thead>
        <tbody class="divide-y">
          <tr v-for="job in paginated" :key="job.id" class="hover:bg-gray-50">
            <td class="px-4 py-3 font-mono text-xs">{{ job.batchId }}</td>
            <td class="px-4 py-3">
              <span class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium" :class="typeBadgeClass(job.type)">
                {{ typeLabel(job.type) }}
              </span>
            </td>
            <td class="px-4 py-3 text-gray-600">{{ job.grade }}</td>
            <td class="px-4 py-3 text-gray-700 max-w-48 truncate" :title="job.description">{{ job.description }}</td>
            <td class="px-4 py-3">{{ job.totalEmails }}</td>
            <td class="px-4 py-3">
              <div class="space-y-1">
                <div class="flex items-center gap-2">
                  <span class="font-medium">{{ successRate(job) }}%</span>
                  <span class="text-xs text-gray-500">{{ job.sentCount }}/{{ job.totalEmails }}</span>
                </div>
                <div class="h-1.5 w-24 rounded-full bg-gray-200">
                  <div class="h-1.5 rounded-full bg-green-500 transition-all" :style="{ width: successRate(job) + '%' }" />
                </div>
              </div>
            </td>
            <td class="px-4 py-3">
              <span class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium" :class="statusBadgeClass(job.status)">
                {{ job.status.charAt(0).toUpperCase() + job.status.slice(1) }}
              </span>
            </td>
            <td class="px-4 py-3 text-gray-600 text-xs">{{ formatDate(job.createdAt) }}</td>
            <td class="px-4 py-3">
              <button @click="openDetail(job)" class="p-1.5 rounded hover:bg-gray-100 text-gray-600">
                <Eye class="w-4 h-4" />
              </button>
            </td>
          </tr>
          <tr v-if="paginated.length === 0">
            <td colspan="9" class="px-4 py-8 text-center text-gray-400">No email jobs found</td>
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

    <!-- Create Job Dialog -->
    <div v-if="createDialog" class="fixed inset-0 z-50 flex items-center justify-center">
      <div class="absolute inset-0 bg-black/50" @click="createDialog = false" />
      <div class="relative bg-white rounded-lg shadow-xl w-full max-w-lg mx-4 z-10">
        <div class="flex items-center justify-between p-6 border-b">
          <h3 class="text-lg font-semibold flex items-center gap-2">
            <Plus class="w-5 h-5" />
            Create Email Job
          </h3>
          <button @click="createDialog = false" class="text-gray-400 hover:text-gray-600">
            <X class="w-5 h-5" />
          </button>
        </div>
        <div class="p-6 space-y-4">
          <div class="space-y-1">
            <label class="text-sm font-medium">Type <span class="text-red-500">*</span></label>
            <select v-model="form.type" class="w-full border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-gray-300">
              <option value="">Select type</option>
              <option value="tuition">Tuition</option>
              <option value="eca">ECA & EAS</option>
              <option value="camp">Camp</option>
              <option value="trip">Trip</option>
              <option value="event">Event</option>
              <option value="exam">Exam</option>
            </select>
          </div>
          <div class="space-y-2">
            <label class="text-sm font-medium">Grades <span class="text-red-500">*</span></label>
            <div class="border rounded-md p-3 max-h-40 overflow-y-auto">
              <div class="grid grid-cols-3 gap-2">
                <label v-for="grade in ALL_GRADES" :key="grade" class="flex items-center gap-2 text-sm cursor-pointer">
                  <input type="checkbox" :value="grade" v-model="form.grades" class="rounded" />
                  {{ grade }}
                </label>
              </div>
            </div>
          </div>
          <div class="space-y-1">
            <label class="text-sm font-medium">Subject <span class="text-red-500">*</span></label>
            <input v-model="form.subject" placeholder="Email subject..." class="w-full border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-gray-300" />
          </div>
          <div class="space-y-1">
            <label class="text-sm font-medium">Description</label>
            <textarea v-model="form.description" placeholder="Job description..." rows="3" class="w-full border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-gray-300 resize-none" />
          </div>
        </div>
        <div class="flex justify-end gap-2 px-6 py-4 border-t">
          <button @click="createDialog = false" class="px-4 py-2 text-sm border rounded-md hover:bg-gray-50">Cancel</button>
          <button @click="handleCreate" class="px-4 py-2 text-sm bg-gray-900 text-white rounded-md hover:bg-gray-800">Create Job</button>
        </div>
      </div>
    </div>

    <!-- Detail Dialog -->
    <div v-if="detailDialog" class="fixed inset-0 z-50 flex items-center justify-center">
      <div class="absolute inset-0 bg-black/50" @click="detailDialog = false" />
      <div class="relative bg-white rounded-lg shadow-xl w-full max-w-lg mx-4 z-10">
        <div class="flex items-center justify-between p-6 border-b">
          <h3 class="text-lg font-semibold">Job Details</h3>
          <button @click="detailDialog = false" class="text-gray-400 hover:text-gray-600">
            <X class="w-5 h-5" />
          </button>
        </div>
        <div v-if="selectedJob" class="p-6 space-y-4 text-sm">
          <div class="bg-gray-50 rounded-lg p-4 space-y-3">
            <div class="flex justify-between">
              <span class="text-gray-500">Batch ID</span>
              <span class="font-mono font-medium">{{ selectedJob.batchId }}</span>
            </div>
            <div class="flex justify-between">
              <span class="text-gray-500">Type</span>
              <span class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium" :class="typeBadgeClass(selectedJob.type)">
                {{ typeLabel(selectedJob.type) }}
              </span>
            </div>
            <div class="flex justify-between">
              <span class="text-gray-500">Grade(s)</span>
              <span class="font-medium">{{ selectedJob.grade }}</span>
            </div>
            <div class="flex justify-between">
              <span class="text-gray-500">Status</span>
              <span class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium" :class="statusBadgeClass(selectedJob.status)">
                {{ selectedJob.status.charAt(0).toUpperCase() + selectedJob.status.slice(1) }}
              </span>
            </div>
            <div class="flex justify-between">
              <span class="text-gray-500">Created</span>
              <span class="font-medium">{{ formatDate(selectedJob.createdAt) }}</span>
            </div>
          </div>
          <div class="space-y-2">
            <p class="text-gray-500">Description</p>
            <p class="text-gray-700 bg-gray-50 rounded p-3">{{ selectedJob.description }}</p>
          </div>
          <div class="space-y-2">
            <p class="text-gray-500">Delivery Stats</p>
            <div class="grid grid-cols-3 gap-3">
              <div class="bg-gray-50 rounded p-3 text-center">
                <div class="text-lg font-bold">{{ selectedJob.totalEmails }}</div>
                <div class="text-xs text-gray-500">Total</div>
              </div>
              <div class="bg-green-50 rounded p-3 text-center">
                <div class="text-lg font-bold text-green-600">{{ selectedJob.sentCount }}</div>
                <div class="text-xs text-gray-500">Sent</div>
              </div>
              <div class="bg-red-50 rounded p-3 text-center">
                <div class="text-lg font-bold text-red-600">{{ selectedJob.totalEmails - selectedJob.sentCount }}</div>
                <div class="text-xs text-gray-500">Failed</div>
              </div>
            </div>
          </div>
        </div>
        <div class="flex justify-end px-6 py-4 border-t">
          <button @click="detailDialog = false" class="px-4 py-2 text-sm border rounded-md hover:bg-gray-50">Close</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { Mail, CheckCircle, XCircle, Clock, Search, Plus, Eye, X, ChevronLeft, ChevronRight } from 'lucide-vue-next'
import { toast } from 'vue-sonner'

interface EmailJob {
  id: string
  batchId: string
  type: string
  grade: string
  description: string
  totalEmails: number
  sentCount: number
  status: 'completed' | 'pending' | 'failed'
  createdAt: Date
}

const ALL_GRADES = ['KG1', 'KG2', 'Grade 1', 'Grade 2', 'Grade 3', 'Grade 4', 'Grade 5', 'Grade 6', 'Grade 7', 'Grade 8', 'Grade 9', 'Grade 10', 'Grade 11', 'Grade 12']

const jobs = ref<EmailJob[]>([
  { id: '1', batchId: 'EJ001', type: 'tuition', grade: 'Grade 7', description: 'Term 1 tuition fee payment reminder for Grade 7 students', totalEmails: 45, sentCount: 45, status: 'completed', createdAt: new Date('2025-09-01T08:00:00') },
  { id: '2', batchId: 'EJ002', type: 'eca', grade: 'Grade 8–9', description: 'ECA registration confirmation for Grades 8 and 9', totalEmails: 62, sentCount: 0, status: 'pending', createdAt: new Date('2025-09-05T10:30:00') },
  { id: '3', batchId: 'EJ003', type: 'trip', grade: 'Grade 10', description: 'Field trip payment deadline notice for Grade 10 students', totalEmails: 38, sentCount: 12, status: 'failed', createdAt: new Date('2025-09-08T14:00:00') },
  { id: '4', batchId: 'EJ004', type: 'tuition', grade: 'KG2', description: 'Kindergarten 2 tuition invoice dispatch', totalEmails: 28, sentCount: 0, status: 'pending', createdAt: new Date('2025-09-10T09:00:00') },
  { id: '5', batchId: 'EJ005', type: 'camp', grade: 'Grade 3', description: 'Science camp deposit confirmation for Grade 3', totalEmails: 32, sentCount: 32, status: 'completed', createdAt: new Date('2025-09-12T11:00:00') },
  { id: '6', batchId: 'EJ006', type: 'event', grade: 'Grade 5', description: 'Songkran STEM Festival registration receipt for Grade 5', totalEmails: 41, sentCount: 0, status: 'pending', createdAt: new Date('2025-09-15T08:30:00') },
  { id: '7', batchId: 'EJ007', type: 'exam', grade: 'Grade 12', description: 'Cambridge English Test confirmation for Grade 12 students', totalEmails: 25, sentCount: 25, status: 'completed', createdAt: new Date('2025-09-18T16:00:00') },
])

const staged = ref({ search: '', status: '', type: '' })
const applied = ref({ search: '', status: '', type: '' })

const PER_PAGE = 10
const page = ref(1)

const filtered = computed(() => {
  return jobs.value.filter(j => {
    if (applied.value.search) {
      const q = applied.value.search.toLowerCase()
      if (!j.batchId.toLowerCase().includes(q) && !j.description.toLowerCase().includes(q) && !j.grade.toLowerCase().includes(q)) return false
    }
    if (applied.value.status && j.status !== applied.value.status) return false
    if (applied.value.type && j.type !== applied.value.type) return false
    return true
  })
})

const totalPages = computed(() => Math.max(1, Math.ceil(filtered.value.length / PER_PAGE)))
const startIdx = computed(() => (page.value - 1) * PER_PAGE)
const endIdx = computed(() => startIdx.value + PER_PAGE)
const paginated = computed(() => filtered.value.slice(startIdx.value, endIdx.value))

const completedCount = computed(() => jobs.value.filter(j => j.status === 'completed').length)
const pendingCount = computed(() => jobs.value.filter(j => j.status === 'pending').length)
const failedCount = computed(() => jobs.value.filter(j => j.status === 'failed').length)

function applyFilters() { applied.value = { ...staged.value }; page.value = 1 }
function clearFilters() { staged.value = { search: '', status: '', type: '' }; applied.value = { search: '', status: '', type: '' }; page.value = 1 }

function successRate(job: EmailJob) {
  return job.totalEmails > 0 ? Math.round((job.sentCount / job.totalEmails) * 100) : 0
}

function formatDate(d: Date) {
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
}

function typeBadgeClass(type: string) {
  const map: Record<string, string> = {
    tuition: 'bg-blue-100 text-blue-700',
    eca: 'bg-green-100 text-green-700',
    camp: 'bg-orange-100 text-orange-700',
    trip: 'bg-amber-100 text-amber-700',
    event: 'bg-purple-100 text-purple-700',
    exam: 'bg-gray-100 text-gray-700',
  }
  return map[type] ?? 'bg-gray-100 text-gray-700'
}

function typeLabel(type: string) {
  const map: Record<string, string> = { tuition: 'Tuition', eca: 'ECA & EAS', camp: 'Camp', trip: 'Trip', event: 'Event', exam: 'Exam' }
  return map[type] ?? type
}

function statusBadgeClass(status: string) {
  const map: Record<string, string> = { completed: 'bg-green-100 text-green-700', pending: 'bg-yellow-100 text-yellow-700', failed: 'bg-red-100 text-red-700' }
  return map[status] ?? 'bg-gray-100 text-gray-700'
}

// Create dialog
const createDialog = ref(false)
const form = ref({ type: '', grades: [] as string[], subject: '', description: '' })

function handleCreate() {
  if (!form.value.type) { toast.error('Please select a type'); return }
  if (form.value.grades.length === 0) { toast.error('Please select at least one grade'); return }
  if (!form.value.subject.trim()) { toast.error('Please enter a subject'); return }
  const newJob: EmailJob = {
    id: String(jobs.value.length + 1),
    batchId: `EJ${String(jobs.value.length + 1).padStart(3, '0')}`,
    type: form.value.type,
    grade: form.value.grades.join(', '),
    description: form.value.description || form.value.subject,
    totalEmails: Math.floor(Math.random() * 50) + 10,
    sentCount: 0,
    status: 'pending',
    createdAt: new Date(),
  }
  jobs.value.unshift(newJob)
  createDialog.value = false
  form.value = { type: '', grades: [], subject: '', description: '' }
  toast.success(`Email job ${newJob.batchId} created successfully`)
}

// Detail dialog
const detailDialog = ref(false)
const selectedJob = ref<EmailJob | null>(null)

function openDetail(job: EmailJob) {
  selectedJob.value = job
  detailDialog.value = true
}
</script>
