<template>
  <v-main><v-container fill-height fluid>
      <v-row class="justify-center align-center">
        <v-col style="max-width: 600px;">
          <v-card>
            <v-card-title class="bg-surface">
              {{ $t('gatherings.gathering_created') }}
            </v-card-title>
            <v-card-text>
              <v-list lines="two">
                <v-list-item>
                  <template v-slot:prepend>
                    <v-avatar>
                      <v-icon color="info">mdi-calendar</v-icon>
                    </v-avatar>
                  </template>
                  <v-list-item-title>
                    {{ $t('gatherings.data_time') }}
                  </v-list-item-title>
                  <v-list-item-subtitle>
                    {{ dateAdapter.format(lastGathering?.startDate, 'fullDateTime') }}
                  </v-list-item-subtitle>
                </v-list-item>

                <v-list-item v-if="lastGatheringName">

                  <template v-slot:prepend>
                    <v-avatar>
                      <v-icon color="info">mdi-gift-open-outline</v-icon>
                    </v-avatar>
                  </template>
                  <v-list-item-title>
                    {{ $t('gatherings.creation_title') }}
                  </v-list-item-title>
                  <v-list-item-subtitle>
                    {{ lastGatheringName }}
                  </v-list-item-subtitle>
                </v-list-item>

                <v-list-item v-if="lastGathering?.guestsMax">

                  <template v-slot:prepend>
                    <v-avatar>
                      <v-icon color="info">mdi-account-group-outline</v-icon>
                    </v-avatar>
                  </template>
                  <v-list-item-title>
                    {{ $t('gatherings.creation_max_people') }}
                  </v-list-item-title>
                  <v-list-item-subtitle>
                    {{ lastGathering.guestsMax }}
                  </v-list-item-subtitle>
                </v-list-item>

                <v-list-item>

                  <template v-slot:prepend>
                    <v-avatar>
                      <v-icon color="info">mdi-cellphone-sound</v-icon>
                    </v-avatar>
                  </template>
                  <v-list-item-title>
                    {{ $t('gatherings.link_to_this') }}
                  </v-list-item-title>
                  <v-list-item-subtitle class="cursor-pointer" @click="copyLink">
                    <div class="text-caption pa-2 bg-grey-lighten-2 d-flex justify-space-between">
                      <div style="max-width: 90%;">
                        {{ generatedLink }}
                      </div>
                      <div>
                        <v-icon>mdi-content-copy</v-icon>
                      </div>
                    </div>
                  </v-list-item-subtitle>
                </v-list-item>

                <v-list-item v-if="lastGathering?.commentOwner">

                  <template v-slot:prepend>
                    <v-avatar>
                      <v-icon color="info">mdi-note</v-icon>
                    </v-avatar>
                  </template>
                  <v-list-item-title>
                    {{ $t('gatherings.comment') }}
                  </v-list-item-title>
                  <v-list-item-subtitle>
                    {{ lastGathering.commentOwner }}
                  </v-list-item-subtitle>
                </v-list-item>
              </v-list>
            </v-card-text>
            <v-card-text v-if="currentClub.reservationLinks.length || currentClub.reservationPhones.length">
              <v-list>
                <v-list-item>
                  <v-list-item-title>
                    {{ $t('gatherings.reservation_title') }}
                  </v-list-item-title>
                </v-list-item>

                <template v-if="currentClub.reservationLinks.length">
                  <v-list-item>
                    <v-list-item-subtitle>
                      {{ currentClub.reservationLinks.length > 1 ? $t('gatherings.by_links') : $t('gatherings.by_link') }}
                    </v-list-item-subtitle>
                    <nuxt-link v-for="item in currentClub.reservationLinks" :to="item">{{ item }}</nuxt-link>
                  </v-list-item>
                </template>

                <template v-if="currentClub.reservationPhones.length">
                  <v-list-item>
                    <v-list-item-subtitle>
                      {{ currentClub.reservationPhones.length > 1 ? $t('gatherings.by_phones') : $t('gatherings.by_phone') }}
                    </v-list-item-subtitle>
                    <nuxt-link v-for="item in currentClub.reservationPhones" :to="`tel:${item}`">+{{ item }}</nuxt-link>
                  </v-list-item>
                </template>
                <v-list-item>
                  <p>
                    {{ $t('gatherings.reservation_info_hint') }}
                  </p>
                </v-list-item>
              </v-list>

              <template></template>
            </v-card-text>
          </v-card>
        </v-col>
      </v-row>
      <v-row class="justify-center align-center">
        <v-col class="d-flex justify-center">
          <v-btn @click="navigateTo('./table')">
            {{ $t('gatherings.back_to_list') }}
          </v-btn>
        </v-col>
      </v-row>
    </v-container>

    <v-snackbar v-model="snackbar" timeout="3000">
      {{ $t('link_copied') }}
    </v-snackbar>
  </v-main>

</template>

<script lang="ts" setup>
const currentClub = useState<Club>('club');
const router = useRouter();

import { translate } from 'googleapis/build/src/apis/translate';
import { useDate } from 'vuetify';
const dateAdapter = useDate()

const lastGathering = useState<Gathering | undefined>('lastGathering');
const lastGatheringName = useState<string>('lastGatheringName');

definePageMeta({
  middleware: [
    () => {
      const lastGathering = useState<Gathering | undefined>('lastGathering');
      if (!lastGathering.value?.id) {
        return navigateTo({ name: 'gatherings-table-list' });
      }
    }
  ]
})

onBeforeUnmount(() => {
  lastGathering.value = undefined;
  lastGatheringName.value = '';
})

const snackbar = ref(false);
const generatedLink = computed(() => {
  const linkedItemRoute = router.getRoutes().find(item => item.name === 'gatherings-linked-item');
  const linkedRoute = router.resolve({ ...linkedItemRoute, params: { id: lastGathering.value?.id } });
  const absoluteURL = new URL(linkedRoute.href, window.location.origin).href;
  return absoluteURL;
});
function copyLink() {
  navigator.clipboard.writeText(generatedLink.value);
  snackbar.value = true;
}
</script>

<style scoped></style>