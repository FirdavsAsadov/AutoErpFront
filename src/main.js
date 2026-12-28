import { createApp } from 'vue'
import { createPinia } from 'pinia'
import '@fontsource/barlow/400.css'
import '@fontsource/barlow/500.css'
import '@fontsource/barlow/600.css'
import '@fontsource/barlow-condensed/600.css'
import './main.css'
import App from './App.vue'
import router from './router'
import { onUnauthorized } from './api/http'
import { useAuthStore } from './store/auth'

const app = createApp(App).use(createPinia())

onUnauthorized(() => {
  const auth = useAuthStore()
  if (!auth.isSignedIn) return
  auth.clear()
  router.push({ name: 'login', query: { reason: 'expired', redirect: router.currentRoute.value.fullPath } })
})

app.use(router).mount('#app')
