<template>
  <div class="space-y-6">
    <div>
      <h2 class="text-xl font-semibold">Event & Exam Dashboard</h2>
      <p class="text-sm text-gray-500">Overview of events, exams, registrations, and payments</p>
    </div>

    <!-- Summary Cards -->
    <div class="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      <div class="rounded-lg border bg-white shadow-sm p-4">
        <div class="flex items-center justify-between pb-2">
          <p class="text-sm font-medium text-gray-600">Total Activities</p>
          <CalendarDays class="w-4 h-4 text-gray-400" />
        </div>
        <div class="text-2xl font-bold">{{ EVENT_ACTIVITIES.length }}</div>
        <p class="text-xs text-gray-500">{{ eventCount }} events, {{ examCount }} exams</p>
      </div>
      <div class="rounded-lg border bg-white shadow-sm p-4">
        <div class="flex items-center justify-between pb-2">
          <p class="text-sm font-medium text-gray-600">Total Registrations</p>
          <Users class="w-4 h-4 text-gray-400" />
        </div>
        <div class="text-2xl font-bold">{{ totalRegistrations }}</div>
        <p class="text-xs text-gray-500">Students registered</p>
      </div>
      <div class="rounded-lg border bg-white shadow-sm p-4">
        <div class="flex items-center justify-between pb-2">
          <p class="text-sm font-medium text-gray-600">Total Revenue</p>
          <Coins class="w-4 h-4 text-gray-400" />
        </div>
        <div class="text-2xl font-bold">฿{{ totalRevenue.toLocaleString() }}</div>
        <p class="text-xs text-gray-500">From paid registrations</p>
      </div>
      <div class="rounded-lg border bg-white shadow-sm p-4">
        <div class="flex items-center justify-between pb-2">
          <p class="text-sm font-medium text-gray-600">Payment Rate</p>
          <TrendingUp class="w-4 h-4 text-gray-400" />
        </div>
        <div class="text-2xl font-bold">{{ paymentRate }}%</div>
        <p class="text-xs text-gray-500">{{ paidCount }} of {{ totalRegistrations }} paid</p>
      </div>
    </div>

    <!-- Payment Breakdown -->
    <div class="grid gap-4 md:grid-cols-3">
      <div class="rounded-lg border bg-white shadow-sm p-4">
        <div class="flex items-center justify-between pb-2">
          <p class="text-sm font-medium text-gray-600">Paid</p>
          <CheckCircle class="w-4 h-4 text-green-600" />
        </div>
        <div class="text-2xl font-bold text-green-600">{{ paidCount }}</div>
        <div class="mt-2 h-2 rounded-full bg-gray-200">
          <div class="h-2 rounded-full bg-green-500 transition-all" :style="{ width: totalRegistrations > 0 ? (paidCount / totalRegistrations * 100) + '%' : '0%' }"></div>
        </div>
      </div>
      <div class="rounded-lg border bg-white shadow-sm p-4">
        <div class="flex items-center justify-between pb-2">
          <p class="text-sm font-medium text-gray-600">Unpaid</p>
          <Clock class="w-4 h-4 text-yellow-600" />
        </div>
        <div class="text-2xl font-bold text-yellow-600">{{ unpaidCount }}</div>
        <div class="mt-2 h-2 rounded-full bg-gray-200">
          <div class="h-2 rounded-full bg-yellow-400 transition-all" :style="{ width: totalRegistrations > 0 ? (unpaidCount / totalRegistrations * 100) + '%' : '0%' }"></div>
        </div>
      </div>
      <div class="rounded-lg border bg-white shadow-sm p-4">
        <div class="flex items-center justify-between pb-2">
          <p class="text-sm font-medium text-gray-600">Cancelled</p>
          <AlertCircle class="w-4 h-4 text-red-600" />
        </div>
        <div class="text-2xl font-bold text-red-600">{{ cancelledCount }}</div>
        <div class="mt-2 h-2 rounded-full bg-gray-200">
          <div class="h-2 rounded-full bg-red-500 transition-all" :style="{ width: totalRegistrations > 0 ? (cancelledCount / totalRegistrations * 100) + '%' : '0%' }"></div>
        </div>
      </div>
    </div>

    <!-- Upcoming Activities -->
    <div class="rounded-lg border bg-white shadow-sm p-6">
      <div class="flex items-center gap-2 mb-1">
        <Calendar class="w-5 h-5" />
        <h3 class="text-base font-semibold">Upcoming Activities</h3>
      </div>
      <p class="text-sm text-gray-500 mb-4">All scheduled events and exams with registration status</p>
      <div class="space-y-4">
        <div v-for="activity in EVENT_ACTIVITIES" :key="activity.name" class="flex items-start justify-between p-4 border rounded-lg">
          <div class="flex-1">
            <div class="flex items-center gap-3 mb-2">
              <h4 class="font-medium">{{ activity.name }}</h4>
              <span class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium" :class="activity.category === 'Events' ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-600'">
                {{ activity.category }}
              </span>
            </div>
            <p class="text-sm text-gray-500 mb-2">{{ activity.description }}</p>
            <div class="flex items-center gap-2 text-sm text-gray-500">
              <Users class="w-4 h-4" />
              <span>
                {{ getSummary(activity.name)?.registrations ?? 0 }} registrations
                <span v-if="(getSummary(activity.name)?.pendingPayments ?? 0) > 0" class="text-yellow-600 ml-2">
                  · {{ getSummary(activity.name)?.pendingPayments }} pending
                </span>
              </span>
            </div>
          </div>
          <div class="ml-4 text-right">
            <div class="text-xs text-gray-500 mb-1">Fee (Internal / External)</div>
            <div class="text-lg font-bold">
              {{ activity.internalFee === 0 ? 'Free' : '฿' + activity.internalFee.toLocaleString() }}
            </div>
            <div v-if="activity.externalFee !== activity.internalFee" class="text-xs text-gray-500">
              External: {{ activity.externalFee === 0 ? 'Free' : '฿' + activity.externalFee.toLocaleString() }}
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Activity Summary -->
    <div class="rounded-lg border bg-white shadow-sm p-6">
      <div class="flex items-center gap-2 mb-1">
        <FileText class="w-5 h-5" />
        <h3 class="text-base font-semibold">Activity Summary</h3>
      </div>
      <p class="text-sm text-gray-500 mb-4">Registration and revenue summary per activity</p>
      <div class="space-y-3">
        <div v-for="summary in paymentSummaryData" :key="summary.activityName" class="flex items-center justify-between p-3 border rounded-lg bg-gray-50">
          <div class="flex-1">
            <div class="flex items-center gap-3 mb-1">
              <h4 class="font-medium text-sm">{{ summary.activityName }}</h4>
              <span class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium" :class="summary.category === 'Events' ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-600'">
                {{ summary.category }}
              </span>
            </div>
            <div class="flex items-center gap-4 text-xs text-gray-500">
              <span class="flex items-center gap-1">
                <Users class="w-3 h-3" />
                {{ summary.registrations }} registrations
              </span>
              <span v-if="summary.pendingPayments > 0" class="text-yellow-600">{{ summary.pendingPayments }} pending</span>
              <span v-if="summary.refunds > 0" class="text-red-600">{{ summary.refunds }} cancelled</span>
            </div>
          </div>
          <div class="text-right">
            <div class="text-sm font-medium">฿{{ summary.totalRevenue.toLocaleString() }}</div>
            <div class="text-xs text-gray-500">total revenue</div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { CalendarDays, Users, TrendingUp, CheckCircle, Clock, AlertCircle, Calendar, FileText } from 'lucide-vue-next'
import { Coins } from 'lucide-vue-next'

interface EventActivity { name: string; category: 'Events' | 'Exams'; description: string; internalFee: number; externalFee: number }
interface PaymentRecord { id: number; studentName: string; studentId: string; activityName: string; category: string; amount: number; paymentDate: string; paymentChannel: string; status: 'paid' | 'unpaid' | 'cancelled'; transactionId: string; parentEmail: string }
interface PaymentSummary { activityName: string; category: string; totalRevenue: number; registrations: number; pendingPayments: number; refunds: number }

const EVENT_ACTIVITIES: EventActivity[] = [
  { name: 'Songkran STEM Festival', category: 'Events', description: 'Annual Songkran-themed STEM festival combining cultural celebration with science and technology activities.', internalFee: 1200, externalFee: 1200 },
  { name: 'Inter-School Science Fair', category: 'Events', description: 'Collaborative science fair open to partner schools. Internal students participate free of charge.', internalFee: 0, externalFee: 500 },
  { name: 'End-of-Year Music Gala', category: 'Events', description: 'Annual music showcase celebrating student achievements across all grade levels. Free admission.', internalFee: 0, externalFee: 0 },
  { name: 'Mid-Year Assessment 2026', category: 'Exams', description: 'Internal mid-year academic assessment for all enrolled students. No external participation.', internalFee: 0, externalFee: 0 },
  { name: 'Cambridge English Test', category: 'Exams', description: 'Internationally recognised Cambridge English proficiency examination administered on-campus.', internalFee: 2800, externalFee: 3500 },
]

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

const PAYMENT_CHANNELS = ['credit_card', 'wechat_pay', 'alipay', 'qr_payment', 'counter_bank']
const STATUSES: Array<'paid' | 'unpaid' | 'cancelled'> = ['paid', 'paid', 'paid', 'unpaid', 'cancelled']

const getFee = (activityName: string, isExternal: boolean) => {
  const a = EVENT_ACTIVITIES.find(x => x.name === activityName)
  if (!a) return 0
  return isExternal ? a.externalFee : a.internalFee
}

const mockEventPayments: PaymentRecord[] = Array.from({ length: 85 }, (_, i) => {
  const idx = i + 1
  const student = STUDENT_ROSTER[(idx * 7) % STUDENT_ROSTER.length]
  const activity = EVENT_ACTIVITIES[(idx * 3) % EVENT_ACTIVITIES.length]
  const isExternal = (idx * 13) % 10 < 3
  const amount = getFee(activity.name, isExternal)
  return {
    id: idx,
    studentName: student.name,
    studentId: student.id,
    activityName: activity.name,
    category: activity.category,
    amount,
    paymentDate: `2025-${String(3 + (idx % 8)).padStart(2, '0')}-${String((idx % 27) + 1).padStart(2, '0')}`,
    paymentChannel: PAYMENT_CHANNELS[(idx * 9) % PAYMENT_CHANNELS.length],
    status: STATUSES[(idx * 17) % STATUSES.length],
    transactionId: `TXN${String(idx).padStart(3, '0')}`,
    parentEmail: student.email,
  }
})

const paymentSummaryData: PaymentSummary[] = EVENT_ACTIVITIES.map(a => {
  const records = mockEventPayments.filter(r => r.activityName === a.name)
  const paid = records.filter(r => r.status === 'paid')
  return {
    activityName: a.name,
    category: a.category,
    totalRevenue: paid.reduce((s, r) => s + r.amount, 0),
    registrations: records.length,
    pendingPayments: records.filter(r => r.status === 'unpaid').length,
    refunds: records.filter(r => r.status === 'cancelled').length,
  }
})

const eventCount = computed(() => EVENT_ACTIVITIES.filter(e => e.category === 'Events').length)
const examCount = computed(() => EVENT_ACTIVITIES.filter(e => e.category === 'Exams').length)
const totalRegistrations = mockEventPayments.length
const paidCount = computed(() => mockEventPayments.filter(r => r.status === 'paid').length)
const unpaidCount = computed(() => mockEventPayments.filter(r => r.status === 'unpaid').length)
const cancelledCount = computed(() => mockEventPayments.filter(r => r.status === 'cancelled').length)
const totalRevenue = computed(() => mockEventPayments.filter(r => r.status === 'paid').reduce((s, r) => s + r.amount, 0))
const paymentRate = computed(() => totalRegistrations > 0 ? Math.round((paidCount.value / totalRegistrations) * 100) : 0)

function getSummary(name: string) { return paymentSummaryData.find(s => s.activityName === name) }
</script>
