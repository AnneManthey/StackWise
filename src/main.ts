import './assets/main.css'

import { createApp } from 'vue'
import { createPinia } from 'pinia'

import App from './App.vue'
import router from './router'
import { applyDemoSwitch } from './services/demo'

// Development only: /?demo shows placeholder decks, /?demo=off hides them again.
applyDemoSwitch(window.location.search)

const app = createApp(App)

app.use(createPinia())
app.use(router)

app.mount('#app')
