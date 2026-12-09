<template>
  <v-app>
    <v-app-bar flat height="72" class="app-bar">
      <div class="app-bar__inner">
        <router-link to="/" class="brand" aria-label="MDP Store home">
          <span class="brand__mark grainy"><v-icon size="20" color="white">mdi-shopping</v-icon></span>
          <span>MDP <em>Store</em></span>
        </router-link>

        <nav class="app-nav d-none d-md-flex" aria-label="Primary">
          <router-link
            v-for="link in links"
            :key="link.to"
            :to="link.to"
            class="app-nav__link"
            :class="{ 'app-nav__link--on': isCurrent(link) }"
            :aria-current="isCurrent(link) ? 'page' : undefined"
          >
            {{ link.label }}
          </router-link>
        </nav>

        <div class="app-bar__actions">
          <v-badge :content="cartCount" :model-value="cartCount > 0" color="primary" offset-x="2" offset-y="2">
            <router-link
              to="/cart"
              class="round-btn"
              :class="{ 'round-btn--bump': bump, 'round-btn--active': onCart }"
              :aria-current="onCart ? 'page' : undefined"
              :aria-label="`Cart, ${cartCount} items`"
            >
              <v-icon>mdi-cart-outline</v-icon>
            </router-link>
          </v-badge>
        </div>
      </div>
    </v-app-bar>

    <v-main>
      <router-view v-slot="{ Component }">
        <transition name="page" mode="out-in">
          <component :is="Component" />
        </transition>
      </router-view>
    </v-main>

    <AppFooter class="d-none d-md-block" />

    <!-- Mobile tab bar -->
    <v-bottom-navigation class="tab-bar d-md-none" :model-value="activeTab" color="primary" grow>
      <v-btn v-for="link in tabs" :key="link.to" :to="link.to" :value="link.to">
        <v-badge v-if="link.to === '/cart'" :content="cartCount" :model-value="cartCount > 0" color="primary" offset-x="-2" offset-y="-2">
          <v-icon>{{ link.icon }}</v-icon>
        </v-badge>
        <v-icon v-else>{{ link.icon }}</v-icon>
        <span>{{ link.label }}</span>
      </v-btn>
    </v-bottom-navigation>

    <v-snackbar v-model="toast.show" :timeout="3500" class="toast" location="bottom">
      <div class="toast__msg" role="status">
        <span class="toast__icon grainy"><v-icon size="18" color="white">mdi-check</v-icon></span>
        <span class="toast__text">
          <strong>{{ toast.text }}</strong>
          <small v-if="toast.detail">{{ toast.detail }}</small>
        </span>
      </div>
      <template v-if="toast.action" #actions>
        <v-btn class="toast__action" variant="flat" color="primary" size="small" :to="toast.action.to" @click="onToastAction">
          {{ toast.action.label }}
        </v-btn>
      </template>
    </v-snackbar>
  </v-app>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import AppFooter from '@/components/Footer.vue';
import { cartCount, toast } from '@/components/cartStore';

/**
 * `match` decides when a nav item counts as current.
 *
 * The detail routes don't nest under their list ('/order/:id' is a sibling of
 * '/orders', not a child), so router-link's own active classes can't infer this:
 * each item says which paths belong to it.
 */
const links = [
  { to: '/', label: 'Shop', icon: 'mdi-home-outline', match: (p: string) => p === '/' || p.startsWith('/product/') },
  { to: '/lists', label: 'Manage', icon: 'mdi-view-grid-outline', match: (p: string) => p === '/lists' },
  { to: '/orders', label: 'Orders', icon: 'mdi-receipt-text-outline', match: (p: string) => p === '/orders' || p.startsWith('/order/') },
];
const tabs = [
  ...links,
  { to: '/cart', label: 'Cart', icon: 'mdi-cart-outline', match: (p: string) => p === '/cart' || p === '/checkout' },
];

const route = useRoute();
const isCurrent = (link: { match: (p: string) => boolean }) => link.match(route.path);
const activeTab = computed(() => tabs.find(isCurrent)?.to);
// Checkout is part of the cart journey, so the cart button stays lit there
const onCart = computed(() => route.path === '/cart' || route.path === '/checkout');

// Cart button nudges when something is added
const bump = ref(false);
watch(cartCount, (now, before) => {
  if (now > before) {
    bump.value = true;
    setTimeout(() => (bump.value = false), 450);
  }
});

function onToastAction() {
  toast.value.action?.run?.();
  toast.value.show = false;
}
</script>

<style>
/* Design tokens — shared by every page.
   Colour is OKLCH: lightness is perceptual, so a ramp built by moving L alone
   keeps contrast predictable, and the accent hues stay even across the scale. */
:root {
  /* Neutrals — one hue (275), lightness does the work */
  --ink: oklch(25.5% 0.027 275);
  --ink-mid: oklch(49.1% 0.026 272);
  --ink-soft: oklch(53.2% 0.026 269);
  --ink-faint: oklch(56.7% 0.027 270);
  --line: oklch(95% 0.004 286);
  --canvas: oklch(100% 0 0);
  --surface: oklch(100% 0 0);
  --tint: oklch(97.1% 0.003 286);
  --tile: oklch(97.1% 0.003 286); /* product photo tiles stay light: the photos have white backgrounds */

  /* Accent — one hue (34), four stops. White on --accent is 4.6:1 */
  --accent: oklch(58.4% 0.195 34);
  --accent-hover: oklch(51.9% 0.177 34);
  --accent-text: oklch(54.8% 0.184 34); /* orange used as text on light surfaces */
  --accent-soft: oklch(96.8% 0.016 36);
  --star: oklch(78.2% 0.159 72);

  --header-bg: oklch(100% 0 0 / 0.9);
  --shadow: oklch(25.5% 0.027 275 / 0.12);
  --shadow-strong: oklch(25.5% 0.027 275 / 0.18);
  --radius: 20px;
  --page-max: 1200px;
  --gutter: 24px;
  --font: 'Mulish', system-ui, -apple-system, 'Segoe UI', sans-serif;

  /* Motion — snappy. Short durations, and an ease that leaves fast and
     settles soft (slow in & slow out), so feedback reads as instant. */
  --t-fast: 110ms;
  --t-base: 170ms;
  --t-slow: 260ms;
  --ease: cubic-bezier(0.22, 1, 0.36, 1); /* decelerating settle */
  --ease-spring: cubic-bezier(0.34, 1.56, 0.64, 1); /* slight overshoot */
}
@media (max-width: 600px) {
  :root { --gutter: 16px; }
}

/* Grain — one tiled SVG of fractal noise, reused by every gradient surface.
   Applied as a ::after overlay so it never tints the text above it. */
.grainy {
  position: relative;
  isolation: isolate;
}
/* Sits above the element's own background but below its content, so the
   grain textures the gradient without ever dirtying text or icons. */
.grainy > * {
  position: relative;
  z-index: 1;
}
.grainy::after {
  content: '';
  position: absolute;
  inset: 0;
  z-index: 0;
  pointer-events: none;
  border-radius: inherit;
  opacity: 0.42;
  mix-blend-mode: overlay;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='140' height='140'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='140' height='140' filter='url(%23n)'/%3E%3C/svg%3E");
}

body,
.v-application,
.v-btn,
.v-field,
.v-label,
.v-list-item,
.v-data-table,
.v-card,
.v-chip {
  font-family: var(--font) !important;
}
body {
  background: var(--canvas);
  color: var(--ink);
  -webkit-font-smoothing: antialiased;
}

/* Skeleton loading: one shimmer for every placeholder */
.sk,
.sk-host::before {
  background: linear-gradient(90deg, var(--tint) 25%, var(--line) 50%, var(--tint) 75%);
  background-size: 200% 100%;
  animation: shimmer 1.4s linear infinite;
}
.sk {
  display: block;
  border-radius: 10px;
}
.sk--line {
  height: 12px;
  border-radius: 6px;
}
@keyframes shimmer {
  from { background-position: 200% 0; }
  to { background-position: -200% 0; }
}
/* Photo containers: skeleton until the photo has loaded, then the photo fades in (see v-fade-in) */
.sk-host {
  position: relative;
}
.sk-host::before {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: inherit;
}
.sk-host.is-ready::before {
  display: none;
}
.img-fade {
  position: relative;
  opacity: 0;
  transform: scale(0.98);
  transition: opacity var(--t-slow) var(--ease), transform var(--t-slow) var(--ease);
}
.img-fade.is-loaded {
  opacity: 1;
  transform: none;
}

/* Page transition — the old page leaves quickly, the new one settles in.
   Asymmetric timing keeps navigation feeling immediate rather than staged. */
.page-enter-active {
  transition: opacity var(--t-base) var(--ease), transform var(--t-base) var(--ease);
}
.page-leave-active {
  transition: opacity var(--t-fast) var(--ease), transform var(--t-fast) var(--ease);
}
.page-enter-from {
  opacity: 0;
  transform: translateY(8px);
}
.page-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}

/* Respect the OS "reduce motion" setting */
@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}

/* Toast (teleported out of the app, so it must be unscoped) */
.toast .v-snackbar__wrapper {
  min-width: 0;
  max-width: min(460px, calc(100vw - 32px));
  padding: 6px 8px 6px 6px;
  border: 1px solid var(--line);
  border-radius: 20px !important;
  background: var(--surface) !important;
  color: var(--ink) !important;
  box-shadow: 0 16px 40px var(--shadow-strong) !important;
  font-family: var(--font);
}
.toast .v-snackbar__content {
  padding: 8px 12px 8px 8px;
}
.toast__msg {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 0.9rem;
  font-weight: 700;
  line-height: 1.35;
}
.toast__icon {
  flex: none;
  width: 32px;
  height: 32px;
  display: grid;
  place-items: center;
  border-radius: 11px;
  background: linear-gradient(140deg, var(--accent) 0%, oklch(63% 0.19 42) 100%);
}
.toast__text {
  min-width: 0;
  display: grid;
}
.toast__text strong {
  font-weight: 800;
}
.toast__text small {
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--ink-soft);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.toast .v-snackbar__actions {
  margin-inline-end: 0;
}
.toast__action {
  font-weight: 800;
  letter-spacing: 0;
  color: #fff !important;
}

/* Disabled buttons: a clear grey state instead of a washed-out orange */
.v-btn.v-btn--disabled {
  opacity: 1 !important;
}
.v-btn.v-btn--disabled.bg-primary {
  background: var(--tint) !important;
  color: var(--ink-faint) !important;
}
/* Orange text buttons use the text-safe orange (passes contrast) */
.v-btn--variant-text.text-primary,
.v-btn--variant-plain.text-primary {
  color: var(--accent-text) !important;
}
.v-field input::placeholder,
.v-field textarea::placeholder {
  color: var(--ink-faint) !important;
  opacity: 1 !important;
}

.round-btn {
  text-decoration: none;
  width: 44px;
  height: 44px;
  display: grid;
  place-items: center;
  border: 0;
  border-radius: 50%;
  background: var(--tint);
  color: var(--ink);
  cursor: pointer;
  transition: background var(--t-fast) var(--ease), color var(--t-fast) var(--ease),
    transform var(--t-fast) var(--ease);
}
.round-btn:hover,
.round-btn--active,
.round-btn.router-link-exact-active {
  background: var(--accent-soft);
  color: var(--accent-text);
}
.round-btn:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 2px;
}
.round-btn:active {
  transform: scale(0.92);
}
/* Cart bump: anticipation (squash) -> overshoot (stretch) -> settle.
   Exaggerated feedback, so an add never goes unnoticed. */
.round-btn--bump {
  animation: bump 420ms var(--ease);
}
@keyframes bump {
  15% { transform: scale(0.88, 1.06); }
  40% { transform: scale(1.22, 0.9); }
  65% { transform: scale(0.96, 1.03); }
  100% { transform: scale(1); }
}
</style>

<style scoped>
.app-bar {
  background: var(--header-bg) !important;
  backdrop-filter: saturate(180%) blur(12px);
  border-bottom: 1px solid var(--line);
  color: var(--ink);
}
.app-bar__inner {
  width: 100%;
  max-width: var(--page-max);
  margin: 0 auto;
  padding: 0 var(--gutter);
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
}

.brand {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  justify-self: start;
  color: var(--ink);
  text-decoration: none;
  font-weight: 800;
  font-size: 1.15rem;
}
.brand em {
  font-style: normal;
  font-weight: 500;
  color: var(--accent-text);
}
.brand__mark {
  width: 36px;
  height: 36px;
  display: grid;
  place-items: center;
  border-radius: 12px;
  background: linear-gradient(140deg, var(--accent) 0%, oklch(63% 0.19 42) 100%);
}

.app-nav {
  gap: 8px;
  padding: 4px;
  border-radius: 999px;
  background: var(--tint);
}
.app-nav__link {
  padding: 8px 22px;
  border-radius: 999px;
  color: var(--ink-soft);
  text-decoration: none;
  font-size: 0.92rem;
  font-weight: 700;
  transition: color var(--t-fast) var(--ease), background var(--t-fast) var(--ease);
}
.app-nav__link:hover {
  color: var(--ink);
}
.app-nav__link--on {
  background: var(--accent);
  color: #fff;
}

.app-bar__actions {
  grid-column: 3;
  justify-self: end;
  display: flex;
  align-items: center;
  gap: 10px;
}

.tab-bar {
  border-top: 1px solid var(--line);
  box-shadow: 0 -8px 24px var(--shadow) !important;
  background: var(--header-bg) !important;
  backdrop-filter: saturate(180%) blur(12px);
}
.tab-bar .v-btn {
  font-weight: 700;
  font-size: 0.72rem;
}

@media (max-width: 960px) {
  .app-bar__inner {
    grid-template-columns: 1fr auto;
  }
}
</style>
