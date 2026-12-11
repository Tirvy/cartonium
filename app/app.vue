<template>
  <NuxtLoadingIndicator />
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>

<script setup lang="ts">

import { ogLocaleFor } from '@/utils/ogLocale';

const currentClub: Ref<Club> = useState('club');
const { t, locale } = useI18n();

useSeoMeta({
  ogLocale: () => ogLocaleFor(locale.value),
});

useHead({
  htmlAttrs: {
    lang: () => locale.value,
    dir: 'ltr',
  },
  titleTemplate: (title) => {
    const clubname = currentClub.value?.title;
    const appTitle = t('app.title');
    if (title) {
      return `${title} - Cartonis`;
    }
    return clubname
      ? `${clubname} - ${appTitle}`
      : appTitle
  }
})
</script>

<style>
.v-card-title {
  white-space: normal;
}
</style>