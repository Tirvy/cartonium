<template>
  <common-legal-document :document="document" />
</template>

<script setup lang="ts">
import { legalContent, type LegalLocale } from '@/data/legal';

const { locale } = useI18n();
const document = computed(() => legalContent.privacy[locale.value as LegalLocale] ?? legalContent.privacy.en);

useSeoMeta({
  title: () => document.value.title,
  description: () => document.value.intro,
});

definePageMeta({
  name: 'privacy-policy',
});
</script>
