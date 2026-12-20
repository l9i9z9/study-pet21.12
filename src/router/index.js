import { createRouter, createWebHashHistory } from 'vue-router'
import TodayView from '../views/TodayView.vue'
import SubjectsView from '../views/SubjectsView.vue'
import PlanView from '../views/PlanView.vue'
import FocusView from '../views/FocusView.vue'

export default createRouter({
  history: createWebHashHistory(),
  scrollBehavior: () => ({ top: 0 }),
  routes: [
    { path: '/', component: TodayView, meta: { title: 'Сегодня' } },
    { path: '/subjects', component: SubjectsView, meta: { title: 'Предметы' } },
    { path: '/plan', component: PlanView, meta: { title: 'План подготовки' } },
    { path: '/focus', component: FocusView, meta: { title: 'Фокус' } },
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
})
