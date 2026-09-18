import { createRouter, createWebHashHistory } from 'vue-router'
import GameView from '../views/GameView.vue'

/**
 * 只有「規則」與「紀錄」進路由 —— 這兩頁需要可以單獨丟連結給同事。
 * 遊戲流程本身刻意不進路由：法官誤觸瀏覽器返回鍵不該把一局退回上一夜。
 *
 * GitHub Pages 沒有 SPA fallback，深層網址直接重整會 404，所以用 hash 模式。
 */
export const router = createRouter({
  history: createWebHashHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', name: 'game', component: GameView },
    { path: '/rules', name: 'rules', component: () => import('../views/RulesView.vue') },
    { path: '/records', name: 'records', component: () => import('../views/RecordsView.vue') },
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
})
