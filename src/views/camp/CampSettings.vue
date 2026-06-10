<template>
  <div class="space-y-6">
    <div class="flex items-center justify-between">
      <div>
        <h2 class="text-xl font-semibold">Camp Registration Settings</h2>
        <p class="text-sm text-gray-500">Configure registration periods for Summer and Winter camps</p>
      </div>
      <button @click="openAddDialog" class="inline-flex items-center gap-2 h-9 px-4 text-sm rounded-md bg-primary text-white font-medium hover:bg-primary/90">
        <Plus class="w-4 h-4" /> Add Academic Year
      </button>
    </div>

    <!-- Camp Periods -->
    <div class="space-y-4">
      <h3 class="text-lg font-semibold">Camp Periods</h3>

      <div v-for="year in activeYears" :key="year" class="rounded-lg border bg-white shadow-sm overflow-hidden">
        <div class="flex items-center justify-between px-6 py-4 cursor-pointer hover:bg-gray-50 border-b" @click="toggleYear(year)">
          <div class="flex items-center gap-3">
            <span class="text-lg font-semibold">Academic Year {{ getYearLabel(year) }}</span>
            <span class="text-xs px-2 py-0.5 rounded-full bg-gray-100 text-gray-600 font-medium">
              {{ (grouped[year] || []).length }} {{ (grouped[year] || []).length === 1 ? 'Period' : 'Periods' }}
            </span>
          </div>
          <ChevronDown class="w-5 h-5 text-gray-400 transition-transform" :class="{ 'rotate-180': expanded.has(year) }" />
        </div>

        <div v-if="expanded.has(year)" class="px-6 pb-6 pt-4 space-y-6">
          <div v-for="season in SEASONS" :key="season" class="space-y-3">
            <h4 class="text-xs font-semibold text-gray-500 uppercase tracking-wide">{{ season }}</h4>

            <div v-for="period in getSeasonPeriods(year, season)" :key="period.id" class="border border-l-4 border-l-primary rounded-lg p-4 space-y-4">
              <div class="flex items-center gap-3">
                <span class="font-semibold text-sm">{{ period.name }}</span>
                <span class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium" :class="statusClass(getPeriodStatus(period))">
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
              <div class="space-y-2">
                <label class="text-sm font-medium">Max Capacity (total participants this period)</label>
                <input type="number" min="1" v-model.number="period.maxCapacity" class="w-40 h-9 rounded-md border border-gray-300 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary" />
              </div>

              <!-- Summary -->
              <div class="p-3 bg-gray-50 rounded-lg text-sm">
                <div class="flex items-center gap-2 mb-2 font-medium"><Clock class="w-4 h-4" />Period Summary</div>
                <div class="grid grid-cols-3 gap-3">
                  <div><span class="text-gray-500">Status: </span><span :class="statusTextClass(getPeriodStatus(period))">{{ getPeriodStatus(period) }}</span></div>
                  <div><span class="text-gray-500">Duration: </span>{{ getDuration(period.openDateStr, period.closeDateStr) }}</div>
                  <div><span class="text-gray-500">Max Capacity: </span><span class="text-primary font-medium">{{ period.maxCapacity }}</span></div>
                </div>
              </div>

              <div class="flex justify-end gap-2">
                <button @click="savePeriod(period)" class="inline-flex items-center gap-2 h-8 px-3 text-xs rounded-md bg-primary text-white font-medium hover:bg-primary/90">
                  <Save class="w-3.5 h-3.5" />Save
                </button>
                <button @click="deleteId = period.id; showDelete = true" class="h-8 w-8 inline-flex items-center justify-center rounded-md bg-red-100 text-red-600 hover:bg-red-200">
                  <Trash2 class="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <p v-if="!getSeasonPeriods(year, season).length" class="text-sm text-gray-400 italic">No {{ season }} period configured.</p>
          </div>
        </div>
      </div>

      <p v-if="!activeYears.length" class="text-center py-8 text-gray-400">No camp periods yet. Click "Add Academic Year" to get started.</p>
    </div>

    <!-- Add Dialog -->
    <div v-if="showAdd" class="fixed inset-0 z-50 flex items-center justify-center">
      <div class="absolute inset-0 bg-black/50" @click="showAdd = false"></div>
      <div class="relative bg-white rounded-lg shadow-xl w-full max-w-md p-6 z-10">
        <h3 class="text-lg font-semibold mb-1">Add New Camp Period</h3>
        <p class="text-sm text-gray-500 mb-4">Select the academic year. Summer and Winter periods will be created automatically.</p>
        <div class="space-y-2">
          <label class="text-sm font-medium">Academic Year</label>
          <select v-model="newYear" class="w-full h-10 rounded-md border border-gray-300 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary">
            <option value="">Select academic year</option>
            <option v-for="y in yearOptions" :key="y.value" :value="y.value">{{ y.label }}</option>
          </select>
          <p v-if="dupError" class="text-sm text-red-600">Camp periods for this academic year already exist.</p>
        </div>
        <div class="flex justify-end gap-2 mt-6">
          <button @click="showAdd = false" class="h-9 px-4 text-sm rounded-md border border-gray-300 hover:bg-gray-50 font-medium">Cancel</button>
          <button @click="confirmAdd" :disabled="!newYear" class="h-9 px-4 text-sm rounded-md bg-primary text-white font-medium hover:bg-primary/90 disabled:opacity-50">Continue</button>
        </div>
      </div>
    </div>

    <!-- Delete Dialog -->
    <div v-if="showDelete" class="fixed inset-0 z-50 flex items-center justify-center">
      <div class="absolute inset-0 bg-black/50" @click="showDelete = false"></div>
      <div class="relative bg-white rounded-lg shadow-xl w-full max-w-md p-6 z-10">
        <div class="flex items-center gap-2 mb-2"><AlertTriangle class="w-5 h-5 text-red-500" /><h3 class="text-lg font-semibold">Delete Camp Period</h3></div>
        <p class="text-sm text-gray-500 mb-6">Are you sure? This action cannot be undone.</p>
        <div class="flex justify-end gap-2">
          <button @click="showDelete = false" class="h-9 px-4 text-sm rounded-md border border-gray-300 hover:bg-gray-50 font-medium">Cancel</button>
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
import { Plus, Save, Trash2, ChevronDown, Clock, AlertTriangle } from 'lucide-vue-next'
import { useAcademicYearStore } from '@/stores/academicYear'

const store = useAcademicYearStore()
const yearOptions = computed(() => store.yearOptions)
const SEASONS = ['Summer', 'Winter'] as const

interface Period { id: string; academicYear: string; season: string; name: string; description: string; openDateStr: string; closeDateStr: string; maxCapacity: number }

const periods = ref<Period[]>([
  { id: '1', academicYear: '2025-2026', season: 'Summer', name: 'Summer Camp 2025-2026', description: 'Summer camp registration for academic year 2025-2026', openDateStr: '2026-04-01', closeDateStr: '2026-04-30', maxCapacity: 150 },
  { id: '2', academicYear: '2025-2026', season: 'Winter', name: 'Winter Camp 2025-2026', description: 'Winter camp registration for academic year 2025-2026', openDateStr: '2025-11-01', closeDateStr: '2025-11-30', maxCapacity: 100 },
])

const activeYears = computed(() => [...new Set(periods.value.map(p => p.academicYear))])
const grouped = computed(() => {
  const r: Record<string, Period[]> = {}
  for (const p of periods.value) { if (!r[p.academicYear]) r[p.academicYear] = []; r[p.academicYear].push(p) }
  return r
})
const expanded = reactive(new Set<string>(['2025-2026']))

function toggleYear(y: string) { expanded.has(y) ? expanded.delete(y) : expanded.add(y) }
function getYearLabel(y: string) { return yearOptions.value.find(o => o.value === y)?.label ?? y }
function getSeasonPeriods(y: string, s: string) { return (grouped.value[y] || []).filter(p => p.season === s) }

function getPeriodStatus(p: Period) {
  const now = new Date()
  if (!p.openDateStr || !p.closeDateStr) return 'Incomplete'
  if (now < new Date(p.openDateStr)) return 'Upcoming'
  if (now > new Date(p.closeDateStr)) return 'Closed'
  return 'Active'
}
function statusClass(s: string) {
  const m: Record<string, string> = { Active: 'bg-green-100 text-green-700', Upcoming: 'bg-blue-100 text-blue-700', Closed: 'bg-gray-100 text-gray-600', Incomplete: 'bg-red-100 text-red-700' }
  return m[s] ?? ''
}
function statusTextClass(s: string) {
  const m: Record<string, string> = { Active: 'text-green-600', Upcoming: 'text-blue-600', Closed: 'text-gray-600', Incomplete: 'text-red-600' }
  return m[s] ?? ''
}
function getDuration(o: string, c: string) {
  if (!o || !c) return 'Not set'
  return Math.ceil((new Date(c).getTime() - new Date(o).getTime()) / 86400000) + ' days'
}
function savePeriod(p: Period) { toast.success(`"${p.name}" saved successfully`) }

// Add
const showAdd = ref(false)
const newYear = ref('')
const dupError = ref(false)
function openAddDialog() { newYear.value = ''; dupError.value = false; showAdd.value = true }
function confirmAdd() {
  if (!newYear.value) return
  if (activeYears.value.includes(newYear.value)) { dupError.value = true; return }
  const ts = Date.now().toString()
  const base = new Date(); base.setDate(base.getDate() + 1); base.setHours(0, 0, 0, 0)
  SEASONS.forEach((s, i) => {
    const open = new Date(base.getTime() + i * 30 * 86400000)
    const close = new Date(open.getTime() + 7 * 86400000)
    periods.value.push({ id: `${ts}-${i}`, academicYear: newYear.value, season: s, name: `${s} Camp ${newYear.value}`, description: `${s} camp registration for ${newYear.value}`, openDateStr: format(open, 'yyyy-MM-dd'), closeDateStr: format(close, 'yyyy-MM-dd'), maxCapacity: 150 })
  })
  expanded.add(newYear.value); showAdd.value = false; newYear.value = ''
}

// Delete
const showDelete = ref(false)
const deleteId = ref<string | null>(null)
function confirmDelete() {
  const p = periods.value.find(x => x.id === deleteId.value)
  periods.value = periods.value.filter(x => x.id !== deleteId.value)
  showDelete.value = false; deleteId.value = null
  if (p) toast.success(`"${p.name}" deleted`)
}
</script>
