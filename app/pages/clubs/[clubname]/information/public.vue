<template>
    <v-main>
        <v-container>
            <v-card>
                <v-card-text v-html="infoData"></v-card-text>
            </v-card>
        </v-container>
    </v-main>

    <fast-action v-if="clubPermissions">
        <v-btn icon="mdi-pencil-outline" size="large" elevation="8" :to="editPath" />
    </fast-action>
</template>

<script setup lang="ts">
import type { Club, ClubInfo } from '#shared/types/frontend'
const route = useRoute();
const clubName = route.params.clubname;
const editPath = `/clubs/${clubName}/information/edit`;

const infoData = ref('');
const currentClub: Ref<Club> = useState('club');
const { clubPermissions } = useClubPermissions();

async function getInfo() {
    try {
        const data = await $fetch<ClubInfo>('/api/db/club-info', {
            query: {
                clubid: currentClub.value.id
            }
        });
        infoData.value = data.textHtml;
    } catch {
        infoData.value = '';
    }
}
await getInfo();
</script>