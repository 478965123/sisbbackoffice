import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useBranchStore = defineStore('branch', () => {
  const locations = ref<string[]>([])
  const selectedBranch = ref<string>('ALL')

  function initialize(userLocations: string[]) {
    locations.value = userLocations
    selectedBranch.value = userLocations[0] ?? 'ALL'
  }

  function setBranch(branch: string) {
    selectedBranch.value = branch
  }

  const branchOptions = computed(() =>
    [{ value: 'ALL', label: 'All Branches' }, ...locations.value.map(l => ({ value: l, label: l }))]
  )

  return { locations, selectedBranch, branchOptions, initialize, setBranch }
})
