<template>
    <v-card>
        <v-card-title>
            {{ $t('add_games.missing.title') }}
        </v-card-title>
        <v-card-subtitle>
            {{ $t('add_games.missing.subtitle') }}
        </v-card-subtitle>
        <v-card-text>
            <v-btn-toggle v-if="false" v-model="tableSourceChosen" variant="outlined" color="primary" shaped mandatory>
                <v-btn v-for="dataSource in dataSources" :value="dataSource">
                    {{ dataSource.title }}: {{ gamesListFormattedFilteredHashed[dataSource.alias].length }}
                </v-btn>
            </v-btn-toggle>
            <v-table>
                <thead>
                    <tr>
                        <td rowspan="2">

                        </td>
                        <td rowspan="2" class="name-column">
                            {{ $t('add_games.missing.entered_name') }}
                        </td>
                        <td colspan="2">
                            {{ $t('add_games.missing.not_in_db') }}
                        </td>
                    </tr>
                    <tr>
                        <td>
                            {{ $t('add_games.missing.from_tesera') }}
                        </td>
                        <td>
                            {{ $t('add_games.missing.from_bgg') }}
                        </td>
                    </tr>
                </thead>
                <tbody>
                    <tr v-for="gameInfo in props.items" :key="gameInfo.name">
                        <td class="checkbox-cell">
                            <v-checkbox v-model="stateFor(gameInfo.name).selected"></v-checkbox>
                        </td>
                        <td class="name-column">
                            <div style="max-width: 250px">
                                <v-textarea v-model="gameInfo.preciseSearch" :label="gameInfo.name"></v-textarea>
                            </div>
                            <div>
                                {{ $t('add_games.missing.reload') }}
                                <v-icon color="info" size="small" icon="mdi-information" end />
                                <v-tooltip activator="parent" location="bottom">
                                    {{ $t('add_games.missing.reload_hint') }}
                                </v-tooltip>
                            </div>
                            <div>
                                <v-btn @click="emit('search', gameInfo, 'tesera')"> {{ $t('add_games.missing.search_tesera') }}</v-btn>
                                <v-btn @click="emit('search', gameInfo, 'bgg')"> {{ $t('add_games.missing.search_bgg') }}</v-btn>
                            </div>
                        </td>
                        <td class="cell-game-thing">
                            <pages-add-games-table-item :items="gameInfo.gameTeseraVariants" :source="'tesera'"
                                v-model="stateFor(gameInfo.name).gameTesera" :loading="props.loading">
                            </pages-add-games-table-item>
                        </td>
                        <td class="cell-game-thing">
                            <pages-add-games-table-item :items="gameInfo.gameBggVariants" :source="'bgg'"
                                v-model="stateFor(gameInfo.name).gameBgg" :loading="props.loading">
                            </pages-add-games-table-item>
                        </td>
                    </tr>
                </tbody>
            </v-table>
        </v-card-text>

        <v-card-actions>
            <div>
                <v-btn @click="getGameBoxData">
                    {{ $t('add_games.missing.get_external') }}
                </v-btn>
            </div>
        </v-card-actions>

    </v-card>
</template>

<script setup lang="ts">
import type { GameboxAddData, SyncTeseraBggMap } from "#shared/types/frontend";

const props = defineProps({
    items: {
        type: Array<GameboxAddData>,
        default: [],
    },
    loading: {
        type: Boolean,
        default: false,
    },
});

const localData: Ref<SyncTeseraBggMap> = ref(calcSelectedValue(props.items));

function calcSelectedValue(list: GameboxAddData[]) {
    return list.reduce((total, item) => {
        return {
            ...total,
            [item.name]: {
                selected: true,
                gameTesera: item.gameTesera,
                gameBgg: item.gameBgg,
            }
        }
    }, {})
}

watch((() => props.items),
    (value: GameboxAddData[]) => {
        localData.value = calcSelectedValue(value);
    },
    { immediate: true }
);

const emit = defineEmits<{
    (e: 'getGameBoxData', selected: SyncTeseraBggMap): void
    (e: 'search', gameInfo: GameboxAddData, source: GamedataSource): void
}>()

function getGameBoxData() {
    emit('getGameBoxData', localData.value)
}



// table data
const { t } = useI18n();
const dataSources = computed(() => [
    {
        title: t('add_games.sources.all'),
        alias: 'all',
    },
    {
        title: t('add_games.sources.ok'),
        alias: 'ok',
    },
    {
        title: t('add_games.sources.errors'),
        alias: 'error',
    }
]);
const tableSourceChosen = ref({ title: t('add_games.sources.all'), alias: 'all' });

const gamesListFormattedFilteredHashed: any = computed(() => {
    return {
        all: props.items,
        ok: props.items.filter((item: any) => item.alias),
        error: props.items.filter((item: any) => item.error),
    }
})

const gamesListFormattedFiltered = computed(() => {
    return gamesListFormattedFilteredHashed.value[tableSourceChosen.value?.alias || 'all'] ?? [];
})

function stateFor(name: string) {
    localData.value[name] ||= {
        selected: false,
        gameTesera: null,
        gameBgg: null,
    };
    return localData.value[name]!;
}
</script>

<style scoped>
.checkbox-cell {
    width: 30px;
}

.cell-game-thing {
    vertical-align: top;
    padding: 5px 0;
    width: 350px;
}

.name-column {
    word-wrap: break-word;
    max-width: 150px;
    width: 150px;
}
</style>