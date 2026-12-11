<template>
    <v-main>
        <v-container>
            <v-form class="d-flex flex-row">
                <v-row class="justify-space-between">
                    <v-col cols="4">
                        <v-date-input prepend-icon="" prepend-inner-icon="$calendar" v-model="dateFrom"
                            @update:model-value="updateFilters" :loading="loaders.dateRange"></v-date-input>
                    </v-col>
                    <v-spacer />
                    <v-col>
                        <NuxtLink to="./table">
                            {{ $t('gatherings.to_guest_view') }}
                        </NuxtLink>
                    </v-col>
                </v-row>
            </v-form>
            <v-table v-if="gatheringsWithDates.length">
                <thead>
                    <tr>
                        <th>

                        </th>
                        <th class="text-left">
                            {{ $t('gatherings.visitor_comment') }}
                        </th>
                        <th class="text-left">
                            {{ $t('gatherings.table') }}
                        </th>
                        <th class="text-left">
                            {{ $t('gatherings.admin_comment') }}
                        </th>
                        <th></th>
                    </tr>
                </thead>
                <tbody>
                    <tr v-for="gathwd in gatheringsWithDates" :key="gathwd.date">
                        <template v-if="gathwd.type === 'date'">
                            <td colspan="7">
                                {{ gathwd.date }}
                            </td>
                        </template>

                        <template v-else-if="gathwd.gathering">
                            <td>
                                [{{ gathwd.date }}]
                                {{ gathwd.gathering.gamebox ? gathwd.gathering.gamebox.title : gathwd.gathering.ownTitle
                                }}
                                ({{ gathwd.gathering.slotsFilled }}/{{ gathwd.gathering.guestsMax }})
                                <p v-for="guest in gathwd.gathering.guests" :key="guest.imageUrl">
                                    {{ guest.title }}
                                    <span v-if="guest.totalGuests > 1">+ {{ guest.totalGuests - 1 }}</span>
                                </p>
                            </td>
                            <td>{{ gathwd.gathering.commentOwner }}</td>
                            <td>{{ getTable(gathwd.gathering.tableId)?.title }}</td>
                            <td>{{ gathwd.gathering.commentClub }}</td>
                            <td>
                                <v-btn icon="mdi-pencil" @click="editGathering(gathwd.gathering)"
                                    variant="plain"></v-btn>
                            </td>
                        </template>
                    </tr>
                </tbody>
            </v-table>
            <v-empty-state v-else
                :text="$t('gatherings.empty_dates_text')"
                :title="$t('gatherings.empty_dates_title')" />
        </v-container>
    </v-main>

    <v-fab location="bottom end" icon="mdi-plus" to="./item" app size="large" variant="outlined" order="1">
    </v-fab>
</template>

<script setup lang="ts">
import type { GatheringWithGuests, GatheringsWithDates } from '#shared/types/frontend'
import { DateIOFormats } from "@date-io/core/IUtils";
import { useDate } from 'vuetify';
const dateAdapter = useDate()
const gatherings: Ref<GatheringWithGuests[]> = ref([]);
const currentClub: Ref<Club> = useState('club');

const loaders: Ref<Loaders> = ref({
    dateRange: false
});

definePageMeta({
    name: 'gatherings-table-admin',
    middleware: [
        async function (to, from) {
            const { clubPermissions } = useClubPermissions();
            if (!clubPermissions.value) {
                return navigateTo(to.path + '/table', { replace: true });
            }
        }
    ],
});

const { data: tables } = await useFetch<Table[]>('/api/db/club-tables', {
    query: {
        clubid: currentClub.value.id,
    }
});

const dateFrom = ref(dateAdapter.startOfDay(dateAdapter.date()) as DateIOFormats);
const lastDateFrom = ref(dateAdapter.startOfDay(dateAdapter.date()) as DateIOFormats);

async function updateFilters() {
    loaders.value.dateRange = true;
    const data = await $fetch<GatheringWithGuests[]>('/api/db/gatherings', {
        query: {
            clubid: currentClub.value.id,
            ['date-from']: dateAdapter.toISO(dateFrom.value)
        }
    });
    lastDateFrom.value = dateAdapter.date(dateFrom.value) as DateIOFormats;
    if (Array.isArray(data)) {
        gatherings.value = data;
    }
    loaders.value.dateRange = false;
}
updateFilters();

interface gatheringsHash {
    [key: string]: GatheringWithGuests[]
}
const gatheringsHashedByDate = computed<gatheringsHash>(() => {
    if (gatherings.value.length > 0) {
        const hashedByDate: gatheringsHash = {};
        gatherings.value.forEach(gathering => {
            const key = dateAdapter.toISO(dateAdapter.startOfDay(dateAdapter.date(gathering.startDate)));
            if (!hashedByDate[key]) {
                hashedByDate[key] = [];
            }
            hashedByDate[key].push(gathering);
        })
        return hashedByDate
    }
    return {};
})
const gatheringsWithDates = computed<GatheringsWithDates[]>(() => {
    const keys = Object.keys(gatheringsHashedByDate.value);
    const ret: GatheringsWithDates[] = [];
    keys.forEach(key => {
        ret.push({
            type: 'date',
            date: dateAdapter.format(dateAdapter.date(key), 'normalDateWithWeekday'),
            dateObj: new Date(key),
            gathering: undefined,
        });

        (gatheringsHashedByDate.value[key] || []).forEach(gathering => {
            ret.push({
                type: 'gathering',
                // TODO: time is hardcoded to 24-hour; make it locale-aware.
                date: dateAdapter.format(dateAdapter.date(gathering.startDate), 'fullTime'),
                dateObj: new Date(key),
                gathering: gathering
            });
        })
    })
    return ret;
});

function getTable(tableId: number | null) {
    return tables.value?.find(item => item.id === tableId);
}

function editGathering(gathering: Gathering) {
    navigateTo('./item' + gathering.id);
}
</script>
