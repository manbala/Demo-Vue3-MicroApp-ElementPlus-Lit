import { createRouter, createWebHistory } from 'vue-router'
import Home from '../views/Home.vue'
import SubVue from '../views/SubVue.vue'
import SubVue2 from '../views/SubVue2.vue'

const router = createRouter({

  history: createWebHistory(),
  routes: [
    { path: '/', name: 'home', component: Home },
    { path: '/vue/:pathMatch(.*)*', name: 'sub-vue', component: SubVue },
    { path: '/vue2/:pathMatch(.*)*', name: 'sub-vue2', component: SubVue2 },
  ],

})

export default router
