<template>
  <NuxtLoadingIndicator />
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>

<script setup lang="ts">

const currentClub: Ref<Club> = useState('club');
const { t, locale } = useI18n();

useHead({
  htmlAttrs: {
    lang: () => locale.value,
  },
  titleTemplate: () => {
    const clubname = currentClub.value?.title;
    const appTitle = t('app.title');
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