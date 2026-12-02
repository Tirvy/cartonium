<template>
  <NuxtPage />
</template>

<script lang="ts" setup>
definePageMeta({
  name: 'gatherings-root',
  middleware: [
    async function (to) {
      if (to.name !== 'gatherings-root') {
        return;
      }

      const { clubPermissions, ensure } = useClubPermissions();
      await ensure();

      const target = clubPermissions.value ? 'table-admin' : 'table';
      return navigateTo(to.fullPath + '/' + target, { replace: true });
    },
  ],
});
</script>

<style scoped></style>
