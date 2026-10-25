import { createRouter, createWebHashHistory } from 'vue-router'
import GameView from '../views/GameView.vue'
import HomeView from '../views/HomeView.vue'

export const router = createRouter({
  history: createWebHashHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', name: 'home', component: HomeView },
    { path: '/judge', name: 'game', component: GameView },
    { path: '/thanks', name: 'thanks', component: () => import('../views/ThanksView.vue') },
    { path: '/rules', name: 'rules', component: () => import('../views/RulesView.vue') },
    { path: '/records', name: 'records', component: () => import('../views/RecordsView.vue') },
    { path: '/glossary', name: 'glossary', component: () => import('../views/GlossaryView.vue') },
    { path: '/rulings', name: 'rulings', component: () => import('../views/RulingsView.vue') },
    { path: '/room/:code', name: 'room', component: () => import('../views/RoomView.vue') },
    { path: '/dev/table', name: 'dev-table', component: () => import('../views/DevTableView.vue') },
    { path: '/dev/tts', name: 'dev-tts', component: () => import('../views/DevTtsView.vue') },
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
})
