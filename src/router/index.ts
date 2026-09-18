import { createRouter, createWebHashHistory } from 'vue-router'
import GameView from '../views/GameView.vue'

export const router = createRouter({
  history: createWebHashHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', name: 'game', component: GameView },
    { path: '/rules', name: 'rules', component: () => import('../views/RulesView.vue') },
    { path: '/records', name: 'records', component: () => import('../views/RecordsView.vue') },
    { path: '/glossary', name: 'glossary', component: () => import('../views/GlossaryView.vue') },
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
})
