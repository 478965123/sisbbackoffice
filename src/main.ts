import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router'
import i18n from './locales'
import { useBranchStore } from './stores/branch'

import './assets/themes/globals.css'

const app = createApp(App)
const pinia = createPinia()

app.use(pinia)
app.use(router)
app.use(i18n)

// Initialize branch store with mock locations
const branchStore = useBranchStore()
branchStore.initialize(['PU', 'SV', 'TB', 'CM', 'NB', 'RY'])

app.mount('#app')
