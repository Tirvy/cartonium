<template>
  <v-main>
    <v-container>
      <v-card>
        <v-card-title>
          <v-text-field v-model="schedule.title"></v-text-field>
          <v-btn @click="saveSchedule" :loading="loaders.save">Сохранить</v-btn>
        </v-card-title>
        <v-card-actions>
        </v-card-actions>
        <v-card-actions v-if="currentSegmentsSource">
          <PagesScheduleBoard :segments="currentSegmentsSource.segments" :start-date="startDate"
            @change="changeSchedule">
          </PagesScheduleBoard>
        </v-card-actions>
      </v-card>
    </v-container>
  </v-main>

  <v-snackbar v-model="snackbar.show">
    {{ snackbar.text }}
  </v-snackbar>
</template>

<script setup lang="ts">
const route = useRoute();
const dayjs = useDayjs();
const initialScheduleName = 'Расписание от ' + dayjs(new Date()).format('DD.MM');
const startDate = dayjs(new Date()).weekday(0);
const loaders = ref({
  save: false,
  fetching: false,
});

const snackbar = ref({
  show: false,
  text: 'Сохранение успешно'
})

const schedule = ref<Schedule>({
  title: initialScheduleName,
  id: 0,
  visibility: 'hidden',
  history: [],
});

const currentSegmentsSource = computed<ScheduleHistoryItem>(() => {
  const latest = schedule.value.history[0];
  if (latest) {
    return latest;
  }
  return {
    created: new Date(),
    segmentSize: 30,
    segments: [],
    id: 0,
  };
})

async function saveSchedule() {
  loaders.value.save = true;
  try {
    const savedId = await $fetch<number>('/api/db/schedule', {
      method: 'post',
      body: {
        id: schedule.value.id || undefined,
        title: schedule.value.title,
        segments: currentSegmentsSource.value.segments,
        segmentSize: currentSegmentsSource.value.segmentSize,
        startDate: startDate.toISOString(),
      },
    });
    schedule.value.id = savedId;
    snackbar.value.text = 'Сохранение успешно';
    snackbar.value.show = true;
  } catch (error) {
    snackbar.value.text = 'Не удалось сохранить расписание';
    snackbar.value.show = true;
    console.error(error);
  } finally {
    loaders.value.save = false;
  }
}

const scheduleSegmentsEditing = ref<boolean[]>([]);
const changeSchedule = (value: boolean[]) => {
  scheduleSegmentsEditing.value = value;
}

const queryScheduleId = Number(route.params.id) || 0;
if (queryScheduleId) {
  const { data: foundSchedule, execute: getSchedule, status: getScheduleStatus } = await useLazyFetch<Schedule>(
    '/api/db/schedule-find',
    {
      query: {
        scheduleId: queryScheduleId,
      },
      deep: false,
      immediate: false,
    }
  );
  await getSchedule();

  if (!foundSchedule.value) {
    // todo: нормальный всплывашек об ошибке
    navigateTo('./not-found');
  } else {
    schedule.value = foundSchedule.value;
  }
}

definePageMeta({
  name: 'schedules-item',
});
</script>
