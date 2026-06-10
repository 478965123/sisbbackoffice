import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useGlobalStore = defineStore('global', () => {
  const screenLoading = ref(false)

  function setLoading(val: boolean) {
    screenLoading.value = val
  }

  return { screenLoading, setLoading }
})
