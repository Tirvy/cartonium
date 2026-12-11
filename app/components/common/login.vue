<template>
  <v-form v-model="formIsValid" @submit.prevent="signInWithEmail">
    <div class="text-subtitle-2 mb-2">{{ $t('auth.sign_in_with_email') }}</div>

    <v-text-field
      v-model="email"
      :label="$t('auth.email')"
      :rules="[required]"
      autocomplete="username"
      density="comfortable"
      variant="outlined"
    />

    <v-text-field
      v-model="password"
      :label="$t('auth.password')"
      :rules="[required]"
      :append-inner-icon="showPassword ? 'mdi-eye' : 'mdi-eye-off'"
      :type="showPassword ? 'text' : 'password'"
      autocomplete="current-password"
      density="comfortable"
      variant="outlined"
      @click:append-inner="showPassword = !showPassword"
    />

    <v-btn block color="primary" :loading="loading" type="submit">
      {{ $t('auth.sign_in') }}
    </v-btn>
  </v-form>

  <v-snackbar v-model="snackbar.show" color="error" location="top" timeout="4000">
    {{ snackbar.text }}
  </v-snackbar>
</template>

<script lang="ts" setup>
const emit = defineEmits<{ success: [] }>()

const { t } = useI18n()
const { fetch: refreshSession } = useUserSession()
const { update: updateUserPermissions } = useClubPermissions()

const email = ref('')
const password = ref('')
const showPassword = ref(false)
const loading = ref(false)
const formIsValid = ref<boolean | null>(null)
const snackbar = ref({ show: false, text: '' })

function required(value: string) {
  return Boolean(value) || t('auth.required')
}

async function signInWithEmail() {
  if (!formIsValid.value) {
    formIsValid.value = false
    return
  }

  loading.value = true
  try {
    await $fetch('/api/auth/login', {
      method: 'POST',
      body: {
        email: email.value,
        password: password.value,
      },
    })
    await refreshSession()
    await updateUserPermissions()
    emit('success')
  } catch (error: any) {
    snackbar.value.text =
      error?.data?.statusMessage || error?.message || t('auth.email_login_failed')
    snackbar.value.show = true
  } finally {
    loading.value = false
  }
}
</script>
