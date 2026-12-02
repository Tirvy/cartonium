<template>
  <v-menu v-if="show" location="bottom end">
    <template #activator="{ props }">
      <v-card-actions>
        <v-btn icon="mdi-dots-vertical" variant="text" v-bind="props"></v-btn>
      </v-card-actions>
    </template>

    <v-list>
      <template v-if="mode === 'guest'">
        <v-list-item>
          <v-btn @click="emit('join')" :disabled="!canJoin">
            Присоединиться
          </v-btn>
        </v-list-item>
        <v-list-item>
          <v-btn @click="emit('guests')" :disabled="!canAddGuests && !hasMyGuests">
            {{ hasMyGuests ? 'Изменить гостей' : 'Добавить гостей' }}
          </v-btn>
        </v-list-item>
        <v-list-item>
          <v-btn @click="emit('leave')" :disabled="!canLeave">
            Покинуть сбор
          </v-btn>
        </v-list-item>
      </template>

      <template v-if="isOwner">
        <v-divider v-if="mode === 'guest'" class="mt-1 mb-1" />
        <v-list-item>
          <v-btn @click="emit('edit')">
            Редактировать
          </v-btn>
        </v-list-item>
        <v-list-item>
          <v-btn @click="emit('remove')">
            Удалить
          </v-btn>
        </v-list-item>
      </template>
    </v-list>
  </v-menu>
</template>

<script setup lang="ts">
const props = defineProps<{
  show: boolean
  mode: 'guest' | 'owner'
  canJoin?: boolean
  canLeave?: boolean
  canAddGuests?: boolean
  hasMyGuests?: boolean
  isOwner?: boolean
}>()

const emit = defineEmits<{
  (e: 'join'): void
  (e: 'guests'): void
  (e: 'leave'): void
  (e: 'edit'): void
  (e: 'remove'): void
}>()
</script>
