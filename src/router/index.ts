import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'

/**
 * App routes. Learn, result and legal views are lazy-loaded,
 * so the start page loads fast.
 */
const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  // A new page always starts at the top, e.g. when a footer link is used far down.
  scrollBehavior: () => ({ top: 0 }),
  routes: [
    { path: '/', name: 'home', component: HomeView },
    { path: '/learn', name: 'learn', component: () => import('../views/LearnView.vue') },
    { path: '/result', name: 'result', component: () => import('../views/ResultView.vue') },
    { path: '/impressum', name: 'imprint', component: () => import('../views/ImprintView.vue') },
    { path: '/datenschutz', name: 'privacy', component: () => import('../views/PrivacyView.vue') },
  ],
})

export default router
