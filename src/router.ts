import { createRouter, createWebHistory } from 'vue-router';
import type { RouteRecordRaw } from 'vue-router';
import ProductList from './components/ProductList.vue';
import ProductMgmt from './components/ProductMgmt.vue';
import Cart from './components/Cart.vue';

// Checkout and order pages are only needed late in the journey: load them on demand
const routes: RouteRecordRaw[] = [
  { path: '/', component: ProductList },
  { path: '/lists', component: ProductMgmt },
  { path: '/cart', component: Cart },
  { path: '/product/:id', component: () => import('./components/ProductPage.vue') },
  { path: '/checkout', component: () => import('./components/Checkout.vue') },
  { path: '/orders', component: () => import('./components/OrderHistory.vue') },
  { path: '/order/:id', component: () => import('./components/OrderConfirmation.vue') },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior: () => ({ top: 0 }),
});

export default router;
