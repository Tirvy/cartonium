<template>
    <v-container>
        <template v-if="gathwd">
            <pages-gatherings-table-item view="full" :gathering="gathwd" :loading="loadingId === gathwd.id"
                :gathering-computed-value="gatheringsComputedValues[gathwd.id]!" @show-dialog-guests="showDialogGuests"
                @guest-set="guestSet" @edit="gatheringEdit(gathwd)"
                @remove="gatheringRemove(gathwd)"></pages-gatherings-table-item>
        </template>

        <template v-else>
            <pages-gatherings-table-item-skeleton view="full"></pages-gatherings-table-item-skeleton>
        </template>


        <v-fab location="bottom start" :to="{ name: 'gatherings-table-list' }" app size="large" variant="outlined"
            order="1">
            <v-icon icon="mdi-format-list-checkbox"></v-icon>
            <v-tooltip activator="parent" location="end">{{ $t('gatherings.back_to_list_tooltip') }}</v-tooltip>
        </v-fab>
    </v-container>
</template>

<script setup lang="ts">
const props = defineProps<{
    loadingId: number,
    loadingList: boolean,
    gatheringsWithDates: GatheringsWithDates[],
    gatheringsComputedValues: { [id: string]: GatheringComputedValue }
}>();

const emits = defineEmits(['gatheringEdit', 'gatheringRemove', 'showDialogGuests', 'guestSet']);
const currentClub: Ref<Club> = useState('club');

const route = useRoute();
const { t, locale } = useI18n();
const gatheringId = Number(route.params.id) || 0;

const gathwd = computed<GatheringWithGuests | undefined>(() => {
    const found = props.gatheringsWithDates.find((gathwd: any) => gathwd.gathering?.id === gatheringId);
    if (found && found.type === 'gathering') {
        return found.gathering;
    }
    return undefined;
})

watch(() => props.loadingList, () => {
    if (!props.loadingList) {
        if (!gathwd.value) {
            navigateTo('../table/list', { replace: true });
        }
        if (gathwd.value) {
            setHead();
        }
    }
}, { immediate: true });

function gatheringEdit(gathering: Gathering) {
    emits('gatheringEdit', gathering);
}
function gatheringRemove(gathering: Gathering) {
    emits('gatheringRemove', gathering);
}
function showDialogGuests(gathering: Gathering) {
    emits('showDialogGuests', gathering);
}
function guestSet(gatheringId: number, number: number) {
    emits('guestSet', gatheringId, number);
}


function setHead() {
    if (!gathwd.value) {
        return;
    }
    const gathering = gathwd.value;
    const ogTitle = t('gatherings.og_title', { title: gathering.gamebox?.title || gathering.ownTitle });
    const date = new Date(gathering.startDate).toLocaleString(locale.value);
    const ogDescription = t('gatherings.og_description', { date, club: currentClub.value.title });
    const ogImage = gathering.gamebox?.photoUrl;
    const ogUrl = `${route.fullPath}`;
    // const ogUrl = new URL(route.fullPath, window?.location.origin).href;

    useSeoMeta({
        ogType: 'website',
        ogSiteName: 'Cartonis',
        ogLocale: locale.value,
        description: ogDescription,
        ogTitle: ogTitle,
        ogUrl: ogUrl,
        ogDescription: ogDescription,
        ogImage: ogImage,
    })
}
setHead();


definePageMeta({
    name: 'gatherings-linked-item',
});
</script>