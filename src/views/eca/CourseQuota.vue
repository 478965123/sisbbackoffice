<template>
  <div class="space-y-6">
    <div>
      <h2 class="text-xl font-semibold">Course &amp; Quota Overview</h2>
      <p class="text-sm text-gray-500">Manage ECA &amp; EAS courses, enrollment capacity and student registrations</p>
    </div>

    <!-- Filters -->
    <div class="rounded-lg border bg-white shadow-sm">
      <div class="flex items-center gap-2 px-6 py-4 border-b">
        <Filter class="w-4 h-4" />
        <h3 class="font-semibold">Search &amp; Filter</h3>
      </div>
      <div class="p-6 space-y-4">
        <div class="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
          <div class="space-y-2 lg:col-span-2">
            <label class="text-sm font-medium">Search</label>
            <div class="relative">
              <Search class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input v-model="search" placeholder="Search course name, instructor…" class="w-full h-10 rounded-md border border-gray-300 pl-10 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary" />
            </div>
          </div>
          <div class="space-y-2">
            <label class="text-sm font-medium">Status</label>
            <select v-model="statusFilter" class="filter-select">
              <option value="all">All Statuses</option>
              <option value="open">Open</option>
              <option value="coursefull">Course Full</option>
              <option value="upcoming">Upcoming</option>
              <option value="cancel">Cancelled</option>
            </select>
          </div>
          <div class="space-y-2">
            <label class="text-sm font-medium">Activity Type</label>
            <select v-model="typeFilter" class="filter-select">
              <option value="all">All Types</option>
              <option value="ECA">ECA</option>
              <option value="EAS">EAS</option>
            </select>
          </div>
        </div>
        <div class="flex justify-end gap-2">
          <button @click="clearFilters" class="h-9 px-4 text-sm rounded-md border border-gray-300 hover:bg-gray-50 font-medium">Clear</button>
          <button @click="applyFilters" class="h-9 px-4 text-sm rounded-md bg-primary text-white font-medium hover:bg-primary/90">Apply</button>
        </div>
      </div>
    </div>

    <!-- Summary Stats -->
    <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
      <div v-for="stat in summaryStats" :key="stat.label" class="rounded-lg border bg-white shadow-sm p-4">
        <p class="text-xs text-gray-500 mb-1">{{ stat.label }}</p>
        <p class="text-xl font-bold" :class="stat.color">{{ stat.value }}</p>
      </div>
    </div>

    <!-- Course Table -->
    <div class="rounded-lg border bg-white shadow-sm overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full text-sm">
          <thead class="bg-gray-50 border-b">
            <tr>
              <th class="px-4 py-3 text-left font-medium text-gray-600">Course</th>
              <th class="px-4 py-3 text-left font-medium text-gray-600">Type</th>
              <th class="px-4 py-3 text-left font-medium text-gray-600">Instructor</th>
              <th class="px-4 py-3 text-left font-medium text-gray-600">Enrollment</th>
              <th class="px-4 py-3 text-left font-medium text-gray-600">Capacity</th>
              <th class="px-4 py-3 text-left font-medium text-gray-600">Fee</th>
              <th class="px-4 py-3 text-left font-medium text-gray-600">Status</th>
              <th class="px-4 py-3 text-left font-medium text-gray-600">Actions</th>
            </tr>
          </thead>
          <tbody class="divide-y">
            <tr v-for="course in paginatedCourses" :key="course.id" class="hover:bg-gray-50">
              <td class="px-4 py-3">
                <div class="font-medium">{{ course.name }}</div>
                <div class="text-xs text-gray-500">{{ course.category }} · {{ course.schedule }}</div>
              </td>
              <td class="px-4 py-3">
                <span class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium"
                  :class="course.activityType === 'ECA' ? 'bg-primary/10 text-primary' : 'bg-purple-100 text-purple-700'">
                  {{ course.activityType }}
                </span>
              </td>
              <td class="px-4 py-3 text-sm">{{ course.instructor }}</td>
              <td class="px-4 py-3">
                <div class="flex items-center gap-2">
                  <span class="font-medium">{{ course.enrolled }}/{{ course.capacity }}</span>
                  <div class="w-16 bg-gray-200 rounded-full h-1.5">
                    <div class="h-1.5 rounded-full" :class="getCapacityColor(course.enrolled, course.capacity)" :style="{ width: Math.min(100, (course.enrolled / course.capacity) * 100) + '%' }"></div>
                  </div>
                </div>
              </td>
              <td class="px-4 py-3 text-sm">{{ course.capacity }}</td>
              <td class="px-4 py-3 text-sm">฿{{ course.fee.toLocaleString() }}</td>
              <td class="px-4 py-3">
                <span class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium" :class="courseStatusClass(course.status)">
                  {{ courseStatusLabel(course.status) }}
                </span>
              </td>
              <td class="px-4 py-3">
                <button @click="selectedCourse = course" class="inline-flex items-center justify-center h-7 w-7 rounded hover:bg-gray-100">
                  <Eye class="w-4 h-4" />
                </button>
              </td>
            </tr>
            <tr v-if="paginatedCourses.length === 0">
              <td colspan="8" class="px-4 py-8 text-center text-gray-500">No courses found.</td>
            </tr>
          </tbody>
        </table>
      </div>
      <div class="flex justify-between items-center px-6 py-3 border-t text-sm text-gray-500">
        <span>{{ startIdx + 1 }}–{{ Math.min(endIdx, filteredCourses.length) }} of {{ filteredCourses.length }}</span>
        <div class="flex items-center gap-1">
          <button @click="page = Math.max(1, page - 1)" :disabled="page === 1" class="h-7 w-7 rounded border disabled:opacity-50 hover:bg-gray-50 flex items-center justify-center">
            <ChevronLeft class="w-4 h-4" />
          </button>
          <span>{{ page }} / {{ totalPages }}</span>
          <button @click="page = Math.min(totalPages, page + 1)" :disabled="page === totalPages" class="h-7 w-7 rounded border disabled:opacity-50 hover:bg-gray-50 flex items-center justify-center">
            <ChevronRight class="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>

    <!-- Course Detail Dialog -->
    <div v-if="selectedCourse" class="fixed inset-0 z-50 flex items-center justify-center">
      <div class="absolute inset-0 bg-black/50" @click="selectedCourse = null"></div>
      <div class="relative bg-white rounded-lg shadow-xl w-full max-w-xl max-h-[90vh] overflow-y-auto p-6 z-10 m-4">
        <button @click="selectedCourse = null" class="absolute top-4 right-4 p-1 rounded hover:bg-gray-100">
          <X class="w-5 h-5 text-gray-400" />
        </button>
        <h3 class="text-lg font-semibold mb-4">{{ selectedCourse.name }}</h3>
        <div class="grid grid-cols-2 gap-4 text-sm">
          <div><p class="text-gray-500">Category</p><p class="font-medium">{{ selectedCourse.category }}</p></div>
          <div><p class="text-gray-500">Activity Type</p>
            <span class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium"
              :class="selectedCourse.activityType === 'ECA' ? 'bg-primary/10 text-primary' : 'bg-purple-100 text-purple-700'">
              {{ selectedCourse.activityType }}
            </span>
          </div>
          <div><p class="text-gray-500">Instructor</p><p class="font-medium">{{ selectedCourse.instructor }}</p></div>
          <div><p class="text-gray-500">Vendor</p><p class="font-medium">{{ selectedCourse.vendor }}</p></div>
          <div><p class="text-gray-500">Schedule</p><p class="font-medium">{{ selectedCourse.schedule }}</p></div>
          <div><p class="text-gray-500">Fee</p><p class="font-semibold text-lg">฿{{ selectedCourse.fee.toLocaleString() }}</p></div>
          <div><p class="text-gray-500">Enrollment</p><p class="font-medium">{{ selectedCourse.enrolled }} / {{ selectedCourse.capacity }}</p></div>
          <div><p class="text-gray-500">Total Revenue</p><p class="font-medium text-green-600">฿{{ selectedCourse.totalRevenue.toLocaleString() }}</p></div>
          <div><p class="text-gray-500">Age Group</p><p>{{ selectedCourse.ageGroup }}</p></div>
          <div><p class="text-gray-500">Status</p>
            <span class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium" :class="courseStatusClass(selectedCourse.status)">
              {{ courseStatusLabel(selectedCourse.status) }}
            </span>
          </div>
        </div>
        <!-- Progress Bar -->
        <div class="mt-4 p-3 bg-gray-50 rounded-lg">
          <div class="flex justify-between text-sm mb-1">
            <span class="font-medium">Capacity Utilization</span>
            <span>{{ Math.round((selectedCourse.enrolled / selectedCourse.capacity) * 100) }}%</span>
          </div>
          <div class="w-full bg-gray-200 rounded-full h-2">
            <div class="h-2 rounded-full" :class="getCapacityColor(selectedCourse.enrolled, selectedCourse.capacity)"
              :style="{ width: Math.min(100, (selectedCourse.enrolled / selectedCourse.capacity) * 100) + '%' }"></div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { format } from 'date-fns'
import { Search, Filter, Eye, ChevronLeft, ChevronRight, X } from 'lucide-vue-next'

interface Course {
  id: string; name: string; category: string; instructor: string; vendor: string
  capacity: number; enrolled: number; schedule: string; fee: number; totalRevenue: number
  status: 'open' | 'coursefull' | 'cancel' | 'upcoming'
  location: string; ageGroup: string; activityType: 'ECA' | 'EAS'
}

const mockCourses: Course[] = [
  { id: '1', name: 'Swimming - Beginner', category: 'Sports', instructor: 'Mr. James Chen', vendor: 'Swim Pro', capacity: 20, enrolled: 18, schedule: 'Mon/Wed 15:30–16:30', fee: 800, totalRevenue: 14400, status: 'open', location: 'Swimming Pool', ageGroup: 'K1–G3', activityType: 'ECA' },
  { id: '2', name: 'Art & Craft Workshop', category: 'Arts', instructor: 'Ms. Sarah Lee', vendor: 'Art Studio', capacity: 15, enrolled: 15, schedule: 'Tue/Thu 15:30–16:30', fee: 600, totalRevenue: 9000, status: 'coursefull', location: 'Art Room', ageGroup: 'G1–G6', activityType: 'ECA' },
  { id: '3', name: 'Drama Club', category: 'Arts', instructor: 'Mr. David Wong', vendor: 'School', capacity: 25, enrolled: 20, schedule: 'Wed/Fri 15:30–17:00', fee: 700, totalRevenue: 14000, status: 'open', location: 'Hall', ageGroup: 'G4–G9', activityType: 'EAS' },
  { id: '4', name: 'Music Theory', category: 'Music', instructor: 'Ms. Emily Park', vendor: 'Music Academy', capacity: 12, enrolled: 10, schedule: 'Mon/Thu 15:30–16:30', fee: 650, totalRevenue: 6500, status: 'open', location: 'Music Room', ageGroup: 'G1–G9', activityType: 'ECA' },
  { id: '5', name: 'Piano Lessons', category: 'Music', instructor: 'Mr. Michael Tan', vendor: 'Music Academy', capacity: 8, enrolled: 8, schedule: 'Tue/Fri 15:30–16:30', fee: 900, totalRevenue: 7200, status: 'coursefull', location: 'Music Room', ageGroup: 'G1–G9', activityType: 'EAS' },
  { id: '6', name: 'Chess Club', category: 'Mind Sports', instructor: 'Mr. Robert Kim', vendor: 'School', capacity: 20, enrolled: 12, schedule: 'Wed 15:30–16:30', fee: 500, totalRevenue: 6000, status: 'open', location: 'Library', ageGroup: 'G3–G12', activityType: 'ECA' },
  { id: '7', name: 'Football Training', category: 'Sports', instructor: 'Coach Alex Johnson', vendor: 'Sports Academy', capacity: 30, enrolled: 28, schedule: 'Tue/Thu/Sat 15:30–17:00', fee: 400, totalRevenue: 11200, status: 'open', location: 'Football Field', ageGroup: 'G1–G9', activityType: 'EAS' },
  { id: '8', name: 'Basketball Skills', category: 'Sports', instructor: 'Coach Maria Santos', vendor: 'Sports Academy', capacity: 20, enrolled: 19, schedule: 'Mon/Wed/Fri 15:30–16:30', fee: 350, totalRevenue: 6650, status: 'open', location: 'Basketball Court', ageGroup: 'G4–G12', activityType: 'ECA' },
  { id: '9', name: 'Coding for Kids', category: 'Technology', instructor: 'Ms. Lisa Chen', vendor: 'Tech School', capacity: 15, enrolled: 0, schedule: 'Thu 15:30–17:00', fee: 750, totalRevenue: 0, status: 'upcoming', location: 'Computer Lab', ageGroup: 'G3–G8', activityType: 'EAS' },
  { id: '10', name: 'Yoga & Mindfulness', category: 'Wellness', instructor: 'Ms. Anna Williams', vendor: 'Wellness Center', capacity: 20, enrolled: 0, schedule: 'Fri 15:30–16:30', fee: 450, totalRevenue: 0, status: 'cancel', location: 'Activity Hall', ageGroup: 'G6–G12', activityType: 'ECA' }
]

const search = ref('')
const statusFilter = ref('all')
const typeFilter = ref('all')
const filteredCourses = ref<Course[]>(mockCourses)
const page = ref(1)
const PER_PAGE = 8
const selectedCourse = ref<Course | null>(null)

const totalPages = computed(() => Math.ceil(filteredCourses.value.length / PER_PAGE))
const startIdx = computed(() => (page.value - 1) * PER_PAGE)
const endIdx = computed(() => startIdx.value + PER_PAGE)
const paginatedCourses = computed(() => filteredCourses.value.slice(startIdx.value, endIdx.value))

const summaryStats = computed(() => {
  const open = filteredCourses.value.filter(c => c.status === 'open').length
  const full = filteredCourses.value.filter(c => c.status === 'coursefull').length
  const enrolled = filteredCourses.value.reduce((s, c) => s + c.enrolled, 0)
  const revenue = filteredCourses.value.reduce((s, c) => s + c.totalRevenue, 0)
  return [
    { label: 'Total Courses', value: filteredCourses.value.length, color: 'text-gray-800' },
    { label: 'Open', value: open, color: 'text-green-600' },
    { label: 'Total Enrolled', value: enrolled.toLocaleString(), color: 'text-blue-600' },
    { label: 'Total Revenue', value: '฿' + revenue.toLocaleString(), color: 'text-green-600' }
  ]
})

function applyFilters() {
  let result = mockCourses
  if (search.value) {
    const s = search.value.toLowerCase()
    result = result.filter(c => c.name.toLowerCase().includes(s) || c.instructor.toLowerCase().includes(s))
  }
  if (statusFilter.value !== 'all') result = result.filter(c => c.status === statusFilter.value)
  if (typeFilter.value !== 'all') result = result.filter(c => c.activityType === typeFilter.value)
  filteredCourses.value = result
  page.value = 1
}
function clearFilters() {
  search.value = ''
  statusFilter.value = 'all'
  typeFilter.value = 'all'
  filteredCourses.value = mockCourses
  page.value = 1
}

function courseStatusClass(s: string) {
  const m: Record<string, string> = { open: 'bg-green-100 text-green-700', coursefull: 'bg-red-100 text-red-700', upcoming: 'bg-blue-100 text-blue-700', cancel: 'bg-gray-100 text-gray-600' }
  return m[s] ?? 'bg-gray-100 text-gray-700'
}
function courseStatusLabel(s: string) {
  const m: Record<string, string> = { open: 'Open', coursefull: 'Course Full', upcoming: 'Upcoming', cancel: 'Cancelled' }
  return m[s] ?? s
}
function getCapacityColor(enrolled: number, capacity: number) {
  const pct = (enrolled / capacity) * 100
  if (pct >= 100) return 'bg-red-500'
  if (pct >= 85) return 'bg-yellow-500'
  return 'bg-green-500'
}
</script>

<style scoped>
.filter-select {
  @apply w-full h-10 rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary;
}
</style>
