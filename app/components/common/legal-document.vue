<template>
  <v-main>
    <v-container class="legal-document">
      <h1 class="text-h4 mb-2">{{ document.title }}</h1>
      <p class="text-caption text-medium-emphasis mb-6">{{ document.updated }}</p>
      <p class="mb-6">{{ document.intro }}</p>

      <section v-for="section in document.sections" :key="section.heading" class="mb-6">
        <h2 class="text-h6 mb-2">{{ section.heading }}</h2>
        <p v-for="(paragraph, index) in section.paragraphs" :key="index" class="mb-2">
          {{ paragraph }}
        </p>
        <ul v-if="section.list?.length" class="ms-6 mb-2">
          <li v-for="item in section.list" :key="item">{{ item }}</li>
        </ul>
      </section>
    </v-container>
  </v-main>
</template>

<script setup lang="ts">
import type { LegalDocument } from '@/data/legal';

defineProps<{
  document: LegalDocument;
}>();
</script>

<style scoped>
.legal-document {
  max-width: 820px;
}
</style>
