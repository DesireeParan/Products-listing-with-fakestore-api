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
  },
})
