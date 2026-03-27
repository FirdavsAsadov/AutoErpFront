import { createRouter, createWebHistory } from 'vue-router'
import LoginView from '../views/LoginView.vue'
import DashboardView from '../views/DashboardView.vue'
import CarTypesView from '../views/CarTypesView.vue'
import ProductsView from '../views/ProductsView.vue'
import ProductTypesView from '../views/ProductTypesView.vue'
import ReasonTypesView from '../views/ReasonTypesView.vue'
import UsersView from '../views/UsersView.vue'
import InventoryLogsView from '../views/InventoryLogsView.vue'

const routes = [
  {
    path: '/login',
    name: 'Login',
    component: LoginView,
  },
  {
    path: '/',
    component: () => import('../components/AppLayout.vue'),
    meta: { requiresAuth: true },
    children: [
      {
        path: '',
        name: 'Dashboard',
        component: DashboardView,
      },
      {
        path: 'car-types',
        name: 'CarTypes',
        component: CarTypesView,
      },
      {
        path: 'products',
        name: 'Products',
        component: ProductsView,
      },
      {
        path: 'product-types',
        name: 'ProductTypes',
        component: ProductTypesView,
      },
      {
        path: 'reason-types',
        name: 'ReasonTypes',
        component: ReasonTypesView,
      },
      {
        path: 'users',
        name: 'Users',
        component: UsersView,
      },
      {
        path: 'inventory-logs',
        name: 'InventoryLogs',
        component: InventoryLogsView,
      },
    ],
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

router.beforeEach((to, from, next) => {
  const token = localStorage.getItem('token')
  if (to.meta.requiresAuth && !token) {
    next('/login')
  } else if (to.path === '/login' && token) {
    next('/')
  } else {
    next()
  }
})

export default router
