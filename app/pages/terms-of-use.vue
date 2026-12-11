<template>
  <common-legal-document :document="document" />
</template>

<script setup lang="ts">
import { legalContent, type LegalLocale } from '@/data/legal';

const { locale } = useI18n();
const document = computed(() => legalContent.terms[locale.value as LegalLocale] ?? legalContent.terms.en);

useSeoMeta({
  title: () => document.value.title,
  description: () => document.value.intro,
});

definePageMeta({
  name: 'terms-of-use',
});
</script>
