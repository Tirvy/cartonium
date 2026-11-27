// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  devtools: { enabled: true },

  devServer: {
    // port is important for telegram-bot login feature with local dev server
    host: '0.0.0.0',
    port: 80,
  },

  app: {
    head: {
      title: 'Cartonis',
    }
  },

  modules: [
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
      // { code: 'ka', name: 'ქართული', file: 'ka.json', language: 'ka-GE'},
    ],
    bundle: {
      optimizeTranslationDirective: false,
    },
  },
  dayjs: {
    plugins: ['weekday'],
    locales: ['ru'],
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

  runtimeConfig: {
    public: {
      botLogin: '',
    },
    session: {
      name: 'cartonium-session',
      password: '',
    },
  },


  typescript: {
    // The legacy tree still has many type errors; don't enable until they are fixed.
    typeCheck: false,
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

  compatibilityDate: '2024-10-24',
})