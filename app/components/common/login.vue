<template>
  <v-card class="login-card">
    <template v-if="loginWithEmailAvailable">
      <v-card-title>
        login with email
      </v-card-title>
      <v-card-actions>
        <v-form class="w-100" @submit.prevent="signInWithEmail" v-model="loginFormIsValid">
          <v-text-field v-model="loginEmail" :rules="[required]" label="email"
            autocomplete="login email"></v-text-field>
          <v-text-field v-model="loginPassword" :rules="[required]" label="password" autocomplete="current-password"
            :append-inner-icon="show.passwordLogin ? 'mdi-eye' : 'mdi-eye-off'"
            :type="show.passwordLogin ? 'text' : 'password'"
            @click:append-inner="show.passwordLogin = !show.passwordLogin"></v-text-field>
          <v-btn :loading="loaders.loginEmail" type="submit">login</v-btn>
        </v-form>
      </v-card-actions>
    </template>
  </v-card>

  <v-snackbar v-model="snackbar.show">
    {{ snackbar.text }}
  </v-snackbar>
</template>

<script lang="ts" setup>
import type { Loaders } from '#imports';

const loginWithEmailAvailable = true;

const snackbar = ref({
  show: false,
  text: '',
});

const loaders: Ref<Loaders> = ref({
  loginEmail: false,
});

const { user, fetch: refreshSession } = useUserSession();
const { update: updateUserPermissions } = useClubPermissions();

const redirectPath = useCookie<string | null>('redirect-path');
const defaultRedirectPath = useDefaultPage();
watchEffect(() => {
  if (user.value) {
    navigateTo(redirectPath.value || defaultRedirectPath);
  }
});

const loginEmail = ref('');
const loginPassword = ref('');
const show = ref({ passwordLogin: false });
const loginFormIsValid: Ref<null | boolean> = ref(null);

async function signInWithEmail() {
  if (!loginFormIsValid.value) {
    loginFormIsValid.value = false;
    return;
  }

  loaders.value.loginEmail = true;
  try {
    await $fetch('/api/auth/login', {
      method: 'POST',
      body: {
        email: loginEmail.value,
        password: loginPassword.value,
      },
    });
    await refreshSession();
    await updateUserPermissions();
  } catch (error: any) {
    snackbar.value.text = error?.data?.statusMessage || error?.message || 'Login failed';
    snackbar.value.show = true;
  } finally {
    loaders.value.loginEmail = false;
  }
}

function required(v: string) {
  return !!v || 'Field is required';
}
</script>


<style scoped>
.login-card {
  width: 400px;
}
</style>
