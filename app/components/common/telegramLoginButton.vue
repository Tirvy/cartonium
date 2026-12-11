<template>
  <v-btn
    v-if="enabled"
    :block="block"
    class="text-none"
    color="#119AF5"
    :href="startUrl"
    prepend-icon="mdi-telegram"
    rounded="pill"
    variant="flat"
  >
    {{ $t('auth.login_with_telegram') }}
  </v-btn>
</template>

<script lang="ts" setup>
const props = defineProps<{
  next?: string
  block?: boolean
}>()

const config = useRuntimeConfig()
const route = useRoute()

const enabled = computed(() => Boolean(String(config.public.botClientId || '')))

const startUrl = computed(() => {
  const next = props.next || route.fullPath
  return `/auth/telegram/start?next=${encodeURIComponent(next)}`
})
</script>
