<template>
  <div class="space-y-6">
    <div>
      <h2 class="text-xl font-semibold">Camp Import</h2>
      <p class="text-sm text-gray-500">Import camp programs from Excel/CSV files</p>
    </div>

    <!-- Instructions -->
    <div class="rounded-lg border bg-blue-50 border-blue-200 p-4">
      <div class="flex items-start gap-3">
        <AlertCircle class="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
        <div class="text-sm text-blue-800">
          <p class="font-medium mb-1">Import Instructions</p>
          <ul class="list-disc list-inside space-y-1 text-blue-700">
            <li>Download the template file and fill in camp information</li>
            <li>Supported formats: CSV, Excel (.xlsx)</li>
            <li>Each row represents one camp program with up to 5 weeks</li>
            <li>Week dates must be in YYYY-MM-DD format</li>
          </ul>
        </div>
      </div>
    </div>

    <!-- Template Download + Upload -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <!-- Download Template -->
      <div class="rounded-lg border bg-white shadow-sm p-6">
        <div class="flex items-center gap-3 mb-4">
          <div class="p-2 bg-green-100 rounded-lg"><FileSpreadsheet class="w-5 h-5 text-green-600" /></div>
          <div>
            <h3 class="font-semibold">Download Template</h3>
            <p class="text-xs text-gray-500">Get the import template file</p>
          </div>
        </div>
        <div class="space-y-3">
          <div class="space-y-2">
            <label class="text-sm font-medium">Academic Year</label>
            <select v-model="selectedYear" class="w-full h-10 rounded-md border border-gray-300 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary">
              <option value="">Select academic year</option>
              <option v-for="y in yearOptions" :key="y.value" :value="y.value">{{ y.label }}</option>
            </select>
          </div>
          <div class="space-y-2">
            <label class="text-sm font-medium">Season</label>
            <select v-model="selectedSeason" class="w-full h-10 rounded-md border border-gray-300 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary">
              <option value="">Select season</option>
              <option value="Summer">Summer</option>
              <option value="Winter">Winter</option>
            </select>
          </div>
          <button @click="downloadTemplate" class="w-full h-10 rounded-md bg-green-600 text-white text-sm font-medium hover:bg-green-700 inline-flex items-center justify-center gap-2">
            <Download class="w-4 h-4" /> Download Template
          </button>
        </div>
      </div>

      <!-- Upload File -->
      <div class="rounded-lg border bg-white shadow-sm p-6">
        <div class="flex items-center gap-3 mb-4">
          <div class="p-2 bg-primary/10 rounded-lg"><Upload class="w-5 h-5 text-primary" /></div>
          <div>
            <h3 class="font-semibold">Upload File</h3>
            <p class="text-xs text-gray-500">Import camp data from file</p>
          </div>
        </div>

        <!-- Drop Zone -->
        <div
          class="border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors"
          :class="isDragging ? 'border-primary bg-primary/5' : 'border-gray-300 hover:border-primary'"
          @dragover.prevent="isDragging = true"
          @dragleave="isDragging = false"
          @drop.prevent="handleDrop"
          @click="fileInput?.click()"
        >
          <Upload class="w-8 h-8 mx-auto mb-2 text-gray-400" />
          <p class="text-sm font-medium text-gray-600">Drop file here or click to browse</p>
          <p class="text-xs text-gray-400 mt-1">Supports CSV, XLSX</p>
          <input ref="fileInput" type="file" accept=".csv,.xlsx" class="hidden" @change="handleFileChange" />
        </div>

        <!-- Selected File Info -->
        <div v-if="selectedFile" class="mt-3 p-3 bg-gray-50 rounded-lg flex items-center justify-between text-sm">
          <div class="flex items-center gap-2">
            <FileSpreadsheet class="w-4 h-4 text-green-600" />
            <span class="font-medium">{{ selectedFile.name }}</span>
            <span class="text-gray-500">({{ (selectedFile.size / 1024).toFixed(1) }} KB)</span>
          </div>
          <button @click="selectedFile = null; importStatus = null" class="text-gray-400 hover:text-gray-600"><X class="w-4 h-4" /></button>
        </div>

        <!-- Progress -->
        <div v-if="importStatus" class="mt-3 space-y-2">
          <div class="flex justify-between text-sm">
            <span :class="importStatus.status === 'error' ? 'text-red-600' : 'text-gray-600'">{{ importStatus.message }}</span>
            <span v-if="importStatus.status !== 'idle'" class="font-medium">{{ importStatus.progress }}%</span>
          </div>
          <div class="h-2 rounded-full bg-gray-200">
            <div class="h-2 rounded-full transition-all"
              :class="importStatus.status === 'error' ? 'bg-red-500' : importStatus.status === 'completed' ? 'bg-green-500' : 'bg-primary'"
              :style="{ width: importStatus.progress + '%' }"></div>
          </div>
          <div v-if="importStatus.status === 'completed'" class="grid grid-cols-3 gap-2 text-xs">
            <div class="p-2 bg-green-50 rounded text-center"><p class="text-green-600 font-bold">{{ importStatus.successRecords }}</p><p class="text-green-600">Success</p></div>
            <div class="p-2 bg-red-50 rounded text-center"><p class="text-red-600 font-bold">{{ importStatus.errorRecords }}</p><p class="text-red-600">Errors</p></div>
            <div class="p-2 bg-gray-50 rounded text-center"><p class="text-gray-700 font-bold">{{ importStatus.totalRecords }}</p><p class="text-gray-600">Total</p></div>
          </div>
        </div>

        <button
          v-if="selectedFile"
          @click="runImport"
          :disabled="importStatus?.status === 'uploading' || importStatus?.status === 'processing'"
          class="mt-3 w-full h-10 rounded-md bg-primary text-white text-sm font-medium hover:bg-primary/90 disabled:opacity-50 inline-flex items-center justify-center gap-2"
        >
          <RefreshCw v-if="importStatus?.status === 'uploading' || importStatus?.status === 'processing'" class="w-4 h-4 animate-spin" />
          <Upload v-else class="w-4 h-4" />
          {{ importStatus?.status === 'uploading' || importStatus?.status === 'processing' ? 'Processing...' : 'Import File' }}
        </button>
      </div>
    </div>

    <!-- Preview Table -->
    <div v-if="previewRecords.length" class="rounded-lg border bg-white shadow-sm overflow-hidden">
      <div class="flex justify-between items-center px-6 py-4 border-b">
        <h3 class="font-semibold">Preview ({{ previewRecords.length }} records)</h3>
        <button @click="previewRecords = []" class="text-sm text-gray-500 hover:text-gray-700 flex items-center gap-1"><Trash2 class="w-4 h-4" />Clear</button>
      </div>
      <div class="overflow-x-auto">
        <table class="w-full text-sm">
          <thead class="bg-gray-50 border-b">
            <tr>
              <th class="px-4 py-3 text-left font-medium text-gray-600">Camp Name</th>
              <th class="px-4 py-3 text-left font-medium text-gray-600">Vendor</th>
              <th class="px-4 py-3 text-left font-medium text-gray-600">Max Cap/Week</th>
              <th class="px-4 py-3 text-left font-medium text-gray-600">Week 1 Dates</th>
              <th class="px-4 py-3 text-left font-medium text-gray-600">Week 1 Price</th>
            </tr>
          </thead>
          <tbody class="divide-y">
            <tr v-for="r in previewRecords" :key="r.id" class="hover:bg-gray-50">
              <td class="px-4 py-3 font-medium">{{ r.campName }}</td>
              <td class="px-4 py-3">{{ r.vendor }}</td>
              <td class="px-4 py-3">{{ r.maxCapacityPerWeek }}</td>
              <td class="px-4 py-3">{{ r.week1DateFrom }} – {{ r.week1DateTo }}</td>
              <td class="px-4 py-3">฿{{ r.week1Price }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { toast } from 'vue-sonner'
import { Upload, Download, FileSpreadsheet, AlertCircle, RefreshCw, Trash2, X } from 'lucide-vue-next'
import { useAcademicYearStore } from '@/stores/academicYear'

const store = useAcademicYearStore()
const yearOptions = computed(() => store.yearOptions)

interface ImportStatus { status: string; progress: number; message: string; totalRecords?: number; successRecords?: number; errorRecords?: number }
interface CampRecord { id: string; campName: string; vendor: string; maxCapacityPerWeek: string; week1DateFrom: string; week1DateTo: string; week1Price: string }

const selectedYear = ref('')
const selectedSeason = ref('')
const selectedFile = ref<File | null>(null)
const isDragging = ref(false)
const importStatus = ref<ImportStatus | null>(null)
const previewRecords = ref<CampRecord[]>([])
const fileInput = ref<HTMLInputElement | null>(null)

function downloadTemplate() {
  if (!selectedYear.value || !selectedSeason.value) { toast.error('Please select academic year and season first'); return }
  toast.success(`Template downloaded for ${selectedSeason.value} Camp ${selectedYear.value}`)
}

function handleFileChange(e: Event) {
  const file = (e.target as HTMLInputElement).files?.[0]
  if (file) { selectedFile.value = file; importStatus.value = null }
}
function handleDrop(e: DragEvent) {
  isDragging.value = false
  const file = e.dataTransfer?.files[0]
  if (file && (file.name.endsWith('.csv') || file.name.endsWith('.xlsx'))) { selectedFile.value = file; importStatus.value = null }
  else toast.error('Please upload a CSV or XLSX file')
}

async function runImport() {
  if (!selectedFile.value) return
  importStatus.value = { status: 'uploading', progress: 20, message: 'Uploading file...' }
  await delay(800)
  importStatus.value = { status: 'processing', progress: 60, message: 'Processing records...' }
  await delay(1000)
  // mock result
  const total = Math.floor(Math.random() * 5) + 3
  const errors = Math.floor(Math.random() * 2)
  importStatus.value = { status: 'completed', progress: 100, message: 'Import completed!', totalRecords: total, successRecords: total - errors, errorRecords: errors }
  previewRecords.value = Array.from({ length: total - errors }, (_, i) => ({
    id: String(i + 1), campName: `Camp Program ${i + 1}`, vendor: i % 2 === 0 ? 'STEM Academy' : 'EduNature',
    maxCapacityPerWeek: '50', week1DateFrom: '2026-06-08', week1DateTo: '2026-06-12', week1Price: '8500'
  }))
  toast.success(`Imported ${total - errors} records successfully`)
}

function delay(ms: number) { return new Promise(r => setTimeout(r, ms)) }
</script>
