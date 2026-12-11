// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  devtools: { enabled: true },

  devServer: {
    // Defaults to 127.0.0.1:80. Override with NUXT_DEV_HOST / NUXT_DEV_PORT when
    // working on a LAN or behind a tunnel.
    host: process.env.NUXT_DEV_HOST || '127.0.0.1',
    port: Number(process.env.NUXT_DEV_PORT || 80),
  },

  app: {
    head: {
      title: 'Cartonis',
    }
  },

  modules: [
    '@nuxt/eslint',
    'nuxt-auth-utils',
    'dayjs-nuxt',
    '@nuxtjs/i18n',
    'vuetify-nuxt-module',
    'nuxt-translation-manager',
  ],
  'translation-manager': {
    // for some reason it doesn't work with #shared/i18n/locales or in app/i18n/locales
    langDir: '../i18n/locales',
  },
  i18n: {
    defaultLocale: 'ru',
    detectBrowserLanguage: {
      fallbackLocale: 'en',
    },
    locales: [
      { code: 'en', name: 'English', file: 'en.json', language: 'en-US' },
      { code: 'ru', name: 'Русский', file: 'ru.json', language: 'ru-RU' },
      { code: 'ka', name: 'ქართული', file: 'ka.json', language: 'ka-GE' },
    ],
    bundle: {
      optimizeTranslationDirective: false,
    },
  },
  dayjs: {
    plugins: ['weekday'],
    locales: ['ru', 'ka'],
    defaultLocale: 'ru',
  },
  imports: {
    dirs: ['types/*.ts'],
  },

  sourcemap: false,
  nitro: {
    experimental: {
      tasks: true
    },
    scheduledTasks: {
      // Running `telegram messages` task every minute
      // '* * * * *': ['telegram:send-messages']
    },
    storage: {
      'gamebox-pics': { driver: 'fs', base: './.data/gamebox-pics' },
      'club-avatars': { driver: 'fs', base: './.data/club-avatars' },
    },
  },

  routeRules: {
    '/**': {
      headers: {
        'X-Content-Type-Options': 'nosniff',
        'X-Frame-Options': 'SAMEORIGIN',
        // Telegram Login completes in a popup and must be able to postMessage
        // the result back to this page.
        'Cross-Origin-Opener-Policy': 'same-origin-allow-popups',
        'Referrer-Policy': 'strict-origin-when-cross-origin',
        'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
      },
    },
    '/images/**': {
      headers: {
        'Cache-Control': 'public, max-age=86400',
      },
    },
  },

  runtimeConfig: {
    botToken: '',
    botLoggerToken: '',
    telegramTechChatId: '',
    botScheduleToken: '',
    botBloodbowlToken: '',
    botBloodbowlSpreadsheet: '',
    botBloodbowlLeague: '',
    botBloodbowlSupportId: '',
    botLubaToken: '',
    botLubaSpreadsheet: '',
    botFloodreaderToken: '',
    public: {
      botLogin: '',
      // Client ID from BotFather -> Login Widget (numeric bot id). Public by design.
      botClientId: '',
      defaultClub: 'terra',
    },
    session: {
      name: 'cartonium-session',
      password: '',
    },
  },


  typescript: {
    typeCheck: true,
  },

  vite: {
    vue: {
      template: {
        // hydrations errors @tirvy 10.24
        // but this needs for img imports in vuetify
        // transformAssetUrls,
      },
    },
  },

  $development: {
    // Vite's type-check overlay uses a bundled TypeScript fixture that is
    // unreliable on fresh installs. Type checking still runs in `npm run
    // typecheck`, CI, and `npm run build`.
    typescript: {
      typeCheck: false,
    },
    // Dev-only fallback so `npm run dev` works without a .env secret.
    // Set NUXT_SESSION_PASSWORD in production (32+ characters).
    runtimeConfig: {
      session: {
        password: 'cartonium-local-dev-session-password-32',
        cookie: {
          secure: false,
        },
      },
    },
  },

  compatibilityDate: '2026-11-28',
})