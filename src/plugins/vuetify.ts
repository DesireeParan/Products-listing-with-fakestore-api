/**
 * plugins/vuetify.ts
 *
 * Framework documentation: https://vuetifyjs.com`
 */

// Styles
import 'vuetify/styles'

// Composables
import { createVuetify } from 'vuetify'
import { aliases } from 'vuetify/iconsets/mdi-svg'
import { appIconSet } from './icons'

// https://vuetifyjs.com/en/introduction/why-vuetify/#feature-guides
export default createVuetify({
  icons: {
    defaultSet: 'app',
    aliases,
    sets: { app: appIconSet },
  },
  theme: {
    defaultTheme: 'light',
    themes: {
      light: {
        dark: false,
        colors: {
          background: '#ffffff',
          surface: '#ffffff',
          primary: '#d63d18',
          secondary: '#1f2230',
          error: '#c2310f',
        },
      },
    },
  },
  defaults: {
    VBtn: { elevation: 0, rounded: 'xl', class: 'text-none' },
    VTextField: { variant: 'solo-filled', flat: true, density: 'comfortable', rounded: 'xl', color: 'primary' },
    VSelect: { variant: 'solo-filled', flat: true, density: 'comfortable', rounded: 'xl', color: 'primary' },
    /**
     * Menus close on scroll instead of Vuetify's default, which freezes the page
     * behind them: an anchored menu can't follow its activator once the page
     * moves, so closing beats leaving it stranded mid-screen.
     *
     * Deliberately NOT set on VOverlay: that would also catch v-dialog, and a
     * modal must survive scrolling — closing a half-filled form would lose work.
     */
    VMenu: { scrollStrategy: 'close' },
  },
})
