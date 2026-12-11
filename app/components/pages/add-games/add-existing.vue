<template>
    <v-card>
        <v-card-title>
            {{ $t('add_games.existing.title') }}
        </v-card-title>
        <v-card-subtitle>
            {{ $t('add_games.existing.subtitle') }}
        </v-card-subtitle>
        <v-card-text>
            <v-data-table :item-value="item => item.id" select-strategy="all" v-model="selected"
                :headers="headersGameBoxList" :items="gameboxes" show-select>
            </v-data-table>
        </v-card-text>
        <v-card-actions>
            <div>
                <v-btn @click="sendGameboxesToDb">
                    {{ $t('add_games.existing.add_selected') }}
                </v-btn>
            </div>
        </v-card-actions>
    </v-card>
</template>

<script setup lang="ts">
import type { GameBox, GameboxAddData } from '#shared/types/frontend';

interface GameboxWithName extends GameBox {
    name: string;
}

const currentClub: Ref<Club> = useState('club');

const props = defineProps({
    items: {
        type: Array<GameboxAddData>,
        default: [],
    },
});

const emit = defineEmits<{
    (e: 'sendGameboxesToDb', selected: Array<GameboxAddData>): void
}>()

const gameboxes: ComputedRef<GameboxWithName[]> = computed(() => {
    return props.items.map(item => ({ name: item.name, ...item.foundGamebox as GameBox }));
})

const selected: Ref<number[]> = ref(gameboxes.value.map(item => item.id));

async function sendGameboxesToDb() {
    const ret = await $fetch('/api/db/add-games-to-club',
        {
            method: 'post',
            query: { clubid: currentClub.value.id },
            body: { gameBoxIds: selected.value }
        });

    const retValue = props.items.filter(item => {
        return selected.value.find(id => id === item.foundGamebox?.id);
    })
    emit('sendGameboxesToDb', retValue);
}

import columns from './gamebox-columns';

const headersGameBoxList = [{ title: 'name', key: 'name' }, ...columns.map((key: string) => {
    return {
        title: key,
        key: key,
    }
})];
</script>