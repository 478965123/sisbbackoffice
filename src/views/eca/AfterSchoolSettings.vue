<template>
  <div class="space-y-6">
    <div>
      <h2 class="text-xl font-semibold">ECA &amp; EAS Registration Settings</h2>
      <p class="text-sm text-gray-500">Configure registration periods and global settings for ECA &amp; EAS activities</p>
    </div>

    <!-- Add Period Button -->
    <div class="flex justify-end">
      <button @click="openAddDialog" class="inline-flex items-center gap-2 h-9 px-4 text-sm rounded-md bg-primary text-white font-medium hover:bg-primary/90">
        <Plus class="w-4 h-4" />
        Add Registration Period
      </button>
    </div>

    <!-- Academic Year Groups -->
    <div class="space-y-4">
      <h3 class="text-lg font-semibold">Registration Periods</h3>

      <div
        v-for="academicYear in activeAcademicYears"
        :key="academicYear"
        class="rounded-lg border bg-white shadow-sm overflow-hidden"
      >
        <!-- Year Header -->
        <div
          class="flex items-center justify-between px-6 py-4 cursor-pointer hover:bg-gray-50 border-b"
          @click="toggleYear(academicYear)"
        >
          <div class="flex items-center gap-3">
            <h3 class="text-lg font-semibold">Academic Year {{ getYearLabel(academicYear) }}</h3>
            <span class="text-xs px-2 py-0.5 rounded-full bg-gray-100 text-gray-600 font-medium">
              {{ (groupedPeriods[academicYear] || []).length }} Periods
            </span>
          </div>
          <ChevronDown class="w-5 h-5 text-gray-400 transition-transform" :class="{ 'rotate-180': expandedYears.has(academicYear) }" />
        </div>

        <!-- Year Content -->
        <div v-if="expandedYears.has(academicYear)" class="px-6 pb-6 space-y-6 pt-4">
          <div v-for="term in ['Term 1', 'Term 2', 'Term 3']" :key="term" class="space-y-3">
            <div class="flex items-center justify-between">
              <h4 class="text-xs font-semibold text-gray-500 uppercase tracking-wide">{{ term }}</h4>
              <button
                @click="addPeriodToTerm(academicYear, term)"
                class="inline-flex items-center gap-1 h-7 px-2 text-xs rounded-md border border-gray-300 hover:bg-gray-50 font-medium"
              >
                <Plus class="w-3 h-3" />
                Add Period
              </button>
            </div>

            <!-- Period Cards -->
            <div
              v-for="period in getTermPeriods(academicYear, term)"
              :key="period.id"
              class="border border-l-4 border-l-primary rounded-lg p-4 space-y-4"
            >
              <div class="flex items-center gap-3">
                <span class="font-semibold text-sm">{{ period.name }}</span>
                <span class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium" :class="periodStatusClass(getPeriodStatus(period))">
                  {{ getPeriodStatus(period) }}
                </span>
              </div>

              <div class="space-y-2">
                <label class="text-sm font-medium">Period Name</label>
                <input v-model="period.name" class="w-full h-9 rounded-md border border-gray-300 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary" />
              </div>
              <div class="space-y-2">
                <label class="text-sm font-medium">Description</label>
                <textarea v-model="period.description" rows="2" class="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary resize-none"></textarea>
              </div>

              <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div class="space-y-2">
                  <label class="text-sm font-medium">Registration Opens</label>
                  <input type="date" v-model="period.openDateStr" class="w-full h-9 rounded-md border border-gray-300 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary" />
                </div>
                <div class="space-y-2">
                  <label class="text-sm font-medium">Registration Closes</label>
                  <input type="date" v-model="period.closeDateStr" :min="period.openDateStr" class="w-full h-9 rounded-md border border-gray-300 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary" />
                </div>
              </div>

              <!-- School Levels -->
              <div class="space-y-2">
                <label class="text-sm font-medium">School Levels</label>
                <div class="grid grid-cols-3 gap-3">
                  <div v-for="level in ['NK', 'Pri', 'SF']" :key="level" class="flex items-center justify-between p-3 border rounded-lg">
                    <span class="text-sm">{{ level }}</span>
                    <button
                      @click="toggleSchoolLevel(period, level)"
                      :class="period.schoolLevels.includes(level) ? 'bg-primary' : 'bg-gray-200'"
                      class="relative inline-flex h-5 w-9 rounded-full transition-colors"
                    >
                      <span class="inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform mt-0.5"
                        :class="period.schoolLevels.includes(level) ? 'translate-x-4' : 'translate-x-0.5'"></span>
                    </button>
                  </div>
                </div>
              </div>

              <!-- Summary -->
              <div class="p-3 bg-gray-50 rounded-lg text-sm">
                <div class="flex items-center gap-2 mb-2 font-medium">
                  <Clock class="w-4 h-4" />
                  Period Summary
                </div>
                <div class="grid grid-cols-3 gap-3">
                  <div>
                    <span class="text-gray-500">Status: </span>
                    <span :class="periodStatusTextClass(getPeriodStatus(period))">{{ getPeriodStatus(period) }}</span>
                  </div>
                  <div>
                    <span class="text-gray-500">Duration: </span>
                    {{ getDuration(period.openDateStr, period.closeDateStr) }}
                  </div>
                  <div>
                    <span class="text-gray-500">Levels: </span>
                    <span :class="period.schoolLevels.length > 0 ? 'text-green-600' : 'text-red-600'">
                      {{ period.schoolLevels.length > 0 ? period.schoolLevels.join(', ') : 'None' }}
                    </span>
                  </div>
                </div>
              </div>

              <!-- Actions -->
              <div class="flex justify-end gap-2">
                <button @click="savePeriod(period)" class="inline-flex items-center gap-2 h-8 px-3 text-xs rounded-md bg-primary text-white font-medium hover:bg-primary/90">
                  <Save class="w-3.5 h-3.5" />
                  Save
                </button>
                <button @click="deletePeriodId = period.id; showDeleteDialog = true" class="h-8 w-8 inline-flex items-center justify-center rounded-md bg-red-100 text-red-600 hover:bg-red-200">
                  <Trash2 class="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <p v-if="getTermPeriods(academicYear, term).length === 0" class="text-sm text-gray-400 text-center py-3 border border-dashed rounded-lg">
              No periods for {{ term }} yet
            </p>
          </div>
        </div>
      </div>

      <p v-if="activeAcademicYears.length === 0" class="text-center py-8 text-gray-400">
        No registration periods configured. Click "Add Registration Period" to get started.
      </p>
    </div>

    <!-- Add Period Dialog -->
    <div v-if="showAddDialog" class="fixed inset-0 z-50 flex items-center justify-center">
      <div class="absolute inset-0 bg-black/50" @click="showAddDialog = false"></div>
      <div class="relative bg-white rounded-lg shadow-xl w-full max-w-md p-6 z-10">
        <h3 class="text-lg font-semibold mb-1">Add New Registration Period</h3>
        <p class="text-sm text-gray-500 mb-4">Select the academic year for the new registration period</p>
        <div class="space-y-2">
          <label class="text-sm font-medium">Academic Year</label>
          <select v-model="newPeriodYear" class="w-full h-10 rounded-md border border-gray-300 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary">
            <option value="">Select academic year</option>
            <option v-for="y in yearOptions" :key="y.value" :value="y.value">{{ y.label }}</option>
          </select>
          <p v-if="duplicateYearError" class="text-sm text-red-600">Registration periods for this academic year already exist.</p>
        </div>
        <div class="flex justify-end gap-2 mt-6">
          <button @click="showAddDialog = false" class="h-9 px-4 text-sm rounded-md border border-gray-300 hover:bg-gray-50 font-medium">Cancel</button>
          <button @click="confirmAddPeriod" :disabled="!newPeriodYear" class="h-9 px-4 text-sm rounded-md bg-primary text-white font-medium hover:bg-primary/90 disabled:opacity-50">Continue</button>
        </div>
      </div>
    </div>

    <!-- Delete Dialog -->
    <div v-if="showDeleteDialog" class="fixed inset-0 z-50 flex items-center justify-center">
      <div class="absolute inset-0 bg-black/50" @click="showDeleteDialog = false"></div>
      <div class="relative bg-white rounded-lg shadow-xl w-full max-w-md p-6 z-10">
        <div class="flex items-center gap-2 mb-2">
          <AlertTriangle class="w-5 h-5 text-red-500" />
          <h3 class="text-lg font-semibold">Delete Registration Period</h3>
        </div>
        <p class="text-sm text-gray-500 mb-6">Are you sure? This action cannot be undone.</p>
        <div class="flex justify-end gap-2">
          <button @click="showDeleteDialog = false" class="h-9 px-4 text-sm rounded-md border border-gray-300 hover:bg-gray-50 font-medium">Cancel</button>
          <button @click="confirmDelete" class="h-9 px-4 text-sm rounded-md bg-red-600 text-white font-medium hover:bg-red-700">Delete</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, reactive } from 'vue'
import { format } from 'date-fns'
import { toast } from 'vue-sonner'
import { Plus, Trash2, Save, ChevronDown, Clock, AlertTriangle } from 'lucide-vue-next'
import { useAcademicYearStore } from '@/stores/academicYear'

const store = useAcademicYearStore()
const yearOptions = computed(() => store.yearOptions)

interface Period {
  id: string
  academicYear: string
  term: string
  name: string
  description: string
  openDateStr: string
  closeDateStr: string
  isActive: boolean
  schoolLevels: string[]
}

function toStr(d: Date | null): string {
  return d ? format(d, 'yyyy-MM-dd') : ''
}

const periods = ref<Period[]>([
  { id: '1', academicYear: '2025-2026', term: 'Term 1', name: 'Term 1 Registration 2025-2026', description: 'ECA & EAS registration for Term 1 (Aug–Dec 2025)', openDateStr: '2025-07-01', closeDateStr: '2025-07-31', isActive: true, schoolLevels: ['NK', 'Pri', 'SF'] },
  { id: '2', academicYear: '2025-2026', term: 'Term 2', name: 'Term 2 Registration 2025-2026', description: 'ECA & EAS registration for Term 2 (Jan–Mar 2026)', openDateStr: '2025-12-01', closeDateStr: '2025-12-31', isActive: false, schoolLevels: ['Pri', 'SF'] },
  { id: '3', academicYear: '2025-2026', term: 'Term 3', name: 'Term 3 Registration 2025-2026', description: 'ECA & EAS registration for Term 3 (Apr–Jul 2026)', openDateStr: '2026-03-01', closeDateStr: '2026-03-31', isActive: false, schoolLevels: ['NK', 'Pri', 'SF'] }
])

const activeAcademicYears = computed(() => [...new Set(periods.value.map(p => p.academicYear))])
const groupedPeriods = computed(() => {
  const result: Record<string, Period[]> = {}
  for (const p of periods.value) {
    if (!result[p.academicYear]) result[p.academicYear] = []
    result[p.academicYear].push(p)
  }
  return result
})

const expandedYears = reactive(new Set<string>(['2025-2026']))

function toggleYear(y: string) {
  if (expandedYears.has(y)) expandedYears.delete(y)
  else expandedYears.add(y)
}

function getTermPeriods(year: string, term: string): Period[] {
  return (groupedPeriods.value[year] || []).filter(p => p.term === term)
}

function getYearLabel(y: string): string {
  return yearOptions.value.find(o => o.value === y)?.label ?? y
}

function getPeriodStatus(p: Period): string {
  const now = new Date()
  if (!p.openDateStr || !p.closeDateStr) return 'Incomplete'
  const open = new Date(p.openDateStr)
  const close = new Date(p.closeDateStr)
  if (now < open) return 'Upcoming'
  if (now > close) return 'Closed'
  return 'Active'
}

function periodStatusClass(status: string): string {
  const m: Record<string, string> = { Active: 'bg-green-100 text-green-700', Upcoming: 'bg-blue-100 text-blue-700', Closed: 'bg-gray-100 text-gray-600', Incomplete: 'bg-red-100 text-red-700' }
  return m[status] ?? 'bg-gray-100 text-gray-700'
}
function periodStatusTextClass(status: string): string {
  const m: Record<string, string> = { Active: 'text-green-600', Upcoming: 'text-blue-600', Closed: 'text-gray-600', Incomplete: 'text-red-600' }
  return m[status] ?? 'text-gray-600'
}

function getDuration(open: string, close: string): string {
  if (!open || !close) return 'Not set'
  const days = Math.ceil((new Date(close).getTime() - new Date(open).getTime()) / (1000 * 60 * 60 * 24))
  return `${days} days`
}

function toggleSchoolLevel(p: Period, level: string) {
  if (p.schoolLevels.includes(level)) p.schoolLevels = p.schoolLevels.filter(l => l !== level)
  else p.schoolLevels = [...p.schoolLevels, level]
}

function savePeriod(p: Period) {
  toast.success(`"${p.name}" saved successfully`)
}

// Add Dialog
const showAddDialog = ref(false)
const newPeriodYear = ref('')
const duplicateYearError = ref(false)

function openAddDialog() {
  newPeriodYear.value = ''
  duplicateYearError.value = false
  showAddDialog.value = true
}

function confirmAddPeriod() {
  if (!newPeriodYear.value) return
  if (activeAcademicYears.value.includes(newPeriodYear.value)) {
    duplicateYearError.value = true
    return
  }
  const ts = Date.now().toString()
  const termNames = ['Term 1', 'Term 2', 'Term 3']
  termNames.forEach((term, i) => {
    const base = new Date()
    base.setDate(base.getDate() + 1 + i * 30)
    const close = new Date(base)
    close.setDate(close.getDate() + 7)
    periods.value.push({
      id: `${ts}-${i + 1}`,
      academicYear: newPeriodYear.value,
      term,
      name: `${term} Registration ${newPeriodYear.value}`,
      description: `ECA & EAS registration for ${term}`,
      openDateStr: format(base, 'yyyy-MM-dd'),
      closeDateStr: format(close, 'yyyy-MM-dd'),
      isActive: false,
      schoolLevels: ['NK', 'Pri', 'SF']
    })
  })
  expandedYears.add(newPeriodYear.value)
  showAddDialog.value = false
  newPeriodYear.value = ''
}

function addPeriodToTerm(academicYear: string, term: string) {
  const ts = Date.now().toString()
  const existingCount = getTermPeriods(academicYear, term).length
  const base = new Date()
  base.setDate(base.getDate() + 1)
  const close = new Date(base)
  close.setDate(close.getDate() + 7)
  periods.value.push({
    id: `${ts}-new`,
    academicYear,
    term,
    name: `${term} Registration ${academicYear} (Round ${existingCount + 1})`,
    description: '',
    openDateStr: format(base, 'yyyy-MM-dd'),
    closeDateStr: format(close, 'yyyy-MM-dd'),
    isActive: false,
    schoolLevels: ['NK', 'Pri', 'SF']
  })
}

// Delete Dialog
const showDeleteDialog = ref(false)
const deletePeriodId = ref<string | null>(null)

function confirmDelete() {
  if (deletePeriodId.value) {
    const p = periods.value.find(x => x.id === deletePeriodId.value)
    periods.value = periods.value.filter(x => x.id !== deletePeriodId.value)
    deletePeriodId.value = null
    showDeleteDialog.value = false
    if (p) toast.success(`"${p.name}" deleted successfully`)
  }
}
</script>
