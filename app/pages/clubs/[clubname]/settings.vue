<template>
  <NuxtPage />
</template>

<script lang="ts" setup>
import type { Club } from '#shared/types/frontend'

definePageMeta({
  middleware: [
    async function () {
      const currentClub: Ref<Club | null> = useState('club');
      const { clubPermissions, ensure } = useClubPermissions();

      await ensure();

      if (!clubPermissions.value && currentClub.value) {
        return navigateTo('/clubs/' + currentClub.value.urlName + '/gatherings');
      }
    },
  ],
});
</script>

<style scoped></style>
