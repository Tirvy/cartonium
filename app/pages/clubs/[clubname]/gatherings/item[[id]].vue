<template>
    <v-main>
        <v-container class="d-flex justify-center">
            <v-skeleton-loader type="text,list-item,list-item, text, paragraph, actions" width="400px" max-width="100vw"
                height="400px" :loading="findGatheringStatus === 'pending' || loaders.initial">
                <v-card flat width="400px" max-width="100vw">
                    <v-form @submit.prevent="saveGathering" v-model="formIsValid">
                        <v-row>
                            <v-col>
                                <v-date-input :label="$t('gathering.date')" prepend-icon="" prepend-inner-icon="$calendar"
                                    v-model="startDate" :allowed-dates="dateIsTodayOnward" hide-actions></v-date-input>
                            </v-col>
                            <v-col>
                                <v-text-field v-maska:[timeMaskOptions] placeholder="12:30" :label="$t('gathering.time')"
                                    v-model="startTime" :rules="[ruleIsTime]"></v-text-field>
                            </v-col>
                        </v-row>
                        <v-row v-if="ownGatheringNameAvailable">
                            <v-col cols="12">
                                <v-btn-toggle v-model="gameboxSource" variant="outlined" mandatory divided rounded
                                    class="w-100">
                                    <v-btn value="club" class="flex-grow-1">
                                        {{ $t('gathering.club_game') }}
                                    </v-btn>

                                    <v-btn value="own" class="flex-grow-1">
                                        {{ $t('gathering.own_game') }}
                                    </v-btn>
                                </v-btn-toggle>
                            </v-col>
                            <v-col cols="12" v-show="gameboxSource === 'club'">
                                <v-autocomplete v-model="gameboxForGathering" :items="gameboxesSearchList || []"
                                    color="blue-grey-lighten-2" item-title="title" item-value="id" :label="$t('gathering.choose_game')"
                                    :eager="true" @update:model-value="updatePeopleCount">
                                    <template v-slot:chip="{ props, item }">
                                        <v-chip v-bind="props" :prepend-avatar="item.raw.photoUrl"
                                            :text="item.raw.title"></v-chip>
                                    </template>

                                    <template v-slot:item="{ props, item }">
                                        <v-list-item v-bind="props" :prepend-avatar="item.raw.photoUrl"
                                            :subtitle="item.raw.year" :title="item.raw.title"></v-list-item>
                                    </template>
                                </v-autocomplete>
                            </v-col>
                            <v-col cols="12" v-show="gameboxSource === 'own'">
                                <p>
                                    {{ $t('gathering.own_game_hint') }}
                                </p>
                                <v-text-field :label="$t('gathering.name')" v-model="ownGatheringName"></v-text-field>
                            </v-col>
                        </v-row>
                        <v-row>
                            <v-col>
                                <v-text-field :label="$t('gathering.max_people')" v-model="guestsMax" :rules="[ruleIsNumber]"
                                    @input="isGuestsMaxDirty = true"></v-text-field>
                            </v-col>
                        </v-row>
                        <v-row>
                            <v-col>
                                <v-textarea :label="$t('gathering.comment_public')" v-model="commentOwner"
                                    :disabled="!publicGathering"></v-textarea>
                            </v-col>
                        </v-row>

                        <template v-if="clubPermissions">
                            <v-row>
                                <v-divider />
                            </v-row>
                            <v-row>
                                <v-card-title>
                                    {{ $t('gathering.admin_section') }}
                                </v-card-title>
                            </v-row>
                            <v-row>
                                <v-col>
                                    <v-autocomplete :label="$t('gathering.table')" v-model="table" :items="tables || []" item-value="id">
                                        <template v-slot:item="{ props, item }">
                                            <v-list-item v-bind="props" :subtitle="item.raw.description"
                                                :title="item.raw.title"></v-list-item>
                                        </template>
                                    </v-autocomplete>
                                </v-col>
                            </v-row>
                            <v-row>
                                <v-col>
                                    <v-textarea :label="$t('gathering.admin_comment')" v-model="commentClub"></v-textarea>
                                </v-col>
                            </v-row>
                        </template>
                        <v-row>
                            <v-col class="d-flex justify-end">
                                <v-btn type="submit" :loading="loaders.save">{{ $t('common.save') }}</v-btn>
                            </v-col>
                        </v-row>

                    </v-form>
                </v-card>
            </v-skeleton-loader>
        </v-container>
    </v-main>
</template>

<script setup lang="ts">
const { clubPermissions } = useClubPermissions();
const { t } = useI18n();
const currentClub: Ref<Club> = useState('club');
const reservingAvailable = currentClub.value.guestCanReserve;
const ownGatheringNameAvailable = currentClub.value.guestCanGatherOwn;

const loaders: Ref<Loaders> = ref({
    save: false,
    initial: true,
});

// ---- default form values
import { DateIOFormats } from "@date-io/core/IUtils";
import { useDate } from 'vuetify';
const dateAdapter = useDate();
const startDate: Ref<DateIOFormats> = ref(dateAdapter.date() as DateIOFormats);
const date = dateAdapter.date();
const startTime = ref('')
const guestsMax = ref('4');
const commentOwner = ref('');
const commentClub = ref('');
const gatheringId = ref(0);
const gameboxForGathering = ref<number | undefined>(undefined);
const table = ref<number | null>(null);
const hostGuestsNumber = ref("0");
const publicGathering = ref(true);
const isClubGamebox = ref(true);
const ownGatheringName = ref('');
const isGuestsMaxDirty = ref(false);

// ---- form setup
const timeMaskOptions = { mask: '#0:##', tokens: { 0: { pattern: /[0-9]/, optional: true }, } };
function allowedDates(val: Date) {
    return val > new Date();
};
const { data: gameboxesSearchList, refresh: getClubGameboxes, status: getClubGameboxesStatus } = await useLazyFetch<GameBox[]>(
    '/api/db/club-collection',
    {
        query: {
            clubid: currentClub.value.id,
            // limit: 14,
            // search,
        },
        deep: false
    },
);
const { data: tables, execute: getClubTables, status: getClubTablesStatus } = await useLazyFetch<Table[]>(
    '/api/db/club-tables',
    {
        query: {
            clubid: currentClub.value.id,
        },
        deep: false,
        immediate: false
    }
);
if (clubPermissions.value) {
    getClubTables();
}

const today = new Date();
const yesterday = new Date();
yesterday.setDate(today.getDate() - 1);
function dateIsTodayOnward(date: unknown) {
    return date as Date > yesterday;
}
function ruleLessThanTotal(val: string) {
    if ((+val + 1) > +guestsMax.value) {
        return t('gathering.err_max_guests')
    }
    return true;
}

const gameboxSource = ref('club');

function updatePeopleCount(val: number | undefined) {
    if (!val) return;
    const foundGamebox = gameboxesSearchList.value?.find(box => box.id === val);
    if (!isGuestsMaxDirty.value && foundGamebox) {
        guestsMax.value = (foundGamebox.playersMax || '4')?.toString();
    }
}

/* in case it needs optimization
//
const updateGameboxSearch = useDebounce((search: string) => {
    if (search?.length > 2) {
        getClubGameboxes(search);
    }
}, 500);
//
*/



// ---- Checking if we should load previously saved gathering
// ---- getting this previously saved gathering
// ---- navigating to 404 if gathering not found
const route = useRoute();
const findingId = Number(route.params.id) || 0;
const { data: foundGathering, execute: findGathering, status: findGatheringStatus } = await useLazyFetch<Gathering>(
    '/api/db/gathering-find',
    {
        query: {
            clubid: currentClub.value.id,
            gatheringid: findingId,
        },
        deep: false,
        immediate: false,
    }
);
onMounted(async () => {
    if (findingId > 0) {
        await findGathering();
        if (!foundGathering.value) {
            navigateTo('./not-found');
        } else {
            startDate.value = dateAdapter.date(foundGathering.value.startDate) as DateIOFormats;
            // TODO: time is hardcoded to 24-hour; make it locale-aware.
            startTime.value = dateAdapter.format(startDate.value, 'fullTime24h');
            guestsMax.value = foundGathering.value.guestsMax + '';
            commentOwner.value = foundGathering.value.commentOwner;
            commentClub.value = foundGathering.value.commentClub;
            gatheringId.value = foundGathering.value.id;
            gameboxForGathering.value = foundGathering.value.gameboxId;
        }
    }
    loaders.value.initial = false;
});
// end ---- Checking if we should load previously saved gathering


// ---- gamebox selector




// ---- action on save (so helpful comment)
const formIsValid: Ref<boolean | null> = ref(null);
async function saveGathering() {
    if (!formIsValid.value) {
        formIsValid.value = false;
        return;
    }

    let dateToSend = dateAdapter.date(startDate.value);
    const [hours = '0', minutes = '0'] = startTime.value.split(':');
    dateToSend = dateAdapter.setHours(dateToSend, +hours);
    dateToSend = dateAdapter.setMinutes(dateToSend, +minutes);

    loaders.value.save = true;
    const data: any = await $fetch('/api/db/gathering', {
        method: 'post',
        body: {
            club_id: currentClub.value.id,
            id: gatheringId.value || undefined, // only used if admin/owner edits
            start_date: dateToSend,
            gamebox_id: gameboxForGathering.value,
            comment_owner: commentOwner.value,
            guests_max: +(guestsMax.value.trim()) || 0,
            table_id: table.value,
            comment_club: commentClub.value,
            own_name: gameboxSource.value === 'club' ? undefined : ownGatheringName.value,

            with_host: +(hostGuestsNumber.value.trim()) || 0,
        }
    })
    const lastGathering = useState('lastGathering');
    lastGathering.value = data;

    const lastGatheringName = useState('lastGatheringName');
    lastGatheringName.value = gameboxSource.value === 'club'
        ? gameboxesSearchList.value?.find(item => item.id === gameboxForGathering.value)?.title
        : ownGatheringName.value;
    navigateTo('./gathering-accepted');
    loaders.value.save = false;
}


definePageMeta({
    name: 'gathering-edit',
});
</script>