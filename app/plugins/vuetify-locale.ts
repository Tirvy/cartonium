import { en, ru } from 'vuetify/locale';
import { createVuetifyAdapter } from 'vuetify/locale/adapters/vuetify';
import type { Composer } from 'vue-i18n';

/**
 * When `@nuxtjs/i18n` is present, `vuetify-nuxt-module` wires Vuetify's locale
 * adapter to the app i18n messages. Those messages don't contain Vuetify's
 * `$vuetify.*` strings, so built-in component texts (data tables, date picker,
 * etc.) would render raw keys.
 *
 * Restore Vuetify's official en/ru packs and fall back to English for any other
 * locale (currently `ka`), while keeping Vuetify's `current` locale in sync
 * with the app locale so the date adapter stays correct.
 */
export default defineNuxtPlugin({
  name: 'vuetify:locale-defaults',
  order: 0,
  dependsOn: ['vuetify:i18n:plugin'],
  setup(nuxtApp) {
    const i18n = nuxtApp.$i18n as Composer;
    const adapter = createVuetifyAdapter({
      locale: i18n.locale.value,
      fallback: 'en',
      messages: { ru, ka: en },
    });

    watch(i18n.locale, (value) => {
      adapter.current.value = value;
    }, { immediate: true });

    nuxtApp.hook('vuetify:configuration', ({ vuetifyOptions }) => {
      if (vuetifyOptions.locale?.adapter) {
        vuetifyOptions.locale.adapter = adapter;
      }
    });
  },
});
