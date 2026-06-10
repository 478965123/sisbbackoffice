<template>
  <div class="space-y-6">
    <!-- Header -->
    <div class="flex justify-between items-center">
      <div>
        <h2 class="text-xl font-semibold">{{ t('termSettings.title') }}</h2>
        <p class="text-sm text-gray-500">{{ t('termSettings.description') }}</p>
      </div>
      <button
        @click="openAddDialog"
        class="inline-flex items-center gap-2 h-9 px-4 text-sm rounded-md bg-primary text-white font-medium hover:bg-primary/90 transition-colors"
      >
        <Plus class="w-4 h-4" />
        {{ t('termSettings.addAcademicYear') }}
      </button>
    </div>

    <!-- Academic Year Cards -->
    <div class="space-y-4">
      <div
        v-for="academicYear in academicYears"
        :key="academicYear.id"
        class="rounded-lg border border-l-4 border-l-primary bg-white overflow-hidden shadow-sm"
      >
        <!-- Card Header (Accordion toggle) -->
        <div
          class="flex items-center justify-between px-6 py-4 cursor-pointer hover:bg-gray-50 transition-colors"
          @click="toggleYear(academicYear.id)"
        >
          <div class="flex items-center gap-3">
            <h3 class="text-lg font-bold">{{ academicYear.year }}</h3>
            <span class="text-xs px-2 py-1 rounded-full bg-gray-100 text-gray-600 font-medium">
              {{ academicYear.terms.length }} {{ t('termSettings.terms') }}
            </span>
          </div>
          <div class="flex items-center gap-2">
            <button
              @click.stop="openEditDialog(academicYear.id, academicYear.year)"
              class="inline-flex items-center justify-center h-8 w-8 rounded-md hover:bg-gray-100 transition-colors"
              :title="t('common.edit')"
            >
              <Pencil class="w-4 h-4" />
            </button>
            <button
              @click.stop="openDeleteDialog(academicYear.id)"
              class="inline-flex items-center justify-center h-8 w-8 rounded-md hover:bg-red-50 hover:text-red-600 transition-colors"
              :title="t('common.delete')"
            >
              <Trash2 class="w-4 h-4" />
            </button>
            <ChevronDown
              class="w-5 h-5 text-gray-400 transition-transform duration-200"
              :class="{ 'rotate-180': expandedYears.has(academicYear.id) }"
            />
          </div>
        </div>

        <!-- Accordion Content -->
        <div v-if="expandedYears.has(academicYear.id)" class="px-6 pb-6 space-y-6 border-t">
          <div
            v-for="(term, termIndex) in academicYear.terms"
            :key="term.id"
            class="border rounded-lg p-4 space-y-4 mt-4"
          >
            <div class="flex items-center justify-between">
              <input
                v-model="term.name"
                class="text-base font-semibold border-none p-0 bg-transparent focus:outline-none focus:ring-0 w-auto"
              />
            </div>

            <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
              <!-- Invoice Start Date (auto from next year) -->
              <div class="space-y-2">
                <label class="text-sm font-medium text-gray-700">{{ t('termSettings.invoiceStartDate') }}</label>
                <div class="flex items-center gap-2 h-10 px-3 rounded-md border border-gray-200 bg-gray-50 text-gray-500 text-sm">
                  <CalendarIcon class="w-4 h-4 flex-shrink-0" />
                  {{ formatDate(getInvoiceStartDate(academicYear, termIndex)) }}
                </div>
              </div>

              <!-- Start Date -->
              <div class="space-y-2">
                <label class="text-sm font-medium text-gray-700">{{ t('termSettings.startDate') }}</label>
                <div class="flex items-center gap-2 h-10 px-3 rounded-md border border-gray-300 bg-white text-sm">
                  <CalendarIcon class="w-4 h-4 flex-shrink-0 text-gray-400" />
                  <input
                    type="date"
                    :value="term.startDate ? toInputDate(term.startDate) : ''"
                    @change="(e) => updateTerm(academicYear.id, term.id, 'startDate', (e.target as HTMLInputElement).value ? new Date((e.target as HTMLInputElement).value) : null)"
                    class="border-none p-0 bg-transparent focus:outline-none flex-1 text-sm"
                  />
                </div>
              </div>

              <!-- End Date -->
              <div class="space-y-2">
                <label class="text-sm font-medium text-gray-700">{{ t('termSettings.endDate') }}</label>
                <div class="flex items-center gap-2 h-10 px-3 rounded-md border border-gray-300 bg-white text-sm">
                  <CalendarIcon class="w-4 h-4 flex-shrink-0 text-gray-400" />
                  <input
                    type="date"
                    :value="term.endDate ? toInputDate(term.endDate) : ''"
                    @change="(e) => updateTerm(academicYear.id, term.id, 'endDate', (e.target as HTMLInputElement).value ? new Date((e.target as HTMLInputElement).value) : null)"
                    class="border-none p-0 bg-transparent focus:outline-none flex-1 text-sm"
                  />
                </div>
              </div>
            </div>

            <!-- Term Summary -->
            <div class="p-3 bg-gray-50 rounded-md">
              <div class="grid grid-cols-1 md:grid-cols-3 gap-3 text-sm">
                <div>
                  <span class="text-gray-500">{{ t('termSettings.invoiceStartDate') }}:</span>
                  {{ formatDate(getInvoiceStartDate(academicYear, termIndex)) }}
                </div>
                <div>
                  <span class="text-gray-500">{{ t('termSettings.duration') }}:</span>
                  {{ getDuration(term.startDate, term.endDate) }}
                </div>
                <div>
                  <span class="text-gray-500">{{ t('termSettings.status') }}:</span>
                  <span :class="term.startDate && term.endDate ? 'text-green-600' : 'text-red-600'">
                    {{ term.startDate && term.endDate ? t('termSettings.complete') : t('termSettings.incomplete') }}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <!-- Save Button -->
          <div class="flex justify-end pt-2">
            <button
              @click="saveAcademicYear(academicYear.id)"
              class="inline-flex items-center gap-2 h-9 px-4 text-sm rounded-md bg-primary text-white font-medium hover:bg-primary/90 transition-colors"
            >
              <Save class="w-4 h-4" />
              {{ t('common.save') }}
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Add Academic Year Dialog -->
    <div v-if="isAddDialogOpen" class="fixed inset-0 z-50 flex items-center justify-center">
      <div class="absolute inset-0 bg-black/50" @click="isAddDialogOpen = false"></div>
      <div class="relative bg-white rounded-lg shadow-xl w-full max-w-md p-6 z-10">
        <h3 class="text-lg font-semibold mb-1">{{ t('termSettings.addAcademicYearTitle') }}</h3>
        <p class="text-sm text-gray-500 mb-4">{{ t('termSettings.addAcademicYearDescription') }}</p>
        <div class="space-y-4">
          <div class="space-y-2">
            <label class="text-sm font-medium">{{ t('termSettings.academicYearLabel') }}</label>
            <input
              v-model="newAcademicYear"
              placeholder="e.g. 2026-2027"
              class="w-full h-10 rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              @keyup.enter="handleAdd"
            />
            <p v-if="addError" class="text-sm text-red-600">{{ addError }}</p>
          </div>
        </div>
        <div class="flex justify-end gap-2 mt-6">
          <button
            @click="isAddDialogOpen = false"
            class="h-9 px-4 text-sm rounded-md border border-gray-300 hover:bg-gray-50 font-medium"
          >
            {{ t('common.cancel') }}
          </button>
          <button
            @click="handleAdd"
            :disabled="!canAdd"
            class="h-9 px-4 text-sm rounded-md bg-primary text-white font-medium hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {{ t('termSettings.continue') }}
          </button>
        </div>
      </div>
    </div>

    <!-- Edit Academic Year Dialog -->
    <div v-if="isEditDialogOpen" class="fixed inset-0 z-50 flex items-center justify-center">
      <div class="absolute inset-0 bg-black/50" @click="isEditDialogOpen = false"></div>
      <div class="relative bg-white rounded-lg shadow-xl w-full max-w-md p-6 z-10">
        <h3 class="text-lg font-semibold mb-1">{{ t('termSettings.editAcademicYearTitle') }}</h3>
        <p class="text-sm text-gray-500 mb-4">{{ t('termSettings.editAcademicYearDescription') }}</p>
        <div class="space-y-4">
          <div class="space-y-2">
            <label class="text-sm font-medium">{{ t('termSettings.academicYearLabel') }}</label>
            <input
              v-model="editYearName"
              placeholder="e.g. 2026-2027"
              class="w-full h-10 rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              @keyup.enter="handleSaveEdit"
            />
            <p v-if="editError" class="text-sm text-red-600">{{ editError }}</p>
          </div>
        </div>
        <div class="flex justify-end gap-2 mt-6">
          <button
            @click="isEditDialogOpen = false"
            class="h-9 px-4 text-sm rounded-md border border-gray-300 hover:bg-gray-50 font-medium"
          >
            {{ t('common.cancel') }}
          </button>
          <button
            @click="handleSaveEdit"
            :disabled="!canEdit"
            class="h-9 px-4 text-sm rounded-md bg-primary text-white font-medium hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {{ t('common.save') }}
          </button>
        </div>
      </div>
    </div>

    <!-- Delete Confirmation Dialog -->
    <div v-if="isDeleteDialogOpen" class="fixed inset-0 z-50 flex items-center justify-center">
      <div class="absolute inset-0 bg-black/50" @click="isDeleteDialogOpen = false"></div>
      <div class="relative bg-white rounded-lg shadow-xl w-full max-w-md p-6 z-10">
        <div class="flex items-center gap-2 mb-2">
          <AlertTriangle class="w-5 h-5 text-red-500" />
          <h3 class="text-lg font-semibold">{{ t('termSettings.deleteConfirmTitle') }}</h3>
        </div>
        <p class="text-sm text-gray-500 mb-6">{{ t('termSettings.deleteConfirmDescription') }}</p>
        <div class="flex justify-end gap-2">
          <button
            @click="isDeleteDialogOpen = false"
            class="h-9 px-4 text-sm rounded-md border border-gray-300 hover:bg-gray-50 font-medium"
          >
            {{ t('common.cancel') }}
          </button>
          <button
            @click="handleConfirmDelete"
            class="h-9 px-4 text-sm rounded-md bg-red-600 text-white font-medium hover:bg-red-700"
          >
            {{ t('common.delete') }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, reactive } from 'vue'
import { useI18n } from 'vue-i18n'
import { format } from 'date-fns'
import { toast } from 'vue-sonner'
import { Plus, Trash2, Pencil, Save, ChevronDown, CalendarIcon, AlertTriangle } from 'lucide-vue-next'
import { useAcademicYearStore, type AcademicYear } from '@/stores/academicYear'

const { t } = useI18n()
const store = useAcademicYearStore()
const academicYears = computed(() => store.academicYears)

// ─── ACCORDION ────────────────────────────────────────────────────────────────
const expandedYears = reactive(new Set<string>())
function toggleYear(id: string) {
  if (expandedYears.has(id)) expandedYears.delete(id)
  else expandedYears.add(id)
}

// ─── HELPERS ─────────────────────────────────────────────────────────────────
const currentYear = new Date().getFullYear()

function toInputDate(d: Date): string {
  return format(d, 'yyyy-MM-dd')
}

function formatDate(d: Date): string {
  return format(d, 'dd MMM yyyy')
}

function getDuration(start: Date | null, end: Date | null): string {
  if (!start || !end) return 'Not set'
  const days = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24))
  return `${days} ${t('termSettings.days')}`
}

function getInvoiceStartDate(year: AcademicYear, termIndex: number): Date {
  const [startY, endY] = year.year.split('-').map(Number)
  const nextYearStr = `${startY + 1}-${endY + 1}`
  const nextYear = academicYears.value.find(y => y.year === nextYearStr)
  if (nextYear && nextYear.terms[termIndex]?.startDate) {
    return nextYear.terms[termIndex].startDate!
  }
  return new Date()
}

function isValidYear(value: string): boolean {
  if (!/^\d{4}-\d{4}$/.test(value)) return false
  const [s, e] = value.split('-').map(Number)
  if (s < currentYear) return false
  if (e !== s + 1) return false
  return true
}

function isDuplicate(value: string, excludeId?: string | null): boolean {
  return academicYears.value.some(y => y.year === value.trim() && y.id !== excludeId)
}

function getYearError(value: string, excludeId?: string | null): string {
  if (!value.trim()) return ''
  if (!/^\d{4}-\d{4}$/.test(value)) return 'Format must be xxxx-xxxx (e.g. 2026-2027)'
  const [s, e] = value.split('-').map(Number)
  if (s < currentYear) return `Start year must be ${currentYear} or later`
  if (e !== s + 1) return 'End year must be start year + 1'
  if (isDuplicate(value, excludeId)) return t('termSettings.yearAlreadyExists')
  return ''
}

// ─── UPDATE TERM ─────────────────────────────────────────────────────────────
function updateTerm(yearId: string, termId: string, field: string, value: any) {
  const year = academicYears.value.find(y => y.id === yearId)
  if (year) {
    store.updateAcademicYear(yearId, {
      terms: year.terms.map(term => term.id === termId ? { ...term, [field]: value } : term)
    })
  }
}

function saveAcademicYear(yearId: string) {
  toast.success('Academic year saved successfully')
}

// ─── ADD DIALOG ───────────────────────────────────────────────────────────────
const isAddDialogOpen = ref(false)
const newAcademicYear = ref('')
const addError = computed(() => getYearError(newAcademicYear.value))
const canAdd = computed(() => newAcademicYear.value.trim() && isValidYear(newAcademicYear.value.trim()) && !isDuplicate(newAcademicYear.value.trim()))

function openAddDialog() {
  newAcademicYear.value = ''
  isAddDialogOpen.value = true
}

function handleAdd() {
  const trimmed = newAcademicYear.value.trim()
  if (!trimmed || !isValidYear(trimmed)) return
  if (isDuplicate(trimmed)) {
    toast.error(t('termSettings.yearAlreadyExists'))
    return
  }
  const timestamp = Date.now().toString()
  const newYear: AcademicYear = {
    id: timestamp,
    year: trimmed,
    terms: [
      { id: `${timestamp}-1`, name: t('termSettings.term1'), startDate: null, endDate: null, paymentDeadline: null },
      { id: `${timestamp}-2`, name: t('termSettings.term2'), startDate: null, endDate: null, paymentDeadline: null },
      { id: `${timestamp}-3`, name: t('termSettings.term3'), startDate: null, endDate: null, paymentDeadline: null },
    ]
  }
  store.addAcademicYear(newYear)
  expandedYears.add(timestamp)
  isAddDialogOpen.value = false
  newAcademicYear.value = ''
}

// ─── EDIT DIALOG ──────────────────────────────────────────────────────────────
const isEditDialogOpen = ref(false)
const editingYearId = ref<string | null>(null)
const editYearName = ref('')
const editError = computed(() => getYearError(editYearName.value, editingYearId.value))
const canEdit = computed(() => editYearName.value.trim() && isValidYear(editYearName.value.trim()) && !isDuplicate(editYearName.value.trim(), editingYearId.value))

function openEditDialog(id: string, currentName: string) {
  editingYearId.value = id
  editYearName.value = currentName
  isEditDialogOpen.value = true
}

function handleSaveEdit() {
  if (!editingYearId.value) return
  const trimmed = editYearName.value.trim()
  if (!trimmed || !isValidYear(trimmed)) return
  if (isDuplicate(trimmed, editingYearId.value)) {
    toast.error(t('termSettings.yearAlreadyExists'))
    return
  }
  store.updateAcademicYear(editingYearId.value, { year: trimmed })
  isEditDialogOpen.value = false
  editingYearId.value = null
  editYearName.value = ''
}

// ─── DELETE DIALOG ────────────────────────────────────────────────────────────
const isDeleteDialogOpen = ref(false)
const deletingYearId = ref<string | null>(null)

function openDeleteDialog(id: string) {
  deletingYearId.value = id
  isDeleteDialogOpen.value = true
}

function handleConfirmDelete() {
  if (deletingYearId.value) {
    store.deleteAcademicYear(deletingYearId.value)
    expandedYears.delete(deletingYearId.value)
    isDeleteDialogOpen.value = false
    deletingYearId.value = null
  }
}
</script>
