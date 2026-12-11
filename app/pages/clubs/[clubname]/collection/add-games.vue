<template>
    <v-main>
        <v-container>
            <v-row>
                <v-col cols="12">
                    <v-breadcrumbs :items="breadcrumbItems">
                        <template v-slot:divider>
                            <v-icon icon="mdi-chevron-right"></v-icon>
                        </template>
                    </v-breadcrumbs>
                </v-col>
                <v-col cols="12" v-if="stepNumber === 1">
                    <pages-add-games-list @input="saveGamesList" />
                </v-col>
                <v-divider />
                <v-col cols="12" v-if="stepNumber === 2">
                    <pages-add-games-add-existing :items="controlDataFound"
                        @send-gameboxes-to-db="addTheseExisting" />
                </v-col>
                <v-divider />

                <v-col cols="12" v-if="loadingProgress.total">
                    <v-img class="animation-pulse" height="400" src="~/assets/images/chill.png" alt="wait" />
                    <p>{{ $t('add_games.magic') }}</p>
                    <v-progress-linear :model-value="loadingProgress.now * 100 / loadingProgress.total" height="25">
                        <strong>{{ Math.ceil(loadingProgress.now * 100 / loadingProgress.total)
                            }}%</strong></v-progress-linear>
                </v-col>
                <v-col cols="12" v-if="stepNumber === 3">
                    <pages-add-games-add-gameboxes :items="controlDataOutOfClub" @get-game-box-data="getGameBoxData"
                        :loading="loaders.gettingData" @search="searchAgainSpecific" />
                </v-col>
                <v-divider />

                <v-col cols="12" v-if="stepNumber === 4">
                    <pages-add-games-data-verify :items="saveData" @send-gameboxes-to-db="sendGameboxesToDb"
                        :loading="loaders.gettingData" />
                </v-col>
                <v-divider />
                <v-col cols="12" v-if="stepNumber === 5">
                    <pages-add-games-ending />
                </v-col>
            </v-row>
        </v-container>

        <v-snackbar v-model="snackbar" multi-line>
            {{ snackbarText }}

            <template v-slot:actions>
                <v-btn color="red" variant="text" @click="snackbar = false">
                    Close
                </v-btn>
            </template>
        </v-snackbar>

        <v-dialog v-model="errorDialog" max-width="600px">
            <v-card>
                <v-card-title>
                    {{ $t('add_games.error_title') }}
                </v-card-title>
                <v-card-subtitle>
                    {{ $t('add_games.error_subtitle') }}
                </v-card-subtitle>
                <v-card-text>
                    <v-textarea readonly :model-value="errorDialogText">
                    </v-textarea>
                </v-card-text>
                <v-card-actions>
                    <v-spacer></v-spacer>
                    <v-btn color="blue-darken-1" variant="text" @click="errorDialog = false">
                        ok
                    </v-btn>
                </v-card-actions>
            </v-card>
        </v-dialog>

    </v-main>
</template>

<script setup lang="ts">
import type { GameBox, GameBoxDataTesera, GameBoxDataBgg, GamedataSource, SearchedGameBox, SyncTeseraBggMap, GameboxAddData } from '#shared/types/frontend';

import { ref, computed } from 'vue';
import type { Ref } from 'vue'

definePageMeta({
    middleware: [
        async function () {
            const { clubPermissions, ensure } = useClubPermissions();
            await ensure();
            if (!clubPermissions.value) {
                return navigateTo('../collection');
            }
        },
    ],
});

const loaders: Ref<Loaders> = ref({
    gettingData: false
});

const { t } = useI18n();

const currentClub: Ref<Club> = useState('club');

const saveData: Ref<GameBox[]> = ref([]);
const snackbar = ref(false);
const snackbarText = ref('wow');

const timeout = (ms: number) => new Promise(res => setTimeout(res, ms));

const stepNumber = ref(1);

const breadcrumbItemsSource = computed(() => [
    {
        title: t('add_games.breadcrumb.list'),
        disabled: true,
    },
    {
        title: t('add_games.breadcrumb.add_found'),
        disabled: true,
    },
    {
        title: t('add_games.breadcrumb.fetch_external'),
        disabled: true,
    },
    {
        title: t('add_games.breadcrumb.add_new'),
        disabled: true,
    },
]);

const breadcrumbItems = computed(() => {
    return breadcrumbItemsSource.value.slice(0, stepNumber.value);
})

// leech aliases from tesera
const getGamesAliasesProgress = ref(0);

const requestInterval = 300;

const controlData: Ref<GameboxAddData[]> = ref([]);

const controlDataFound: ComputedRef<GameboxAddData[]> = computed(() => {
    return controlData.value.filter(item => item.foundGamebox);
});

const controlDataOutOfClub = computed(() => {
    return controlData.value.filter(item => !item.indaclub);
})

function showSnackbar(text: string) {
    snackbarText.value = text;
    snackbar.value = true;

}

async function saveGamesList(value: {
    titles: string[],
    gameboxesFound: GameBox[],
    gameboxesInClub: GameBox[]
}) {
    controlData.value = value.titles.map((title) => {
        return {
            name: title,
            foundGamebox: null,
            indaclub: false,
            gameTeseraVariants: [],
            gameBggVariants: [],
            gameTesera: null,
            gameBgg: null,
        }
    });

    value.gameboxesFound.forEach(gamebox => {
        const controlItem = controlData.value.find(cdata => gamebox.titles?.includes(cdata.name));
        if (controlItem) {
            controlItem.foundGamebox = gamebox;
            if (value.gameboxesInClub.find(item => item.id === gamebox.id)) {
                controlItem.indaclub = true;
            }
        }
    });

    if (!value.gameboxesFound.length) {
        await getGamesBaseInfo();
        showSnackbar(t('add_games.snackbar.not_found'));
        stepNumber.value++;
    } else if (controlData.value.length > value.gameboxesFound.length) {
        showSnackbar(t('add_games.snackbar.partial'));
    } else {
        showSnackbar(t('add_games.snackbar.all_found'));
    }
    stepNumber.value++;
}

async function addTheseExisting(selectedExisting: GameboxAddData[]) {
    selectedExisting.forEach(added => {
        const cdata = controlData.value.find(item => item.name === added.name) as GameboxAddData;
        cdata.indaclub = true;
    })

    if (controlData.value.length > selectedExisting.length) {
        showSnackbar(t('add_games.snackbar.added_selected'));
        await getGamesBaseInfo();
    } else {
        showSnackbar(t('add_games.snackbar.added_to_club'));
    }
    stepNumber.value++;
}

const loadingProgress = ref({
    now: 0,
    total: 0,
});

async function getGamesBaseInfo() {
    const cdataToProgress = controlData.value.filter(item => !item.indaclub);
    loadingProgress.value.now = 0;
    loadingProgress.value.total = cdataToProgress.length;
    loaders.value.gettingData = true;

    cdataToProgress.forEach(async (cdata: GameboxAddData, index: number) => {
        cdata.preciseSearch = cdata.name;
        const resTesera: { items: GameBoxSearchResult[] } = await $fetch('/api/tesera/search', { query: { title: cdata.name } });
        const itemsTesera = resTesera?.items;

        if (Array.isArray(itemsTesera) && itemsTesera.length) {
            cdata.gameTeseraVariants = itemsTesera;
            cdata.gameTesera = itemsTesera[0];

            const searchTitles = [cdata.name];
            const resBgg: { items: GameBoxSearchResult[] } = await $fetch('/api/bgg/search', { query: { titles: searchTitles } });
            const itemsBgg = resBgg?.items;
            if (Array.isArray(itemsBgg) && itemsBgg.length) {
                cdata.gameBggVariants = itemsBgg;
                cdata.gameBgg = itemsBgg[0];
            }
        }

        loadingProgress.value.now++;
        if (loadingProgress.value.now === loadingProgress.value.total) {
            // to force recalc
            controlData.value = [...controlData.value]
            loaders.value.gettingData = false;
            loadingProgress.value.total = 0;
            loadingProgress.value.now = 0;
        }
    });
};

async function searchForeignData(source: GamedataSource, titles: string[]) {
    if (source === 'tesera') {
        const res = await $fetch('/api/tesera/search', { query: { title: titles } });
        return res;
    } else if (source === 'bgg') {
        const res = await $fetch('/api/bgg/search', { query: { titles: titles } });
        return res;
    }
}

async function searchAgainSpecific(cdata: GameboxAddData, source: GamedataSource) {
    if (!cdata?.preciseSearch?.length) {
        return;
    }

    const titles = [cdata.preciseSearch];
    const data = await searchForeignData(source, titles);
    const items = (data as { items: GameBoxSearchResult[] })?.items;
    if (Array.isArray(items)) {
        if (source === 'tesera') {
            cdata.gameTeseraVariants = items;
            if (items.length) {
                cdata.gameTesera = items[0];
            } else {
                cdata.gameTesera = null;
            }
        } else {
            cdata.gameBggVariants = items;
            if (items.length) {
                cdata.gameBgg = items[0];
            } else {
                cdata.gameBgg = null;
            }
        }
    }
}


// leech data from bgg and tesera

async function getGameBoxData(syncData: SyncTeseraBggMap) {
    const cdataToProgress = controlData.value.filter(item => {
        const state = syncData[item.name];
        return !!state && state.selected && (state.gameBgg || state.gameTesera);
    });


    loadingProgress.value.now = 0;
    loadingProgress.value.total = cdataToProgress.length;

    cdataToProgress
        .forEach(async (cdataItem: any, index: number) => {
            const gameInfo = syncData[cdataItem.name];
            if (!gameInfo) {
                return;
            }
            const ret = {
                id: 0,
                title: "",
                titles: [] as string[],
                aliasTesera: undefined,
                idBgg: undefined,
                idTesera: undefined,
                linkBgg: undefined,
                linkTesera: undefined,
                photoUrl: "",
                playersGood: undefined,
                playersMax: undefined,
                playersMin: undefined,
                playtimeAvg: undefined,
                playtimeMax: undefined,
                playtimeMin: undefined,
                ratingBgg: undefined,
                ratingTesera: undefined,
                year: undefined,
            };
            if (gameInfo.gameTesera) {
                const teseraRet: GameBoxDataTesera = await $fetch('/api/tesera/get-gamebox', {
                    query: { alias: gameInfo.gameTesera.alias },
                });
                ret.titles.push(teseraRet.title);
                Object.keys(ret).forEach((key) => {
                    (ret as any)[key] = (ret as any)[key] || (teseraRet as any)[key];
                });
            }
            if (gameInfo.gameBgg) {
                const bggRet: GameBoxDataBgg = await $fetch('/api/bgg/get-gamebox', {
                    query: { id: gameInfo.gameBgg.id },
                });
                if (!bggRet) {
                    setError([gameInfo.gameBgg, bggRet]);
                    return;
                }
                ret.titles.push(bggRet.title as string);
                Object.keys(ret).forEach((key) => {
                    (ret as any)[key] = (ret as any)[key] || (bggRet as any)[key];
                });
            }
            ret.titles.push(cdataItem.name);
            saveData.value.push(ret);
            loadingProgress.value.now++;
            if (loadingProgress.value.now == loadingProgress.value.total) {
                loadingProgress.value.now = 0;
                loadingProgress.value.total = 0;
            }
        });

    stepNumber.value++;
}



// to the database 

async function sendGameboxesToDb(gameboxesData: GameBox[]) {
    if (gameboxesData.length) {
        try {
            const titles = gameboxesData.map(item => item.title);
            const gameboxesFound: GameBox[] = await $fetch('/api/db/check-games-exists', { method: 'POST', body: { titles: titles } });

            const toSend = gameboxesData.filter(item => {
                const found = gameboxesFound.find(gamebox => gamebox.title === item.title);
                return !found;
            });

            const ret: GameBox[] | unknown = await $fetch('/api/db/gamebox-add', {
                method: 'POST',
                body: {
                    club_id: currentClub.value.id,
                    gameboxes: toSend,
                },
            }).catch(error => {
                setError(error);
                return [];
            });

            if (!Array.isArray(ret) || !ret.length) {
                return;
            }

            loaders.value.gettingData = true;
            await $fetch('/api/db/add-games-to-club',
                {
                    method: 'post',
                    query: { clubid: currentClub.value.id },
                    body: { gameBoxIds: ret.map(gameBox => gameBox.id) }
                }).catch(error => setError(error));

            loaders.value.gettingData = false;
            showSnackbar(t('add_games.snackbar.all_added'));
            stepNumber.value = 5;

        } catch (error) {
            setError(error)
        }
    }
}

// stuff helper

function hashedListToSorted(toSort: any, sortSource: string[]) {
    const ret: any[] = [];
    sortSource.forEach(title => {
        if (toSort[title]) {
            ret.push(toSort[title]);
        }
    })
    return ret;
}

// error dialog
const errorDialog = ref(false);
const errorDialogText = ref('');

function setError(error: any) {
    errorDialog.value = true;
    errorDialogText.value = JSON.stringify(error.message || { error });
}

</script>

<style scoped>
@keyframes pulse {
    0% {
        transform: scale(0.98);
        opacity: 0.8;
    }

    50% {
        transform: scale(1);
        opacity: 1;
    }

    100% {
        transform: scale(0.98);
        opacity: 0.8;
    }
}

.animation-pulse {
    animation: pulse 3s infinite ease-in-out;

}
</style>