<template>
    <v-card>
        <v-empty-state :title="$t('add_games.ending.title')"
            :text="$t('add_games.ending.text')" />
        <v-card-actions>
            <nuxt-link :to="'../collection'">
                <v-btn>
                    {{ $t('add_games.ending.back') }}
                </v-btn>
            </nuxt-link>
        </v-card-actions>

    </v-card>
</template>

<script setup lang="ts">
</script>