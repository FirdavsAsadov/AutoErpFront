import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/store/auth'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/login', name: 'login', component: () => import('@/views/LoginView.vue'), meta: { title: 'Sign in' } },
    {
      path: '/',
      component: () => import('@/layouts/AppLayout.vue'),
      meta: { requiresAuth: true },
      children: [
        { path: '', name: 'dashboard', component: () => import('@/views/DashboardView.vue'), meta: { title: 'Dashboard' } },
        { path: 'products', name: 'products', component: () => import('@/views/ProductsView.vue'), meta: { title: 'Products' } },
        { path: 'product-types', name: 'product-types', component: () => import('@/views/ProductTypesView.vue'), meta: { title: 'Product types' } },
        { path: 'car-types', name: 'car-types', component: () => import('@/views/CarTypesView.vue'), meta: { title: 'Car types' } },
        { path: 'inventory-logs', name: 'inventory-logs', component: () => import('@/views/InventoryLogsView.vue'), meta: { title: 'Inventory logs' } },
        { path: 'reason-types', name: 'reason-types', component: () => import('@/views/ReasonTypesView.vue'), meta: { title: 'Reason types' } },
        { path: 'users', name: 'users', component: () => import('@/views/UsersView.vue'), meta: { title: 'Users' } },
      ],
    },
    { path: '/:path(.*)*', redirect: '/' },
  ],
})

router.beforeEach((to) => {
  const auth = useAuthStore()
  if (auth.isSignedIn && auth.isExpired()) {
    auth.clear()
    if (to.meta.requiresAuth) return { name: 'login', query: { reason: 'expired', redirect: to.fullPath } }
  }
  if (to.meta.requiresAuth && !auth.isSignedIn) return { name: 'login', query: { redirect: to.fullPath } }
  if (to.name === 'login' && auth.isSignedIn) return { name: 'dashboard' }
})

router.afterEach((to) => { document.title = `${to.meta.title} | AutoERP` })

export default router
