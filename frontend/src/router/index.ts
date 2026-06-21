import { createRouter, createWebHistory, RouteRecordRaw } from 'vue-router';

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    redirect: '/orders',
  },
  {
    path: '/orders',
    name: 'Orders',
    component: () => import('@/views/orders/index.vue'),
  },
  {
    path: '/orders/:id',
    name: 'OrderDetail',
    component: () => import('@/views/orders/detail.vue'),
  },
  {
    path: '/classifications',
    name: 'Classifications',
    component: () => import('@/views/classifications/index.vue'),
  },
  {
    path: '/declarations',
    name: 'Declarations',
    component: () => import('@/views/declarations/index.vue'),
  },
  {
    path: '/declarations/:id',
    name: 'DeclarationDetail',
    component: () => import('@/views/declarations/detail.vue'),
  },
  {
    path: '/receipts',
    name: 'Receipts',
    component: () => import('@/views/receipts/index.vue'),
  },
  {
    path: '/trace',
    name: 'Trace',
    component: () => import('@/views/trace/index.vue'),
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

export default router;
