<template>
  <div class="space-y-6">
    <div>
      <h2 class="text-xl font-semibold">Camp Dashboard</h2>
      <p class="text-sm text-gray-500">Overview of camp activities, registrations, and payments</p>
    </div>

    <!-- Summary Cards -->
    <div class="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      <Card>
        <CardHeader class="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle class="text-sm font-medium">Total Camps</CardTitle>
          <Tent class="h-4 w-4 text-gray-400" />
        </CardHeader>
        <CardContent>
          <div class="text-2xl font-bold">{{ totalCamps }}</div>
          <p class="text-xs text-gray-500">{{ upcomingCamps }} upcoming</p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader class="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle class="text-sm font-medium">Total Registrations</CardTitle>
          <Users class="h-4 w-4 text-gray-400" />
        </CardHeader>
        <CardContent>
          <div class="text-2xl font-bold">{{ totalRegistrations }}</div>
          <p class="text-xs text-gray-500">Students registered</p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader class="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle class="text-sm font-medium">Total Revenue</CardTitle>
          <Coins class="h-4 w-4 text-gray-400" />
        </CardHeader>
        <CardContent>
          <div class="text-2xl font-bold text-green-600">฿{{ totalRevenue.toLocaleString() }}</div>
          <p class="text-xs text-gray-500">From paid registrations</p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader class="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle class="text-sm font-medium">Payment Rate</CardTitle>
          <TrendingUp class="h-4 w-4 text-gray-400" />
        </CardHeader>
        <CardContent>
          <div class="text-2xl font-bold">{{ paymentRate }}%</div>
          <p class="text-xs text-gray-500">{{ paidCount }} of {{ totalRegistrations }} paid</p>
        </CardContent>
      </Card>
    </div>

    <!-- Payment Breakdown -->
    <div class="grid gap-4 md:grid-cols-3">
      <Card>
        <CardHeader class="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle class="text-sm font-medium">Paid</CardTitle>
          <CheckCircle class="h-4 w-4 text-green-600" />
        </CardHeader>
        <CardContent>
          <div class="text-2xl font-bold text-green-600">{{ paidCount }}</div>
          <div class="mt-2 h-2 rounded-full bg-gray-200"><div class="h-2 rounded-full bg-green-500" :style="{ width: (paidCount/totalRegistrations*100)+'%' }"></div></div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader class="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle class="text-sm font-medium">Unpaid</CardTitle>
          <Clock class="h-4 w-4 text-yellow-600" />
        </CardHeader>
        <CardContent>
          <div class="text-2xl font-bold text-yellow-600">{{ unpaidCount }}</div>
          <div class="mt-2 h-2 rounded-full bg-gray-200"><div class="h-2 rounded-full bg-yellow-400" :style="{ width: (unpaidCount/totalRegistrations*100)+'%' }"></div></div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader class="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle class="text-sm font-medium">Cancelled</CardTitle>
          <AlertCircle class="h-4 w-4 text-red-600" />
        </CardHeader>
        <CardContent>
          <div class="text-2xl font-bold text-red-600">{{ cancelledCount }}</div>
          <div class="mt-2 h-2 rounded-full bg-gray-200"><div class="h-2 rounded-full bg-red-500" :style="{ width: (cancelledCount/totalRegistrations*100)+'%' }"></div></div>
        </CardContent>
      </Card>
    </div>

    <!-- Upcoming Camps -->
    <Card>
      <CardHeader>
        <CardTitle class="flex items-center gap-2"><CalendarIcon class="w-5 h-5" />Upcoming Camps</CardTitle>
        <p class="text-sm text-gray-500">Scheduled and active camps with registration status</p>
      </CardHeader>
      <CardContent>
        <div class="space-y-4">
          <div v-for="camp in upcomingList" :key="camp.id" class="flex items-start justify-between p-4 border rounded-lg">
            <div class="flex-1">
              <div class="flex items-center gap-3 mb-2">
                <h4 class="font-medium">{{ camp.campName }}</h4>
                <span class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium" :class="statusClass(camp.status)">{{ camp.status }}</span>
              </div>
              <div class="grid grid-cols-2 gap-4 text-sm text-gray-500 mb-2">
                <div class="flex items-center gap-2"><MapPin class="w-4 h-4" />{{ camp.location }}</div>
                <div class="flex items-center gap-2"><CalendarIcon class="w-4 h-4" />{{ formatDate(camp.campDate) }}</div>
              </div>
              <div class="space-y-1">
                <div class="flex justify-between text-sm">
                  <span class="text-gray-500">Registration</span>
                  <span class="font-medium" :class="occupancyColor(camp.registeredCount, camp.maxCapacity)">
                    {{ camp.registeredCount }}/{{ camp.maxCapacity }} ({{ Math.round(camp.registeredCount/camp.maxCapacity*100) }}%)
                  </span>
                </div>
                <div class="h-2 rounded-full bg-gray-200">
                  <div class="h-2 rounded-full bg-primary" :style="{ width: Math.min(100, camp.registeredCount/camp.maxCapacity*100)+'%' }"></div>
                </div>
              </div>
            </div>
            <div class="ml-4 text-right">
              <div class="text-sm text-gray-500 mb-1">Fee</div>
              <div class="text-lg font-bold">฿{{ camp.feeAmount.toLocaleString() }}</div>
              <div class="text-xs text-gray-500 mt-1">{{ camp.academicYear }}</div>
            </div>
          </div>
          <p v-if="!upcomingList.length" class="text-center text-gray-400 py-4">No upcoming camps.</p>
        </div>
      </CardContent>
    </Card>

    <!-- Completed Camps -->
    <Card>
      <CardHeader>
        <CardTitle class="flex items-center gap-2"><FileText class="w-5 h-5" />Recently Completed Camps</CardTitle>
        <p class="text-sm text-gray-500">Past camps and their final statistics</p>
      </CardHeader>
      <CardContent>
        <div class="space-y-3">
          <div v-for="camp in completedList" :key="camp.id" class="flex items-center justify-between p-3 border rounded-lg bg-gray-50">
            <div class="flex-1">
              <div class="flex items-center gap-3 mb-1">
                <h4 class="font-medium text-sm">{{ camp.campName }}</h4>
                <span class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-600">Completed</span>
              </div>
              <div class="flex items-center gap-4 text-xs text-gray-500">
                <span class="flex items-center gap-1"><CalendarIcon class="w-3 h-3" />{{ formatDate(camp.campDate) }}</span>
                <span class="flex items-center gap-1"><Users class="w-3 h-3" />{{ camp.registeredCount }} students</span>
                <span class="flex items-center gap-1"><MapPin class="w-3 h-3" />{{ camp.location }}</span>
              </div>
            </div>
            <div class="text-right">
              <div class="text-sm font-medium">฿{{ camp.feeAmount.toLocaleString() }}</div>
              <div class="text-xs text-gray-500">{{ camp.academicYear }}</div>
            </div>
          </div>
          <p v-if="!completedList.length" class="text-center text-gray-400 py-4">No completed camps.</p>
        </div>
      </CardContent>
    </Card>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { format } from 'date-fns'
import { Tent, Users, Coins, TrendingUp, CheckCircle, Clock, AlertCircle, Calendar as CalendarIcon, MapPin, FileText } from 'lucide-vue-next'
import Card from '@/components/ui/Card.vue'
import CardHeader from '@/components/ui/CardHeader.vue'
import CardTitle from '@/components/ui/CardTitle.vue'
import CardContent from '@/components/ui/CardContent.vue'

interface Camp { id: string; campName: string; location: string; campDate: Date; status: string; registeredCount: number; maxCapacity: number; feeAmount: number; academicYear: string }
interface Reg { paymentStatus: string; amount: number }

const camps: Camp[] = [
  { id: '1', campName: 'SISB Summer Camp 2026', location: 'SISB Campus', campDate: new Date(2026, 5, 15), status: 'upcoming', registeredCount: 87, maxCapacity: 150, feeAmount: 8500, academicYear: '2025-2026' },
  { id: '2', campName: 'Science & Nature Camp', location: 'Khao Yai', campDate: new Date(2026, 7, 5), status: 'upcoming', registeredCount: 42, maxCapacity: 60, feeAmount: 12000, academicYear: '2026-2027' },
  { id: '3', campName: 'Leadership Camp', location: 'Chiang Mai', campDate: new Date(2026, 3, 10), status: 'active', registeredCount: 55, maxCapacity: 55, feeAmount: 9500, academicYear: '2025-2026' },
  { id: '4', campName: 'Winter Sports Camp 2025', location: 'Chiang Rai', campDate: new Date(2025, 11, 20), status: 'completed', registeredCount: 48, maxCapacity: 60, feeAmount: 11000, academicYear: '2025-2026' },
  { id: '5', campName: 'Art & Culture Camp', location: 'Bangkok', campDate: new Date(2025, 9, 5), status: 'completed', registeredCount: 35, maxCapacity: 40, feeAmount: 7500, academicYear: '2025-2026' },
]
const registrations: Reg[] = [
  ...Array.from({ length: 87 }, () => ({ paymentStatus: 'paid', amount: 8500 })),
  ...Array.from({ length: 18 }, () => ({ paymentStatus: 'unpaid', amount: 8500 })),
  ...Array.from({ length: 7 }, () => ({ paymentStatus: 'cancelled', amount: 0 })),
]

const totalCamps = computed(() => camps.length)
const upcomingCamps = computed(() => camps.filter(c => c.status === 'upcoming').length)
const totalRegistrations = computed(() => registrations.length)
const paidCount = computed(() => registrations.filter(r => r.paymentStatus === 'paid').length)
const unpaidCount = computed(() => registrations.filter(r => r.paymentStatus === 'unpaid').length)
const cancelledCount = computed(() => registrations.filter(r => r.paymentStatus === 'cancelled').length)
const totalRevenue = computed(() => registrations.filter(r => r.paymentStatus === 'paid').reduce((s, r) => s + r.amount, 0))
const paymentRate = computed(() => totalRegistrations.value > 0 ? Math.round(paidCount.value / totalRegistrations.value * 100) : 0)
const upcomingList = computed(() => camps.filter(c => c.status === 'upcoming' || c.status === 'active').sort((a, b) => a.campDate.getTime() - b.campDate.getTime()).slice(0, 5))
const completedList = computed(() => camps.filter(c => c.status === 'completed').sort((a, b) => b.campDate.getTime() - a.campDate.getTime()).slice(0, 5))

function formatDate(d: Date) { return format(d, 'MMM dd, yyyy') }
function statusClass(s: string) {
  const m: Record<string, string> = { upcoming: 'bg-gray-100 text-gray-600', active: 'bg-gray-900 text-white', completed: 'bg-gray-100 text-gray-600', cancelled: 'bg-red-100 text-red-700' }
  return m[s] ?? ''
}
function occupancyColor(r: number, c: number) {
  const p = r / c * 100
  return p >= 90 ? 'text-green-600' : p >= 70 ? 'text-blue-600' : p >= 50 ? 'text-yellow-600' : 'text-red-600'
}
</script>
