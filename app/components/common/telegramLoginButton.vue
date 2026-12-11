<template>
  <v-btn
    v-if="enabled"
    :block="block"
    class="text-none"
    color="#119AF5"
    :disabled="!ready"
    :loading="loading"
    prepend-icon="mdi-telegram"
    rounded="pill"
    variant="flat"
    @click="signIn"
  >
    {{ $t('auth.login_with_telegram') }}
  </v-btn>

  <v-snackbar v-model="snackbar.show" color="error" location="top" timeout="4000">
    {{ snackbar.text }}
  </v-snackbar>
</template>

<script lang="ts" setup>
interface TelegramLoginResult {
  id_token?: string
  user?: Record<string, unknown>
  error?: string
}

interface TelegramLoginApi {
  auth(
    options: { client_id: string; scope?: string[]; lang?: string; nonce?: string },
    callback: (result: TelegramLoginResult) => void,
  ): void
}

const props = defineProps<{
  next?: string
  block?: boolean
}>()

const config = useRuntimeConfig()
const route = useRoute()
const { t } = useI18n()

const clientId = String(config.public.botClientId || '')
const enabled = computed(() => Boolean(clientId))

const ready = ref(false)
const loading = ref(false)
const snackbar = ref({ show: false, text: '' })

let resultTimer: ReturnType<typeof setTimeout> | null = null

function getTelegramLogin(): TelegramLoginApi | undefined {
  return (window as unknown as { Telegram?: { Login?: TelegramLoginApi } }).Telegram?.Login
}

function loadTelegramLogin(): Promise<boolean> {
  return new Promise((resolve) => {
    if (getTelegramLogin()) {
      resolve(true)
      return
    }

    const script = document.createElement('script')
    script.src = 'https://oauth.telegram.org/js/telegram-login.js'
    script.async = true
    script.addEventListener('load', () => resolve(Boolean(getTelegramLogin())))
    script.addEventListener('error', () => resolve(false))
    document.head.appendChild(script)
  })
}

function showError(text: string) {
  snackbar.value.text = text
  snackbar.value.show = true
}

onMounted(async () => {
  if (!enabled.value) {
    return
  }
  ready.value = await loadTelegramLogin()
  if (!ready.value) {
    showError(t('auth.telegram_login_failed'))
  }
})

onBeforeUnmount(() => {
  if (resultTimer) {
    clearTimeout(resultTimer)
  }
})

function signIn() {
  // Must stay synchronous inside the click handler, otherwise browsers block the
  // Telegram auth popup.
  const login = getTelegramLogin()
  if (!login) {
    showError(t('auth.telegram_login_failed'))
    return
  }

  const next = props.next || route.fullPath
  loading.value = true

  if (resultTimer) {
    clearTimeout(resultTimer)
  }
  // Safety net for a blocked popup: no callback ever fires in that case.
  resultTimer = setTimeout(() => {
    loading.value = false
  }, 10_000)

  login.auth({ client_id: clientId, scope: ['profile', 'write'] }, async (result) => {
    if (resultTimer) {
      clearTimeout(resultTimer)
      resultTimer = null
    }
    loading.value = false

    if (result.error || !result.id_token) {
      if (result.error !== 'popup_closed') {
        showError(t('auth.telegram_login_failed'))
      }
      return
    }

    try {
      await $fetch('/auth/telegram', {
        method: 'POST',
        body: { id_token: result.id_token },
      })
      window.location.assign(next)
    } catch (error: unknown) {
      const message = (error as { data?: { statusMessage?: string }; message?: string })
      showError(message?.data?.statusMessage || message?.message || t('auth.telegram_login_failed'))
    }
  })
}
</script>
