import { createRouter, createWebHistory } from 'vue-router'
import Home from '../views/Home.vue'
import SubApp1 from '../views/SubApp1.vue'
import SubApp2 from '../views/SubApp2.vue'

const router = createRouter({

  history: createWebHistory(),
  routes: [
    { path: '/', name: 'home', component: Home },
    { path: '/sub-app-1/:pathMatch(.*)*', name: 'sub-app-1', component: SubApp1 },
    { path: '/sub-app-2/:pathMatch(.*)*', name: 'sub-app-2', component: SubApp2 },
  ],

})

export default router
