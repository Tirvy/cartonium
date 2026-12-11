<template>
  <v-btn
    class="text-none"
    color="primary"
    prepend-icon="mdi-login"
    variant="flat"
    @click="open = true"
  >
    {{ $t('auth.sign_in') }}
  </v-btn>

  <v-dialog v-model="open" max-width="420">
    <v-card>
      <v-card-title class="d-flex align-center">
        {{ $t('auth.sign_in') }}
        <v-spacer />
        <v-btn
          :aria-label="$t('common.close')"
          icon="mdi-close"
          size="small"
          variant="text"
          @click="open = false"
        />
      </v-card-title>

      <v-divider />

      <v-card-text class="d-flex flex-column ga-4">
        <commonTelegramLoginButton block :next="next" />

        <div class="d-flex align-center ga-3">
          <v-divider />
          <span class="text-caption text-medium-emphasis">{{ $t('auth.or') }}</span>
          <v-divider />
        </div>

        <commonLogin @success="onEmailSuccess" />
      </v-card-text>
    </v-card>
  </v-dialog>
</template>

<script lang="ts" setup>
const props = defineProps<{
  next?: string
}>()

const route = useRoute()
const open = ref(false)

function nextPath() {
  return props.next || route.fullPath
}

function onEmailSuccess() {
  open.value = false
  // Full reload so every page picks up the new session cookie.
  window.location.assign(nextPath())
}
</script>
