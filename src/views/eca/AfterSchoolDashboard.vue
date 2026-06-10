<template>
  <div class="space-y-6">
    <!-- Filter Bar -->
    <div class="rounded-lg border bg-white shadow-sm">
      <div class="px-6 py-4 border-b flex items-center gap-3">
        <div class="p-2 bg-primary/10 rounded-lg">
          <Filter class="w-4 h-4 text-primary" />
        </div>
        <div>
          <h3 class="font-semibold text-lg">{{ t('dashboard.dataFilters') }}</h3>
          <p class="text-sm text-gray-500">{{ t('dashboard.filterDescription') }}</p>
          <p v-if="hasAppliedFilters" class="text-xs text-primary mt-0.5">{{ filteredDisplay }}</p>
        </div>
      </div>
      <div class="p-6 space-y-4">
        <div class="flex items-center gap-2 mb-2">
          <span class="text-xs font-medium text-gray-500 uppercase tracking-wide">{{ t('dashboard.filterOptions') }}</span>
          <div class="flex-1 h-px bg-gray-200"></div>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div class="space-y-2">
            <label class="text-sm font-medium">{{ t('dashboard.academicYear') }}</label>
            <select v-model="draftYear" @change="draftTerm = ''" class="filter-select">
              <option value="">{{ t('dashboard.selectYear') }}</option>
              <option v-for="y in yearOptions" :key="y.value" :value="y.value">{{ y.label }}</option>
            </select>
          </div>
          <div class="space-y-2">
            <label class="text-sm font-medium">{{ t('dashboard.term') }}</label>
            <select v-model="draftTerm" :disabled="!draftYear" class="filter-select disabled:opacity-50">
              <option value="">{{ t('dashboard.selectTerm') }}</option>
              <option value="all">All Terms</option>
              <option value="1">Term 1</option>
              <option value="2">Term 2</option>
              <option value="3">Term 3</option>
            </select>
          </div>
        </div>
        <div class="flex justify-end gap-2">
          <button @click="resetFilters" class="inline-flex items-center gap-2 h-9 px-4 text-sm rounded-md border border-gray-300 hover:bg-gray-50 font-medium">
            <RotateCcw class="w-4 h-4" />
            {{ t('dashboard.reset') }}
          </button>
          <button @click="applyFilters" class="h-9 px-8 text-sm rounded-md bg-primary text-white font-medium hover:bg-primary/90">
            {{ t('dashboard.applyFilters') }}
          </button>
        </div>
      </div>
    </div>

    <!-- Key Metrics -->
    <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
      <div class="rounded-lg border bg-white shadow-sm p-6">
        <div class="flex items-center justify-between mb-2">
          <span class="text-sm font-medium text-gray-600">Total Courses</span>
          <FileText class="w-4 h-4 text-gray-400" />
        </div>
        <div class="text-2xl font-bold">24</div>
        <p class="text-xs text-gray-500 mt-1">active courses</p>
      </div>
      <div class="rounded-lg border bg-white shadow-sm p-6">
        <div class="flex items-center justify-between mb-2">
          <span class="text-sm font-medium text-gray-600">Total Registrations</span>
          <Users class="w-4 h-4 text-gray-400" />
        </div>
        <div class="text-2xl font-bold text-blue-600">1,219</div>
        <p class="text-xs text-gray-500 mt-1">34.8% of total students</p>
      </div>
      <div class="rounded-lg border bg-white shadow-sm p-6">
        <div class="flex items-center justify-between mb-2">
          <span class="text-sm font-medium text-gray-600">Total Revenue</span>
          <Coins class="w-4 h-4 text-gray-400" />
        </div>
        <div class="text-2xl font-bold text-green-600">฿367,600</div>
        <p class="text-xs text-gray-500 mt-1">from 24 total activities</p>
      </div>
    </div>

    <!-- Charts Row -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <!-- Registration & Revenue Trends -->
      <div class="rounded-lg border bg-white shadow-sm p-6">
        <h3 class="font-semibold mb-1">Registration &amp; Revenue Trends</h3>
        <p class="text-sm text-gray-500 mb-4">Termly registration count and revenue correlation</p>
        <Bar :data="registrationChartData" :options="registrationChartOptions" class="max-h-[280px]" />
      </div>

      <!-- Activity Popularity -->
      <div class="rounded-lg border bg-white shadow-sm p-6">
        <h3 class="font-semibold mb-1">Activity Popularity</h3>
        <p class="text-sm text-gray-500 mb-4">Student enrollment by activity type</p>
        <div class="flex gap-4 items-center">
          <div class="flex-1 max-h-[240px]">
            <Doughnut :data="popularityChartData" :options="doughnutOptions" />
          </div>
          <div class="space-y-1.5 min-w-[130px]">
            <div v-for="a in activityPopularityData" :key="a.name" class="flex items-center gap-2 text-xs">
              <span class="w-2.5 h-2.5 rounded-full flex-shrink-0" :style="{ background: a.color }"></span>
              <span class="text-gray-600">{{ a.name }}</span>
              <span class="ml-auto font-medium">{{ a.students }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Revenue by Activity -->
      <div class="rounded-lg border bg-white shadow-sm p-6">
        <h3 class="font-semibold mb-1">Revenue by Activity</h3>
        <p class="text-sm text-gray-500 mb-4">Top performing activities by revenue generation</p>
        <Bar :data="revenueChartData" :options="revenueChartOptions" class="max-h-[280px]" />
      </div>

      <!-- Capacity Overview -->
      <div class="rounded-lg border bg-white shadow-sm p-6">
        <h3 class="font-semibold mb-4">Capacity Overview</h3>
        <div class="space-y-4">
          <div v-for="item in capacityData" :key="item.activity">
            <div class="flex justify-between items-center mb-1">
              <span class="text-sm font-medium">{{ item.activity }}</span>
              <span class="text-sm text-gray-500">{{ item.enrolled }}/{{ item.capacity }}</span>
            </div>
            <div class="w-full bg-gray-200 rounded-full h-2">
              <div
                class="h-2 rounded-full transition-all"
                :class="item.utilization >= 95 ? 'bg-red-500' : item.utilization >= 85 ? 'bg-yellow-500' : 'bg-green-500'"
                :style="{ width: item.utilization + '%' }"
              ></div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Performance Alerts -->
    <div class="rounded-lg border bg-white shadow-sm p-6">
      <div class="flex items-center gap-2 mb-4">
        <Clock class="w-5 h-5" />
        <h3 class="font-semibold">Performance Alerts</h3>
      </div>
      <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div class="p-4 bg-red-50 rounded-lg border border-red-200">
          <h4 class="font-medium text-red-800">High Demand Activities</h4>
          <p class="text-sm text-red-600 mt-1">3 activities are at 90%+ capacity. Consider adding more sessions.</p>
          <ul class="text-xs text-red-600 mt-2 space-y-1">
            <li>• Basketball (94% full)</li>
            <li>• Art Studio (91% full)</li>
            <li>• Football (90% full)</li>
          </ul>
        </div>
        <div class="p-4 bg-yellow-50 rounded-lg border border-yellow-200">
          <h4 class="font-medium text-yellow-800">Low Registration</h4>
          <p class="text-sm text-yellow-600 mt-1">2 activities have low enrollment. Marketing needed.</p>
          <ul class="text-xs text-yellow-600 mt-2 space-y-1">
            <li>• Chess (32 students)</li>
            <li>• Coding (29 students)</li>
          </ul>
        </div>
        <div class="p-4 bg-green-50 rounded-lg border border-green-200">
          <h4 class="font-medium text-green-800">Top Performers</h4>
          <p class="text-sm text-green-600 mt-1">Best revenue-generating activities this month.</p>
          <ul class="text-xs text-green-600 mt-2 space-y-1">
            <li>• Swimming (฿25,500)</li>
            <li>• Football (฿21,600)</li>
          </ul>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { Bar, Doughnut } from 'vue-chartjs'
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, ArcElement, Tooltip, Legend } from 'chart.js'
import { Filter, RotateCcw, Users, Coins, FileText, Clock } from 'lucide-vue-next'
import { useAcademicYearStore } from '@/stores/academicYear'

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Tooltip, Legend)

const { t } = useI18n()
const store = useAcademicYearStore()
const yearOptions = computed(() => store.yearOptions)

// Filters
const draftYear = ref('')
const draftTerm = ref('')
const appliedYear = ref('')
const appliedTerm = ref('')

const hasAppliedFilters = computed(() => !!(appliedYear.value || (appliedTerm.value && appliedTerm.value !== 'all')))
const filteredDisplay = computed(() => {
  const parts: string[] = []
  if (appliedYear.value) parts.push(yearOptions.value.find(y => y.value === appliedYear.value)?.label ?? appliedYear.value)
  if (appliedTerm.value && appliedTerm.value !== 'all') parts.push(`Term ${appliedTerm.value}`)
  return 'Filtered: ' + parts.join(', ')
})

function applyFilters() {
  appliedYear.value = draftYear.value
  appliedTerm.value = draftTerm.value
}
function resetFilters() {
  draftYear.value = ''
  draftTerm.value = ''
  appliedYear.value = ''
  appliedTerm.value = ''
}

// Static data
const registrationRaw = [
  { term: 'Term 1', registrations: 763, revenue: 305200 },
  { term: 'Term 2', registrations: 456, revenue: 182400 },
  { term: 'Term 3', registrations: 589, revenue: 235600 }
]

const filteredRegistration = computed(() =>
  appliedTerm.value && appliedTerm.value !== 'all'
    ? registrationRaw.filter(r => r.term === `Term ${appliedTerm.value}`)
    : registrationRaw
)

const registrationChartData = computed(() => ({
  labels: filteredRegistration.value.map(r => r.term),
  datasets: [
    { label: 'Registrations', data: filteredRegistration.value.map(r => r.registrations), backgroundColor: '#8884d8', yAxisID: 'y' },
    { label: 'Revenue (฿)', data: filteredRegistration.value.map(r => r.revenue), backgroundColor: '#82ca9d', yAxisID: 'y1' }
  ]
}))
const registrationChartOptions = {
  responsive: true, maintainAspectRatio: true,
  scales: {
    y: { type: 'linear' as const, position: 'left' as const },
    y1: { type: 'linear' as const, position: 'right' as const, grid: { drawOnChartArea: false } }
  },
  plugins: { legend: { position: 'bottom' as const } }
}

const activityPopularityData = [
  { name: 'Swimming', students: 85, color: '#8884d8' },
  { name: 'Football', students: 72, color: '#82ca9d' },
  { name: 'Art & Craft', students: 68, color: '#ffc658' },
  { name: 'Music', students: 54, color: '#ff7300' },
  { name: 'Basketball', students: 47, color: '#00ff88' },
  { name: 'Drama', students: 38, color: '#8dd1e1' },
  { name: 'Chess', students: 32, color: '#d084d0' },
  { name: 'Coding', students: 29, color: '#ffb347' }
]
const popularityChartData = computed(() => ({
  labels: activityPopularityData.map(a => a.name),
  datasets: [{ data: activityPopularityData.map(a => a.students), backgroundColor: activityPopularityData.map(a => a.color) }]
}))
const doughnutOptions = { responsive: true, maintainAspectRatio: true, plugins: { legend: { display: false } } }

const revenueByActivityData = [
  { activity: 'Swimming', revenue: 25500 },
  { activity: 'Football', revenue: 21600 },
  { activity: 'Art', revenue: 20400 },
  { activity: 'Music', revenue: 16200 },
  { activity: 'Basketball', revenue: 14100 },
  { activity: 'Drama', revenue: 11400 }
]
const revenueChartData = computed(() => ({
  labels: revenueByActivityData.map(r => r.activity),
  datasets: [{ label: 'Revenue', data: revenueByActivityData.map(r => r.revenue), backgroundColor: '#82ca9d' }]
}))
const revenueChartOptions = {
  responsive: true, maintainAspectRatio: true,
  plugins: { legend: { display: false } },
  scales: { y: { ticks: { callback: (v: number) => '฿' + v.toLocaleString() } } }
}

const capacityData = [
  { activity: 'Swimming Pool', enrolled: 85, capacity: 100, utilization: 85 },
  { activity: 'Football Field', enrolled: 72, capacity: 80, utilization: 90 },
  { activity: 'Art Studio', enrolled: 68, capacity: 75, utilization: 91 },
  { activity: 'Music Room', enrolled: 54, capacity: 60, utilization: 90 },
  { activity: 'Basketball Court', enrolled: 47, capacity: 50, utilization: 94 }
]
</script>

<style scoped>
.filter-select {
  @apply w-full h-10 rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary;
}
</style>
