import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import { router } from './router'
import './assets/tokens.css'
import { t } from './i18n'

const app = createApp(App)
app.config.globalProperties.$t = t
app.use(createPinia()).use(router).mount('#app')
