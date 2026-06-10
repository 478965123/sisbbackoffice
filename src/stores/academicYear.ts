import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export interface Term {
  id: string
  name: string
  startDate: Date | null
  endDate: Date | null
  paymentDeadline: Date | null
}

export interface AcademicYear {
  id: string
  year: string
  terms: Term[]
}

const initialAcademicYears: AcademicYear[] = [
  {
    id: '1', year: '2025-2026',
    terms: [
      { id: '1-1', name: 'Term 1 (August - December)',  startDate: new Date('2025-08-15'), endDate: new Date('2025-12-20'), paymentDeadline: new Date('2025-08-01') },
      { id: '1-2', name: 'Term 2 (January - March)',    startDate: new Date('2026-01-08'), endDate: new Date('2026-03-20'), paymentDeadline: new Date('2025-12-15') },
      { id: '1-3', name: 'Term 3 (April - July)',       startDate: new Date('2026-04-01'), endDate: new Date('2026-06-15'), paymentDeadline: new Date('2026-03-15') },
    ],
  },
  {
    id: '2', year: '2026-2027',
    terms: [
      { id: '2-1', name: 'Term 1 (August - December)',  startDate: null, endDate: null, paymentDeadline: null },
      { id: '2-2', name: 'Term 2 (January - March)',    startDate: null, endDate: null, paymentDeadline: null },
      { id: '2-3', name: 'Term 3 (April - July)',       startDate: null, endDate: null, paymentDeadline: null },
    ],
  },
]

export const useAcademicYearStore = defineStore('academicYear', () => {
  const academicYears = ref<AcademicYear[]>(initialAcademicYears)

  const yearOptions = computed(() =>
    academicYears.value
      .map(y => ({ value: y.year, label: y.year.replace('-', '/') }))
      .sort((a, b) => b.value.localeCompare(a.value))
  )

  const currentYear = computed(() => {
    const now = new Date()
    const startYear = now.getMonth() >= 7 ? now.getFullYear() : now.getFullYear() - 1
    const target = `${startYear}-${startYear + 1}`
    return academicYears.value.find(y => y.year === target)?.year ?? academicYears.value[0]?.year ?? ''
  })

  function addAcademicYear(year: AcademicYear) { academicYears.value.push(year) }
  function updateAcademicYear(id: string, updates: Partial<AcademicYear>) {
    const idx = academicYears.value.findIndex(y => y.id === id)
    if (idx !== -1) academicYears.value[idx] = { ...academicYears.value[idx], ...updates }
  }
  function deleteAcademicYear(id: string) {
    academicYears.value = academicYears.value.filter(y => y.id !== id)
  }

  return { academicYears, yearOptions, currentYear, addAcademicYear, updateAcademicYear, deleteAcademicYear }
})
