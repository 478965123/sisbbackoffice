<template>
  <div class="space-y-6">
    <div>
      <h2 class="text-xl font-semibold">Event Import</h2>
      <p class="text-sm text-gray-500">Import event and exam data from Excel or CSV files. Download the template first to ensure proper formatting.</p>
    </div>

    <div class="grid gap-6 lg:grid-cols-3">
      <!-- Main: Upload -->
      <div class="lg:col-span-2 space-y-6">
        <div class="rounded-lg border bg-white shadow-sm p-6">
          <div class="flex items-center gap-2 mb-1">
            <Upload class="w-5 h-5" />
            <h3 class="font-semibold">Import Events</h3>
          </div>
          <p class="text-xs text-gray-500 mb-4">Upload your event data file and select the appropriate term</p>

          <div class="space-y-4">
            <!-- File Select -->
            <div class="space-y-2">
              <label class="text-sm font-medium">Select File</label>
              <input
                type="file" accept=".xlsx,.xls,.csv"
                :disabled="importStatus?.status === 'uploading' || importStatus?.status === 'processing'"
                @change="handleFileChange"
                class="w-full text-sm border border-gray-300 rounded-md px-3 py-2 file:mr-3 file:py-1 file:px-3 file:rounded file:border-0 file:text-sm file:bg-primary file:text-white hover:file:bg-primary/90 focus:outline-none"
              />
              <p v-if="selectedFile && !parseError" class="text-sm text-gray-500">
                Selected: {{ selectedFile.name }} ({{ (selectedFile.size / 1024).toFixed(1) }} KB)
                <span v-if="previewData.length > 0"> — {{ previewData.length }} record(s) found</span>
              </p>
              <p v-if="parseError" class="text-sm text-red-600">{{ parseError }}</p>
            </div>

            <!-- Preview Table -->
            <div v-if="previewData.length > 0" class="space-y-2">
              <div class="flex items-center justify-between">
                <label class="text-sm font-medium">Preview ({{ previewData.length }} records)</label>
                <span class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border border-green-300 text-green-600 bg-green-50">Ready to import</span>
              </div>
              <div class="border rounded-md overflow-auto max-h-60">
                <table class="w-full text-sm">
                  <thead class="bg-gray-50 border-b">
                    <tr>
                      <th class="px-3 py-2 text-left font-medium text-gray-600">Event Name</th>
                      <th class="px-3 py-2 text-left font-medium text-gray-600">Category</th>
                      <th class="px-3 py-2 text-left font-medium text-gray-600">Date</th>
                      <th class="px-3 py-2 text-left font-medium text-gray-600">Price</th>
                      <th class="px-3 py-2 text-left font-medium text-gray-600">Quota</th>
                    </tr>
                  </thead>
                  <tbody class="divide-y">
                    <tr v-for="r in previewData" :key="r.id">
                      <td class="px-3 py-2 font-medium">{{ r.eventName }}</td>
                      <td class="px-3 py-2"><span class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border border-gray-300 text-gray-600">{{ r.category || '—' }}</span></td>
                      <td class="px-3 py-2 text-sm">{{ r.date || '—' }}</td>
                      <td class="px-3 py-2 text-sm">{{ r.price ? '฿' + r.price.toLocaleString() : 'Free' }}</td>
                      <td class="px-3 py-2 text-sm">{{ r.quota || '—' }}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <!-- Term Select -->
            <div class="space-y-2">
              <label class="text-sm font-medium">Academic Term</label>
              <select v-model="selectedTerm" class="w-full h-10 rounded-md border border-gray-300 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary">
                <option value="">Select term</option>
                <option value="2024-term1">Term 1 2024</option>
                <option value="2024-term2">Term 2 2024</option>
                <option value="2024-term3">Term 3 2024</option>
                <option value="2025-term1">Term 1 2025</option>
              </select>
            </div>

            <!-- Progress -->
            <div v-if="importStatus && importStatus.status !== 'idle'" class="space-y-2">
              <div class="flex items-center justify-between">
                <label class="text-sm font-medium">Import Progress</label>
                <span class="text-sm text-gray-500">{{ importStatus.progress }}%</span>
              </div>
              <div class="h-2 rounded-full bg-gray-200">
                <div class="h-2 rounded-full transition-all"
                  :class="importStatus.status === 'error' ? 'bg-red-500' : importStatus.status === 'completed' ? 'bg-green-500' : 'bg-primary'"
                  :style="{ width: importStatus.progress + '%' }"></div>
              </div>
              <p class="text-sm text-gray-500">{{ importStatus.message }}</p>
            </div>

            <!-- Completed Alert -->
            <div v-if="importStatus?.status === 'completed'" class="flex items-start gap-2 p-3 bg-green-50 border border-green-200 rounded-md text-sm text-green-800">
              <CheckCircle class="w-4 h-4 mt-0.5 flex-shrink-0" />
              <span>Import completed! {{ importStatus.successRecords }} records imported successfully, {{ importStatus.errorRecords }} records with errors.</span>
            </div>

            <!-- Actions -->
            <div class="flex gap-2">
              <button
                @click="handleImport"
                :disabled="previewData.length === 0 || !selectedTerm || importStatus?.status === 'uploading' || importStatus?.status === 'processing'"
                class="inline-flex items-center gap-2 h-10 px-4 text-sm rounded-md bg-primary text-white font-medium hover:bg-primary/90 disabled:opacity-50"
              >
                <RefreshCw v-if="importStatus?.status === 'uploading' || importStatus?.status === 'processing'" class="w-4 h-4 animate-spin" />
                <Upload v-else class="w-4 h-4" />
                Import Events
              </button>
              <button v-if="importStatus?.status === 'completed'" @click="resetImport" class="h-10 px-4 text-sm rounded-md border border-gray-300 hover:bg-gray-50 font-medium">
                Import New File
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Sidebar -->
      <div class="space-y-6">
        <div class="rounded-lg border bg-white shadow-sm p-6">
          <div class="flex items-center gap-2 mb-4">
            <FileSpreadsheet class="w-5 h-5" />
            <h3 class="font-semibold">Download Template</h3>
          </div>
          <p class="text-sm text-gray-500 mb-4">Download the Excel template to ensure your data is formatted correctly before importing.</p>
          <button @click="downloadTemplate" class="w-full h-10 rounded-md border border-gray-300 hover:bg-gray-50 text-sm font-medium inline-flex items-center justify-center gap-2">
            <Download class="w-4 h-4" /> Download Template
          </button>
        </div>

        <div class="rounded-lg border bg-white shadow-sm p-6">
          <h3 class="font-semibold mb-3">Import Guidelines</h3>
          <div class="space-y-3 text-sm">
            <div>
              <p class="font-medium mb-1">Required Fields:</p>
              <ul class="space-y-1 text-gray-500 ml-3">
                <li>• Event Name</li>
                <li>• Category (Events / Exam)</li>
                <li>• Event Date</li>
              </ul>
            </div>
            <div>
              <p class="font-medium mb-1">Optional Fields:</p>
              <ul class="space-y-1 text-gray-500 ml-3">
                <li>• End Date</li>
                <li>• Price (THB), default 0 = Free</li>
                <li>• Quota</li>
                <li>• Description</li>
                <li>• Academic Year / Term</li>
                <li>• Notes</li>
              </ul>
            </div>
            <div>
              <p class="font-medium mb-1">File Requirements:</p>
              <ul class="space-y-1 text-gray-500 ml-3">
                <li>• Max file size: 10MB</li>
                <li>• Formats: .xlsx, .xls, .csv</li>
                <li>• Max 1000 records per file</li>
              </ul>
            </div>
            <div class="flex items-start gap-2 p-3 bg-blue-50 border border-blue-200 rounded-md text-xs text-blue-800">
              <AlertCircle class="w-4 h-4 mt-0.5 flex-shrink-0" />
              <span>Imported events will appear in Event Management with status "Draft".</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Imported Events List -->
    <div v-if="importedEvents.length > 0" class="rounded-lg border bg-white shadow-sm overflow-hidden">
      <div class="flex items-center justify-between px-6 py-4 border-b">
        <div>
          <h3 class="font-semibold">Imported Events</h3>
          <p class="text-sm text-gray-500">{{ importedEvents.length }} event(s) imported this session</p>
        </div>
        <button @click="importedEvents = []" class="inline-flex items-center gap-2 h-8 px-3 text-sm text-red-600 hover:text-red-700 border border-gray-300 rounded-md hover:bg-gray-50">
          <Trash2 class="w-4 h-4" />Clear All
        </button>
      </div>
      <div class="overflow-x-auto">
        <table class="w-full text-sm">
          <thead class="bg-gray-50 border-b">
            <tr>
              <th class="px-4 py-3 text-left font-medium text-gray-600">Event Name</th>
              <th class="px-4 py-3 text-left font-medium text-gray-600">Category</th>
              <th class="px-4 py-3 text-left font-medium text-gray-600">Date</th>
              <th class="px-4 py-3 text-left font-medium text-gray-600">Price</th>
              <th class="px-4 py-3 text-left font-medium text-gray-600">Quota</th>
              <th class="px-4 py-3 text-left font-medium text-gray-600">Status</th>
            </tr>
          </thead>
          <tbody class="divide-y">
            <tr v-for="ev in importedEvents" :key="ev.id">
              <td class="px-4 py-3 font-medium">{{ ev.name }}</td>
              <td class="px-4 py-3"><span class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border border-gray-300 text-gray-600 capitalize">{{ ev.category }}</span></td>
              <td class="px-4 py-3 text-sm">{{ ev.date || '—' }}</td>
              <td class="px-4 py-3 text-sm">{{ ev.price ? '฿' + ev.price.toLocaleString() : 'Free' }}</td>
              <td class="px-4 py-3 text-sm">{{ ev.quota || '—' }}</td>
              <td class="px-4 py-3"><span class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border border-gray-300 text-gray-600">Draft</span></td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { toast } from 'vue-sonner'
import { Upload, Download, FileSpreadsheet, AlertCircle, CheckCircle, RefreshCw, Trash2 } from 'lucide-vue-next'

interface ImportStatus { status: string; progress: number; message: string; totalRecords?: number; successRecords?: number; errorRecords?: number }
interface EventRecord { id: string; eventName: string; category: string; date: string; endDate: string; price: number; quota: number; description: string }
interface ImportedEvent { id: string; name: string; category: string; date: string; price: number; quota: number; status: string }

const selectedFile = ref<File | null>(null)
const selectedTerm = ref('')
const parseError = ref('')
const previewData = ref<EventRecord[]>([])
const importedEvents = ref<ImportedEvent[]>([])
const importStatus = ref<ImportStatus | null>(null)

function parseCSVLine(line: string): string[] {
  const result: string[] = []
  let current = '', inQuotes = false
  for (let i = 0; i < line.length; i++) {
    const c = line[i]
    if (c === '"') { if (inQuotes && line[i+1] === '"') { current += '"'; i++ } else inQuotes = !inQuotes }
    else if (c === ',' && !inQuotes) { result.push(current.trim()); current = '' }
    else current += c
  }
  result.push(current.trim())
  return result
}

function parseCSV(text: string): EventRecord[] {
  const lines = text.split('\n').map(l => l.trim()).filter(l => l.length > 0)
  if (lines.length < 2) throw new Error('File must have a header row and at least one data row')
  const headers = parseCSVLine(lines[0]).map(h => h.toLowerCase())
  const getIdx = (kw: string[]) => headers.findIndex(h => kw.some(k => h.includes(k)))
  const nameIdx = getIdx(['event name', 'name'])
  if (nameIdx === -1) throw new Error("Missing required column: 'Event Name'")
  const catIdx = getIdx(['category', 'cat'])
  const dateIdx = getIdx(['event date', 'date'])
  const endDateIdx = getIdx(['end date'])
  const priceIdx = getIdx(['price'])
  const quotaIdx = getIdx(['quota'])
  const descIdx = getIdx(['description', 'desc'])
  const results: EventRecord[] = []
  for (let i = 1; i < lines.length; i++) {
    const vals = parseCSVLine(lines[i])
    const name = vals[nameIdx] || ''
    if (!name) continue
    results.push({ id: `r-${i}`, eventName: name, category: catIdx >= 0 ? vals[catIdx] || 'Events' : 'Events', date: dateIdx >= 0 ? vals[dateIdx] || '' : '', endDate: endDateIdx >= 0 ? vals[endDateIdx] || '' : '', price: priceIdx >= 0 ? Number(vals[priceIdx]) || 0 : 0, quota: quotaIdx >= 0 ? Number(vals[quotaIdx]) || 0 : 0, description: descIdx >= 0 ? vals[descIdx] || '' : '' })
  }
  if (results.length === 0) throw new Error('No valid data rows found')
  return results
}

function handleFileChange(e: Event) {
  const file = (e.target as HTMLInputElement).files?.[0]
  if (!file) return
  selectedFile.value = file; parseError.value = ''; importStatus.value = null
  const reader = new FileReader()
  reader.onload = ev => {
    try {
      const parsed = parseCSV(ev.target?.result as string)
      previewData.value = parsed; parseError.value = ''
      toast.success(`${parsed.length} record(s) found in file`)
    } catch (err: any) {
      previewData.value = []; parseError.value = err.message || 'Failed to parse file'
      toast.error(err.message || 'Failed to parse file')
    }
  }
  reader.onerror = () => { parseError.value = 'Failed to read file' }
  reader.readAsText(file)
}

async function handleImport() {
  if (!selectedFile.value || !selectedTerm.value || previewData.value.length === 0) {
    toast.error('Please select a file and term before importing'); return
  }
  importStatus.value = { status: 'uploading', progress: 20, message: 'Uploading file...' }
  await delay(500)
  importStatus.value = { status: 'processing', progress: 60, message: 'Processing event data...' }
  await delay(1000)
  const converted: ImportedEvent[] = previewData.value.map(r => ({ id: `imp-${Date.now()}-${Math.random().toString(36).slice(2,7)}`, name: r.eventName, category: r.category, date: r.date, price: r.price, quota: r.quota, status: 'draft' }))
  importedEvents.value = [...converted, ...importedEvents.value]
  importStatus.value = { status: 'completed', progress: 100, message: 'Import completed successfully!', totalRecords: previewData.value.length, successRecords: previewData.value.length, errorRecords: 0 }
  toast.success(`${previewData.value.length} event(s) imported successfully!`)
  previewData.value = []
}

function resetImport() { selectedFile.value = null; selectedTerm.value = ''; importStatus.value = null; parseError.value = '' }
function delay(ms: number) { return new Promise(r => setTimeout(r, ms)) }

function downloadTemplate() {
  const headers = ['Event Name', 'Category', 'Event Date', 'End Date', 'Price (THB)', 'Quota', 'Description', 'Academic Year', 'Term', 'Notes']
  const sampleData = [
    ['Songkran STEM Festival', 'Events', '2026-04-13', '', '1200', '200', 'Thai New Year-themed STEM activities', '2024-2025', 'Term 2', ''],
    ['Mid-Year Assessment 2026', 'Exam', '2026-06-15', '', '0', '500', 'Comprehensive mid-year examination', '2024-2025', 'Term 2', 'Bring stationery'],
    ['Inter-School Science Fair', 'Events', '2026-05-20', '2026-05-21', '500', '120', 'Annual science fair', '2024-2025', 'Term 2', 'Lab coats required'],
  ]
  const csv = [headers.join(','), ...sampleData.map(r => r.join(','))].join('\n')
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url; a.download = 'event_import_template.csv'
  document.body.appendChild(a); a.click()
  document.body.removeChild(a); URL.revokeObjectURL(url)
  toast.success('Event import template downloaded successfully')
}
</script>
