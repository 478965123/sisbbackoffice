<template>
  <div class="space-y-6">
    <!-- Filter Bar -->
    <Card>
      <CardHeader>
        <div class="flex items-center gap-3">
          <div class="p-2 bg-primary/10 rounded-lg">
            <Filter class="w-4 h-4 text-primary" />
          </div>
          <div>
            <CardTitle class="text-lg">{{ t('dashboard.dataFilters') }}</CardTitle>
            <p class="text-sm text-gray-500 mt-1">{{ t('dashboard.filterDescription') }}</p>
            <p v-if="hasAppliedFilters" class="text-xs text-primary mt-1">
              {{ filteredDisplay }}
            </p>
          </div>
        </div>
      </CardHeader>
      <CardContent class="space-y-6">
        <!-- Main Filters -->
        <div class="space-y-4">
          <div class="flex items-center gap-2">
            <h3 class="text-sm font-medium text-gray-500 uppercase tracking-wide">
              {{ t('dashboard.filterOptions') }}
            </h3>
            <div class="flex-1 h-px bg-gray-200"></div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <!-- Academic Year -->
            <div class="space-y-2">
              <label class="text-sm font-medium">{{ t('dashboard.academicYear') }}</label>
              <select
                v-model="draftFilters.selectedYear"
                @change="handleYearChange(draftFilters.selectedYear)"
                class="w-full h-10 rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="">{{ t('dashboard.selectYear') }}</option>
                <option v-for="year in yearOptions" :key="year.value" :value="year.value">
                  {{ year.label }}
                </option>
              </select>
            </div>

            <!-- Term -->
            <div class="space-y-2">
              <label class="text-sm font-medium">{{ t('dashboard.term') }}</label>
              <select
                v-model="draftFilters.selectedTerm"
                @change="handleTermChange(draftFilters.selectedTerm)"
                :disabled="!draftFilters.selectedYear"
                class="w-full h-10 rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <option value="">{{ t('dashboard.selectTerm') }}</option>
                <option value="all">All Terms</option>
                <option v-for="term in draftAvailableTerms" :key="term.value" :value="term.value">
                  {{ term.label }}
                </option>
              </select>
            </div>

            <!-- From Date -->
            <div class="space-y-2">
              <label class="text-sm font-medium">From</label>
              <input
                type="date"
                v-model="fromDateStr"
                class="w-full h-10 rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>

            <!-- To Date -->
            <div class="space-y-2">
              <label class="text-sm font-medium">To</label>
              <input
                type="date"
                v-model="toDateStr"
                :min="fromDateStr"
                class="w-full h-10 rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
          </div>
        </div>

        <!-- Quick Actions -->
        <div class="space-y-4">
          <div class="flex items-center gap-2">
            <h3 class="text-sm font-medium text-gray-500 uppercase tracking-wide">Quick Actions</h3>
            <div class="flex-1 h-px bg-gray-200"></div>
          </div>

          <div class="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div class="flex flex-wrap gap-2">
              <button
                @click="setLast30Days"
                class="inline-flex items-center gap-1.5 h-9 px-3 text-xs rounded-md bg-gray-100 hover:bg-gray-200 font-medium transition-colors"
              >
                <CalendarIcon class="w-3 h-3" />
                {{ t('dashboard.last30Days') }}
              </button>
              <button
                @click="setCurrentAcademicYear"
                class="inline-flex items-center gap-1.5 h-9 px-3 text-xs rounded-md bg-gray-100 hover:bg-gray-200 font-medium transition-colors"
              >
                <GraduationCap class="w-3 h-3" />
                {{ t('dashboard.currentAcademicYear') }}
              </button>
            </div>

            <div class="flex gap-2">
              <button
                @click="applyFilters"
                class="h-9 px-6 text-sm rounded-md bg-primary text-white font-medium hover:bg-primary/90 transition-colors"
              >
                {{ t('dashboard.applyFilters') }}
              </button>
              <button
                @click="resetFilters"
                class="inline-flex items-center gap-2 h-9 px-4 text-sm rounded-md border border-gray-300 hover:bg-gray-50 font-medium transition-colors"
              >
                <RotateCcw class="w-4 h-4" />
                {{ t('dashboard.reset') }}
              </button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>

    <!-- Key Metrics -->
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
      <!-- Students Paid -->
      <Card class="cursor-pointer hover:shadow-lg transition-shadow" @click="$router.push('/tuition/payment-history?status=paid')">
        <CardHeader class="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle class="text-sm font-medium">{{ t('dashboard.studentsPaid') }}</CardTitle>
          <div class="flex items-center gap-2">
            <Users class="h-4 w-4 text-gray-400" />
            <ChevronRight class="h-4 w-4 text-gray-400" />
          </div>
        </CardHeader>
        <CardContent>
          <div class="text-2xl font-bold text-green-600">{{ paidStudents.toLocaleString() }}</div>
          <p class="text-xs text-gray-500">
            {{ hasAppliedFilters ? filteredDisplay : t('dashboard.ofTotalStudents', { percent: paidStudentsPercentage }) }}
          </p>
        </CardContent>
      </Card>

      <!-- Students Unpaid -->
      <Card class="cursor-pointer hover:shadow-lg transition-shadow" @click="$router.push('/tuition/payment-history?status=unpaid')">
        <CardHeader class="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle class="text-sm font-medium">{{ t('dashboard.studentsUnpaid') }}</CardTitle>
          <div class="flex items-center gap-2">
            <UserX class="h-4 w-4 text-gray-400" />
            <ChevronRight class="h-4 w-4 text-gray-400" />
          </div>
        </CardHeader>
        <CardContent>
          <div class="text-2xl font-bold text-red-600">{{ unpaidStudents.toLocaleString() }}</div>
          <p class="text-xs text-gray-500">
            {{ hasAppliedFilters ? filteredDisplay : t('dashboard.ofTotalStudents', { percent: unpaidStudentsPercentage }) }}
          </p>
        </CardContent>
      </Card>

      <!-- Total Revenue -->
      <Card>
        <CardHeader class="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle class="text-sm font-medium">{{ t('dashboard.totalRevenue') }}</CardTitle>
          <Coins class="h-4 w-4 text-gray-400" />
        </CardHeader>
        <CardContent>
          <div class="text-2xl font-bold text-green-600">฿7,350,000</div>
          <p class="text-xs text-gray-500">
            {{ hasAppliedFilters ? filteredDisplay : `${revenuePercentageOfYear}% ${t('dashboard.fromTotalRevenueOfYear')}` }}
          </p>
        </CardContent>
      </Card>

      <!-- Yearly Payments -->
      <Card>
        <CardHeader class="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle class="text-sm font-medium">{{ t('dashboard.yearlyPayments') }}</CardTitle>
          <CalendarIcon class="h-4 w-4 text-gray-400" />
        </CardHeader>
        <CardContent>
          <div class="text-2xl font-bold text-blue-600">1,245</div>
          <p class="text-xs text-gray-500">{{ hasAppliedFilters ? filteredDisplay : '฿5,000,000' }}</p>
          <p class="text-xs text-gray-500 mt-1">68% {{ t('dashboard.ofTotalPayments') }}</p>
        </CardContent>
      </Card>

      <!-- Termly Payments -->
      <Card>
        <CardHeader class="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle class="text-sm font-medium">{{ t('dashboard.termlyPayments') }}</CardTitle>
          <CreditCard class="h-4 w-4 text-gray-400" />
        </CardHeader>
        <CardContent>
          <div class="text-2xl font-bold text-blue-600">582</div>
          <p class="text-xs text-gray-500">{{ hasAppliedFilters ? filteredDisplay : '฿2,350,000' }}</p>
          <p class="text-xs text-gray-500 mt-1">32% {{ t('dashboard.ofTotalPayments') }}</p>
        </CardContent>
      </Card>
    </div>

    <!-- Revenue by Term -->
    <Card>
      <CardHeader>
        <CardTitle>{{ t('dashboard.revenueByTerm') }}</CardTitle>
        <p class="text-sm text-gray-500">{{ filteredDisplay }}</p>
      </CardHeader>
      <CardContent>
        <Bar :data="termRevenueChartData" :options="termRevenueChartOptions" class="max-h-[300px]" />
      </CardContent>
    </Card>

    <!-- Charts row -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <!-- Payment Type Distribution -->
      <Card>
        <CardHeader>
          <CardTitle>{{ t('dashboard.paymentTypeDistribution') }}</CardTitle>
          <p class="text-sm text-gray-500">{{ filteredDisplay }}</p>
        </CardHeader>
        <CardContent>
          <Bar :data="paymentTypeChartData" :options="paymentTypeChartOptions" class="max-h-[300px]" />
        </CardContent>
      </Card>

      <!-- Payment Channels -->
      <Card>
        <CardHeader>
          <CardTitle>{{ t('dashboard.paymentChannels') }}</CardTitle>
          <p class="text-sm text-gray-500">{{ filteredDisplay }}</p>
        </CardHeader>
        <CardContent>
          <div class="flex gap-6 items-center">
            <div class="flex-1 max-h-[260px]">
              <Doughnut :data="paymentChannelChartData" :options="doughnutOptions" />
            </div>
            <div class="space-y-2 min-w-[140px]">
              <div v-for="ch in paymentChannels" :key="ch.name" class="flex items-center gap-2 text-sm">
                <span class="w-3 h-3 rounded-full flex-shrink-0" :style="{ background: ch.color }"></span>
                <span class="text-gray-600">{{ ch.name }}</span>
                <span class="ml-auto font-medium">{{ ch.value }}%</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>

    <!-- Recent Activity -->
    <Card>
      <CardHeader>
        <CardTitle>{{ t('dashboard.recentPaymentActivity') }}</CardTitle>
        <p class="text-sm text-gray-500">{{ filteredDisplay }}</p>
      </CardHeader>
      <CardContent>
        <div class="space-y-4">
          <div
            v-for="(payment, index) in recentPayments"
            :key="index"
            class="flex items-center justify-between border-b pb-2 last:border-b-0"
          >
            <div>
              <p class="font-medium">{{ payment.student }}</p>
              <p class="text-sm text-gray-500">
                {{ payment.type === 'Yearly' ? t('dashboard.yearlyPayment') : t('dashboard.termlyPayment') }}
              </p>
            </div>
            <div class="text-right">
              <p class="font-medium">{{ payment.amount }}</p>
              <p class="text-sm text-gray-500">{{ payment.time }}</p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, reactive } from 'vue'
import { useI18n } from 'vue-i18n'
import { subDays, format } from 'date-fns'
import { Bar, Doughnut } from 'vue-chartjs'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Tooltip,
  Legend,
  Title
} from 'chart.js'
import {
  Users,
  Coins,
  Calendar as CalendarIcon,
  CreditCard,
  Filter,
  RotateCcw,
  GraduationCap,
  UserX,
  ChevronRight
} from 'lucide-vue-next'
import { useAcademicYearStore } from '@/stores/academicYear'
import Card from '@/components/ui/Card.vue'
import CardHeader from '@/components/ui/CardHeader.vue'
import CardTitle from '@/components/ui/CardTitle.vue'
import CardContent from '@/components/ui/CardContent.vue'

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Tooltip, Legend, Title)

// ─── I18N & STORE ────────────────────────────────────────────────────────────
const { t } = useI18n()
const academicYearStore = useAcademicYearStore()

// ─── STATIC DATA ─────────────────────────────────────────────────────────────
const paidStudents = 2847
const unpaidStudents = 438
const totalStudents = paidStudents + unpaidStudents
const paidStudentsPercentage = ((paidStudents / totalStudents) * 100).toFixed(1)
const unpaidStudentsPercentage = ((unpaidStudents / totalStudents) * 100).toFixed(1)

const termRevenueRaw = [
  { term: 'Term 1', amount: 2450000 },
  { term: 'Term 2', amount: 2380000 },
  { term: 'Term 3', amount: 2520000 }
]
const paymentDataRaw = [
  { term: 'Term 1', yearly: 280, termly: 170 },
  { term: 'Term 2', yearly: 250, termly: 170 },
  { term: 'Term 3', yearly: 300, termly: 180 }
]

const currentRevenue = 7350000
const totalAcademicYearRevenue = termRevenueRaw.reduce((s, t) => s + t.amount, 0)
const revenuePercentageOfYear = ((currentRevenue / totalAcademicYearRevenue) * 100).toFixed(1)

const recentPayments = [
  { student: 'John Smith', amount: '฿125,000', type: 'Yearly', time: '2 hours ago' },
  { student: 'Sarah Wilson', amount: '฿42,000', type: 'Termly', time: '4 hours ago' },
  { student: 'Mike Johnson', amount: '฿125,000', type: 'Yearly', time: '6 hours ago' },
  { student: 'Lisa Chen', amount: '฿42,000', type: 'Termly', time: '8 hours ago' },
  { student: 'David Brown', amount: '฿125,000', type: 'Yearly', time: '1 day ago' }
]

// ─── TYPES ────────────────────────────────────────────────────────────────────
interface TermOption {
  value: string
  label: string
  startDate: Date
  endDate: Date
}

interface DashboardFilters {
  selectedYear: string
  selectedTerm: string
}

// ─── STATE ────────────────────────────────────────────────────────────────────
const draftFilters = reactive<DashboardFilters>({ selectedYear: '', selectedTerm: '' })
const appliedFilters = reactive<DashboardFilters>({ selectedYear: '', selectedTerm: '' })
const fromDateStr = ref('')
const toDateStr = ref('')
const appliedFromDate = ref('')
const appliedToDate = ref('')

// ─── COMPUTED: Academic Year Options ─────────────────────────────────────────
const yearOptions = computed(() => academicYearStore.yearOptions)
const currentYear = computed(() => academicYearStore.currentYear)

// ─── HELPERS ─────────────────────────────────────────────────────────────────
function getTermsForYear(academicYear: string): TermOption[] {
  const parts = academicYear.split('-').map(Number)
  if (parts.length < 2 || !parts[0] || !parts[1]) return []
  const [startYear, endYear] = parts
  return [
    { value: 'term1', label: 'Term 1', startDate: new Date(startYear, 7, 1), endDate: new Date(startYear, 11, 31) },
    { value: 'term2', label: 'Term 2', startDate: new Date(endYear, 0, 1), endDate: new Date(endYear, 2, 31) },
    { value: 'term3', label: 'Term 3', startDate: new Date(endYear, 3, 1), endDate: new Date(endYear, 6, 31) }
  ]
}

function formatDate(d: Date) {
  return format(d, 'yyyy-MM-dd')
}

// ─── COMPUTED: draft terms ────────────────────────────────────────────────────
const draftAvailableTerms = computed(() => getTermsForYear(draftFilters.selectedYear))

const draftSelectedTermOption = computed(() =>
  draftAvailableTerms.value.find(t => t.value === draftFilters.selectedTerm)
)

// ─── COMPUTED: applied derived ────────────────────────────────────────────────
const appliedAvailableTerms = computed(() => getTermsForYear(appliedFilters.selectedYear || currentYear.value))

const appliedSelectedTermOption = computed(() =>
  appliedAvailableTerms.value.find(t => t.value === appliedFilters.selectedTerm)
)

// ─── COMPUTED: has filters ────────────────────────────────────────────────────
const hasAppliedFilters = computed(() =>
  Boolean(
    appliedFilters.selectedYear ||
    (appliedFilters.selectedTerm && appliedFilters.selectedTerm !== 'all') ||
    appliedFromDate.value
  )
)

// ─── COMPUTED: filteredDisplay ────────────────────────────────────────────────
const filteredDisplay = computed(() => {
  if (!hasAppliedFilters.value) return t('dashboard.allData')
  const parts: string[] = []
  if (appliedFilters.selectedYear) {
    parts.push(yearOptions.value.find(y => y.value === appliedFilters.selectedYear)?.label ?? appliedFilters.selectedYear)
  }
  if (appliedFilters.selectedTerm && appliedFilters.selectedTerm !== 'all') {
    parts.push(appliedSelectedTermOption.value?.label ?? 'Term')
  }
  if (appliedFromDate.value) {
    const label = appliedToDate.value
      ? `${appliedFromDate.value} - ${appliedToDate.value}`
      : `From ${appliedFromDate.value}`
    parts.push(label)
  }
  return 'Filtered: ' + parts.join(', ')
})

// ─── COMPUTED: filtered chart data ───────────────────────────────────────────
const filteredTermRevenue = computed(() => {
  if (appliedSelectedTermOption.value) {
    return termRevenueRaw.filter(d => d.term === appliedSelectedTermOption.value!.label)
  }
  return termRevenueRaw
})

const filteredPaymentData = computed(() => {
  if (appliedSelectedTermOption.value) {
    return paymentDataRaw.filter(d => d.term === appliedSelectedTermOption.value!.label)
  }
  return paymentDataRaw
})

// ─── CHART DATA ───────────────────────────────────────────────────────────────
const termRevenueChartData = computed(() => ({
  labels: filteredTermRevenue.value.map(d => d.term),
  datasets: [{
    label: 'Revenue',
    data: filteredTermRevenue.value.map(d => d.amount),
    backgroundColor: '#8884d8'
  }]
}))

const termRevenueChartOptions = {
  responsive: true,
  maintainAspectRatio: true,
  plugins: { legend: { display: false } },
  scales: {
    y: {
      ticks: { callback: (v: number) => v.toLocaleString() }
    }
  }
}

const paymentTypeChartData = computed(() => ({
  labels: filteredPaymentData.value.map(d => d.term),
  datasets: [
    { label: 'Yearly', data: filteredPaymentData.value.map(d => d.yearly), backgroundColor: '#8884d8' },
    { label: 'Termly', data: filteredPaymentData.value.map(d => d.termly), backgroundColor: '#82ca9d' }
  ]
}))

const paymentTypeChartOptions = {
  responsive: true,
  maintainAspectRatio: true,
  plugins: { legend: { position: 'bottom' as const } }
}

const paymentChannels = computed(() => [
  { name: t('dashboard.creditCard'), value: 45, color: '#8884d8' },
  { name: t('dashboard.promptPay'), value: 30, color: '#82ca9d' },
  { name: t('dashboard.bankCounter'), value: 15, color: '#ffc658' },
  { name: t('dashboard.wechatPay'), value: 7, color: '#ff7300' },
  { name: t('dashboard.alipay'), value: 3, color: '#00ff88' }
])

const paymentChannelChartData = computed(() => ({
  labels: paymentChannels.value.map(c => c.name),
  datasets: [{
    data: paymentChannels.value.map(c => c.value),
    backgroundColor: paymentChannels.value.map(c => c.color)
  }]
}))

const doughnutOptions = {
  responsive: true,
  maintainAspectRatio: true,
  plugins: { legend: { display: false } }
}

// ─── METHODS ─────────────────────────────────────────────────────────────────
function handleYearChange(year: string) {
  draftFilters.selectedYear = year
  draftFilters.selectedTerm = ''
  if (year) {
    const terms = getTermsForYear(year)
    if (terms.length) {
      fromDateStr.value = formatDate(terms[0].startDate)
      toDateStr.value = formatDate(terms[terms.length - 1].endDate)
    }
  } else {
    fromDateStr.value = ''
    toDateStr.value = ''
  }
}

function handleTermChange(term: string) {
  draftFilters.selectedTerm = term
  if (term && term !== 'all') {
    const termOption = draftAvailableTerms.value.find(t => t.value === term)
    if (termOption) {
      fromDateStr.value = formatDate(termOption.startDate)
      toDateStr.value = formatDate(termOption.endDate)
    }
  }
}

function setLast30Days() {
  const today = new Date()
  const from = subDays(today, 30)
  fromDateStr.value = formatDate(from)
  toDateStr.value = formatDate(today)
  draftFilters.selectedYear = ''
  draftFilters.selectedTerm = ''
}

function setCurrentAcademicYear() {
  draftFilters.selectedYear = currentYear.value
  draftFilters.selectedTerm = ''
  const terms = getTermsForYear(currentYear.value)
  if (terms.length) {
    fromDateStr.value = formatDate(terms[0].startDate)
    toDateStr.value = formatDate(terms[terms.length - 1].endDate)
  }
}

function applyFilters() {
  appliedFilters.selectedYear = draftFilters.selectedYear
  appliedFilters.selectedTerm = draftFilters.selectedTerm
  appliedFromDate.value = fromDateStr.value
  appliedToDate.value = toDateStr.value
}

function resetFilters() {
  draftFilters.selectedYear = ''
  draftFilters.selectedTerm = ''
  fromDateStr.value = ''
  toDateStr.value = ''
  appliedFilters.selectedYear = ''
  appliedFilters.selectedTerm = ''
  appliedFromDate.value = ''
  appliedToDate.value = ''
}
</script>
