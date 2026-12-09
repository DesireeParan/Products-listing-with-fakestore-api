<template>
  <footer class="site-footer">
    <div class="site-footer__inner">
      <div class="site-footer__brand">
        <div class="site-footer__logo">
          <v-icon size="22">mdi-storefront-outline</v-icon>
          <span>MDP <em>Store</em></span>
        </div>
        <p>Considered products, delivered across the Philippines.</p>
      </div>

      <nav v-for="group in groups" :key="group.title" class="site-footer__col" :aria-label="group.title">
        <h3>{{ group.title }}</h3>
        <ul>
          <li v-for="link in group.links" :key="link.label">
            <router-link :to="link.to">{{ link.label }}</router-link>
          </li>
        </ul>
      </nav>

      <div class="site-footer__col">
        <h3>Contact</h3>
        <ul>
          <li><a href="mailto:support@mdpstore.com">support@mdpstore.com</a></li>
          <li><a href="tel:+639123456789">+63 912 345 6789</a></li>
          <li>Manila, Philippines</li>
        </ul>
      </div>
    </div>

    <div class="site-footer__bottom">
      <span>© {{ year }} MDP Store. All rights reserved.</span>
    </div>
  </footer>
</template>

<script setup lang="ts">
const year = new Date().getFullYear();

const groups = [
  {
    title: 'Shop',
    links: [
      { label: 'All products', to: '/' },
      { label: 'Favourites', to: { path: '/', query: { cat: 'favourites' } } },
      { label: 'Cart', to: '/cart' },
    ],
  },
  {
    title: 'Store',
    links: [{ label: 'Manage products', to: '/lists' }],
  },
];
</script>

<style scoped>
.site-footer {
  margin-top: 40px;
  background: var(--tint);
  color: var(--ink-soft);
  font-size: 0.9rem;
}
.site-footer__inner {
  max-width: var(--page-max);
  margin: 0 auto;
  padding: 56px var(--gutter) 40px;
  display: grid;
  grid-template-columns: 1.6fr repeat(3, 1fr);
  gap: 40px;
}
.site-footer__logo {
  display: flex;
  align-items: center;
  gap: 8px;
  color: var(--ink);
  font-weight: 700;
  font-size: 1.1rem;
  letter-spacing: 0.02em;
}
.site-footer__logo em {
  font-style: normal;
  font-weight: 400;
  color: var(--accent-text);
}
.site-footer__brand p {
  margin: 12px 0 0;
  max-width: 280px;
  line-height: 1.6;
}
.site-footer__col h3 {
  margin: 0 0 14px;
  font-size: 0.72rem;
  font-weight: 800;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--ink);
}
.site-footer__col ul {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: 10px;
}
.site-footer__col a {
  color: inherit;
  text-decoration: none;
  transition: color var(--t-fast) var(--ease);
}
.site-footer__col a:hover {
  color: var(--ink);
  text-decoration: underline;
}
.site-footer__bottom {
  max-width: var(--page-max);
  margin: 0 auto;
  padding: 20px var(--gutter) 28px;
  border-top: 1px solid var(--line);
  font-size: 0.8rem;
}

@media (max-width: 900px) {
  .site-footer__inner {
    grid-template-columns: 1fr 1fr;
    gap: 32px;
    padding-top: 40px;
  }
  .site-footer__brand {
    grid-column: 1 / -1;
  }
}
</style>
