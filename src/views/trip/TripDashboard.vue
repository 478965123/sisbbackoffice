<template>
  <div class="space-y-6">
    <div>
      <h2 class="text-xl font-semibold">Trip Dashboard</h2>
      <p class="text-sm text-gray-500">Overview of field trip activities, registrations, and payments</p>
    </div>

    <!-- Summary Cards -->
    <div class="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      <div class="rounded-lg border bg-white shadow-sm p-4">
        <div class="flex items-center justify-between pb-2">
          <p class="text-sm font-medium text-gray-600">Total Trips</p>
          <Bus class="w-4 h-4 text-gray-400" />
        </div>
        <div class="text-2xl font-bold">{{ trips.length }}</div>
        <p class="text-xs text-gray-500">{{ upcomingCount }} upcoming</p>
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
        <p class="text-xs text-gray-500">From all trips</p>
      </div>
      <div class="rounded-lg border bg-white shadow-sm p-4">
        <div class="flex items-center justify-between pb-2">
          <p class="text-sm font-medium text-gray-600">Payment Rate</p>
          <TrendingUp class="w-4 h-4 text-gray-400" />
        </div>
        <div class="text-2xl font-bold">{{ paymentRate }}%</div>
        <p class="text-xs text-gray-500">{{ totalPaid }} of {{ totalRegistrations }} paid</p>
      </div>
    </div>

    <!-- Payment Breakdown -->
    <div class="grid gap-4 md:grid-cols-3">
      <div class="rounded-lg border bg-white shadow-sm p-4">
        <div class="flex items-center justify-between pb-2">
          <p class="text-sm font-medium text-gray-600">Paid</p>
          <CheckCircle class="w-4 h-4 text-green-600" />
        </div>
        <div class="text-2xl font-bold text-green-600">{{ totalPaid }}</div>
        <div class="mt-2 h-2 rounded-full bg-gray-200">
          <div class="h-2 rounded-full bg-green-500 transition-all" :style="{ width: totalRegistrations > 0 ? (totalPaid / totalRegistrations * 100) + '%' : '0%' }" />
        </div>
      </div>
      <div class="rounded-lg border bg-white shadow-sm p-4">
        <div class="flex items-center justify-between pb-2">
          <p class="text-sm font-medium text-gray-600">Pending</p>
          <Clock class="w-4 h-4 text-yellow-600" />
        </div>
        <div class="text-2xl font-bold text-yellow-600">{{ totalPending }}</div>
        <div class="mt-2 h-2 rounded-full bg-gray-200">
          <div class="h-2 rounded-full bg-yellow-400 transition-all" :style="{ width: totalRegistrations > 0 ? (totalPending / totalRegistrations * 100) + '%' : '0%' }" />
        </div>
      </div>
      <div class="rounded-lg border bg-white shadow-sm p-4">
        <div class="flex items-center justify-between pb-2">
          <p class="text-sm font-medium text-gray-600">Unpaid</p>
          <AlertCircle class="w-4 h-4 text-red-600" />
        </div>
        <div class="text-2xl font-bold text-red-600">{{ totalUnpaid }}</div>
        <div class="mt-2 h-2 rounded-full bg-gray-200">
          <div class="h-2 rounded-full bg-red-500 transition-all" :style="{ width: totalRegistrations > 0 ? (totalUnpaid / totalRegistrations * 100) + '%' : '0%' }" />
        </div>
      </div>
    </div>

    <!-- Upcoming Trips -->
    <div class="rounded-lg border bg-white shadow-sm p-6">
      <div class="flex items-center gap-2 mb-1">
        <Calendar class="w-5 h-5" />
        <h3 class="text-base font-semibold">Upcoming Trips</h3>
      </div>
      <p class="text-sm text-gray-500 mb-4">Scheduled trips and their registration status</p>
      <div class="space-y-4">
        <div v-for="trip in upcomingTrips" :key="trip.id" class="flex items-start justify-between p-4 border rounded-lg">
          <div class="flex-1">
            <div class="flex items-center gap-3 mb-2">
              <h4 class="font-medium">{{ trip.name }}</h4>
              <span class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-600">Upcoming</span>
            </div>
            <div class="grid grid-cols-2 gap-4 text-sm text-gray-500 mb-2">
              <div class="flex items-center gap-1"><MapPin class="w-4 h-4 shrink-0" /><span class="truncate">{{ trip.destination }}</span></div>
              <div class="flex items-center gap-1"><Calendar class="w-4 h-4 shrink-0" />{{ formatDate(trip.date) }}</div>
            </div>
            <div class="flex items-center gap-2 text-sm mb-2 flex-wrap">
              <span class="text-gray-500">Grades:</span>
              <span v-for="grade in trip.grades" :key="grade" class="inline-flex items-center px-1.5 py-0.5 rounded border text-xs text-gray-600">{{ grade }}</span>
            </div>
            <div class="space-y-1">
              <div class="flex items-center justify-between text-sm">
                <span class="text-gray-500">Registration</span>
                <span class="font-medium" :class="occupancyColor(trip.registered, trip.capacity)">
                  {{ trip.registered }}/{{ trip.capacity }} ({{ trip.capacity > 0 ? Math.round(trip.registered / trip.capacity * 100) : 0 }}%)
                </span>
              </div>
              <div class="h-2 rounded-full bg-gray-200">
                <div class="h-2 rounded-full bg-blue-500 transition-all" :style="{ width: trip.capacity > 0 ? (trip.registered / trip.capacity * 100) + '%' : '0%' }" />
              </div>
            </div>
          </div>
          <div class="ml-4 text-right shrink-0">
            <div class="text-xs text-gray-500 mb-1">Revenue</div>
            <div class="text-lg font-bold">฿{{ trip.totalRevenue.toLocaleString() }}</div>
            <div class="text-xs text-gray-500 mt-2">Payment Status</div>
            <div class="flex gap-2 mt-1 text-xs">
              <span class="text-green-600">✓ {{ trip.paid }}</span>
              <span class="text-yellow-600">⏱ {{ trip.pending }}</span>
              <span class="text-red-600">✗ {{ trip.unpaid }}</span>
            </div>
          </div>
        </div>
        <div v-if="upcomingTrips.length === 0" class="py-8 text-center text-gray-400 text-sm">No upcoming trips</div>
      </div>
    </div>

    <!-- Recently Completed Trips -->
    <div class="rounded-lg border bg-white shadow-sm p-6">
      <div class="flex items-center gap-2 mb-1">
        <FileText class="w-5 h-5" />
        <h3 class="text-base font-semibold">Recently Completed Trips</h3>
      </div>
      <p class="text-sm text-gray-500 mb-4">Past field trips and their final statistics</p>
      <div class="space-y-3">
        <div v-for="trip in completedTrips" :key="trip.id" class="flex items-center justify-between p-3 border rounded-lg bg-gray-50">
          <div class="flex-1">
            <div class="flex items-center gap-3 mb-1">
              <h4 class="font-medium text-sm">{{ trip.name }}</h4>
              <span class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-600">Completed</span>
            </div>
            <div class="flex items-center gap-4 text-xs text-gray-500">
              <span class="flex items-center gap-1"><Calendar class="w-3 h-3" />{{ formatDate(trip.date) }}</span>
              <span class="flex items-center gap-1"><Users class="w-3 h-3" />{{ trip.registered }} students</span>
              <span class="flex items-center gap-1 text-green-600"><CheckCircle class="w-3 h-3" />100% paid</span>
            </div>
          </div>
          <div class="text-right">
            <div class="text-sm font-medium">฿{{ trip.totalRevenue.toLocaleString() }}</div>
          </div>
        </div>
        <div v-if="completedTrips.length === 0" class="py-8 text-center text-gray-400 text-sm">No completed trips</div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { Bus, Users, Coins, TrendingUp, CheckCircle, Clock, AlertCircle, Calendar, MapPin, FileText } from 'lucide-vue-next'

interface FieldTrip {
  id: string; name: string; destination: string; date: Date; capacity: number
  registered: number; paid: number; pending: number; unpaid: number
  totalRevenue: number; status: 'upcoming' | 'ongoing' | 'completed' | 'cancelled'; grades: string[]
}

const trips: FieldTrip[] = [
  { id: 'FT001', name: 'Science Museum Bangkok', destination: 'National Science Museum, Pathum Thani', date: new Date('2025-02-15'), capacity: 120, registered: 95, paid: 78, pending: 12, unpaid: 5, totalRevenue: 234000, status: 'upcoming', grades: ['Grade 4', 'Grade 5'] },
  { id: 'FT002', name: 'Ancient City Tour', destination: 'Ancient City (Muang Boran), Samut Prakan', date: new Date('2025-02-20'), capacity: 80, registered: 72, paid: 65, pending: 5, unpaid: 2, totalRevenue: 227500, status: 'upcoming', grades: ['Grade 6', 'Grade 7'] },
  { id: 'FT003', name: 'Chao Phraya River Cruise', destination: 'Chao Phraya River, Bangkok', date: new Date('2025-02-10'), capacity: 60, registered: 60, paid: 60, pending: 0, unpaid: 0, totalRevenue: 150000, status: 'completed', grades: ['Grade 8', 'Grade 9'] },
  { id: 'FT004', name: 'Safari World Adventure', destination: 'Safari World, Bangkok', date: new Date('2025-03-05'), capacity: 100, registered: 45, paid: 30, pending: 10, unpaid: 5, totalRevenue: 120000, status: 'ongoing', grades: ['Grade 1', 'Grade 2', 'Grade 3'] },
  { id: 'FT005', name: 'Ayutthaya Historical Park', destination: 'Ayutthaya', date: new Date('2025-03-15'), capacity: 75, registered: 0, paid: 0, pending: 0, unpaid: 0, totalRevenue: 0, status: 'upcoming', grades: ['Grade 10', 'Grade 11'] },
]

const upcomingTrips = computed(() => trips.filter(t => t.status === 'upcoming').sort((a, b) => a.date.getTime() - b.date.getTime()))
const completedTrips = computed(() => trips.filter(t => t.status === 'completed'))
const upcomingCount = computed(() => trips.filter(t => t.status === 'upcoming').length)
const totalRegistrations = computed(() => trips.reduce((s, t) => s + t.registered, 0))
const totalRevenue = computed(() => trips.reduce((s, t) => s + t.totalRevenue, 0))
const totalPaid = computed(() => trips.reduce((s, t) => s + t.paid, 0))
const totalPending = computed(() => trips.reduce((s, t) => s + t.pending, 0))
const totalUnpaid = computed(() => trips.reduce((s, t) => s + t.unpaid, 0))
const paymentRate = computed(() => totalRegistrations.value > 0 ? Math.round((totalPaid.value / totalRegistrations.value) * 100) : 0)

function formatDate(d: Date) {
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
}
function occupancyColor(registered: number, capacity: number) {
  const pct = capacity > 0 ? (registered / capacity) * 100 : 0
  if (pct >= 90) return 'text-green-600'
  if (pct >= 70) return 'text-blue-600'
  if (pct >= 50) return 'text-yellow-600'
  return 'text-red-600'
}
</script>
