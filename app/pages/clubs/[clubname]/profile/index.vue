<template>
  <v-main>
    <v-container class="h-100">
      <template v-if="user">
        <v-row>
          <v-col>
            <v-btn to="./profile/schedules/list" variant="plain" :append-icon="'mdi-arrow-right-thin'">
              {{ $t('profile.free_time_schedule') }}</v-btn>
          </v-col>
        </v-row>
        <v-row>
          <v-col>
            <v-switch v-model="isDarkTheme" :label="$t('profile.dark_theme')"></v-switch>
          </v-col>
        </v-row>
        <v-row>
          <v-col>
            <v-btn @click="logout">
              Logout
            </v-btn>
          </v-col>
        </v-row>
      </template>

      <template v-else-if="!user">
        <v-row>
          <v-col class="d-flex justify-center">
            <v-card-title>
              {{ $t('profile.admin_login') }}
            </v-card-title>
          </v-col>
        </v-row>
        <v-row>
          <v-col class="d-flex justify-center">
            <common-login></common-login>
          </v-col>
        </v-row>
      </template>
    </v-container>
  </v-main>
</template>

<script setup lang="ts">
const { user, clear } = useUserSession()
const { update: updateUserPermissions } = useClubPermissions();

const logout = async () => {
  await clear();
  await updateUserPermissions();
}

const { isDark, setDark } = useThemePreference()

const isDarkTheme = computed({
  get() {
    return isDark.value
  },
  set(value: boolean) {
    setDark(value)
  }
})
</script>