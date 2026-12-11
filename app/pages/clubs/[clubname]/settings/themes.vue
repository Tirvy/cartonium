<template>
  <v-main>
    <v-container>
      <v-card>
        <v-card-title>
          {{ $t('themes.title') }}
        </v-card-title>
        <v-card-text>
          {{ $t('themes.intro') }}
          {{ $t('themes.step1') }}
          {{ $t('themes.step2') }}
          {{ $t('themes.step3') }}
          {{ $t('themes.step4') }}
          {{ $t('themes.step5') }}
        </v-card-text>
        <v-card-text>
          <v-row>
            <v-col>
              <v-btn-toggle v-model="chosenTheme" mandatory>
                <v-btn value="light">
                  light
                </v-btn>

                <v-btn value="dark">
                  dark
                </v-btn>
              </v-btn-toggle>
            </v-col>
            <v-col>
              <v-btn @click="useThisTheme">{{ $t('themes.test') }}</v-btn>
            </v-col>
          </v-row>
          <v-row>
            <v-col>
              <v-list lines="one" :items="colorTypes" :selectable="true" v-model:selected="selectedColorTypeComputed"
                :mandatory="true" :return-object="true">

                <v-list-item v-for="colorType in colorTypes" :value="colorType.value" :key="colorType.value"
                  :title="colorType.title" :subtitle="colorType.subtitle">
                  <template v-slot:prepend>
                    <div class="color-example" :style="`background-color: ${colorValues[colorType.value]}`"></div>
                  </template>
                </v-list-item>

              </v-list>
            </v-col>
            <v-col>
              <v-color-picker v-model="currentColor" />
            </v-col>
            <v-col>
              <v-container>
                <v-row>
                  <v-col>
                    <v-card>
                      <v-card-title>
                        {{ $t('themes.preview_title') }}
                      </v-card-title>
                      <v-card-text>
                        {{ $t('themes.preview_content') }}
                        <v-list>
                          <v-list-subheader>
                            {{ $t('themes.preview_list') }}
                          </v-list-subheader>
                          <v-list-item>
                            <v-list-item-title>
                              {{ $t('themes.preview_item') }}
                            </v-list-item-title>
                            <v-list-item-subtitle>
                              {{ $t('themes.preview_item_desc') }}
                            </v-list-item-subtitle>
                          </v-list-item>
                          <v-list-item>
                            <v-list-item-title>
                              {{ $t('themes.preview_item2') }}
                            </v-list-item-title>
                            <v-list-item-subtitle>
                              {{ $t('themes.preview_item2_desc') }}
                            </v-list-item-subtitle>
                          </v-list-item>
                        </v-list>
                      </v-card-text>
                      <v-card-text>
                        <v-combobox multiple chips closable-chips label="Combobox"
                          :items="['California', 'Colorado', 'Florida', 'Georgia', 'Texas', 'Wyoming']" :error="true"
                          :error-messages="[$t('themes.preview_error'), 'another one']">
                        </v-combobox>
                      </v-card-text>
                      <v-card-text>
                        <v-switch label="Switch"></v-switch>
                      </v-card-text>
                      <v-divider />
                      <v-card-actions>
                        <v-btn>{{ $t('common.yes') }}</v-btn>
                        <v-btn variant="tonal">{{ $t('common.no') }}</v-btn>
                        <v-btn variant="outlined">{{ $t('themes.preview_maybe') }}</v-btn>
                        <v-btn variant="text" icon="mdi-folder"></v-btn>
                      </v-card-actions>
                    </v-card>
                  </v-col>
                </v-row>
              </v-container>
            </v-col>
          </v-row>
        </v-card-text>
        <v-card-actions>
          <v-btn>
            {{ $t('common.save') }}
          </v-btn>
          <v-btn>
            {{ $t('themes.reset') }}
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-container>
  </v-main>
</template>

<script lang="ts" setup>
import { useTheme } from 'vuetify';

interface themeColor {
  value: string;
  title: string;
  subtitle: string;
}

const { t } = useI18n();
const colorTypes = computed<themeColor[]>(() => [
  {
    value: 'primary',
    title: t('themes.color_primary'),
    subtitle: t('themes.color_primary_desc')
  },
  {
    value: 'secondary',
    title: t('themes.color_secondary'),
    subtitle: t('themes.color_secondary_desc')
  },
  {
    value: 'accent',
    title: t('themes.color_accent'),
    subtitle: t('themes.color_accent_desc')
  },
  {
    value: 'error',
    title: t('themes.color_error'),
    subtitle: t('themes.color_error_desc')
  },
  {
    value: 'warning',
    title: t('themes.color_warning'),
    subtitle: t('themes.color_warning_desc')
  },
  {
    value: 'info',
    title: t('themes.color_info'),
    subtitle: t('themes.color_info_desc')
  },
  {
    value: 'success',
    title: t('themes.color_success'),
    subtitle: t('themes.color_success_desc')
  },
  {
    value: 'background',
    title: t('themes.color_background'),
    subtitle: t('themes.color_background_desc')
  },
  {
    value: 'surface',
    title: t('themes.color_surface'),
    subtitle: t('themes.color_surface_desc')
  },
  {
    value: 'outline',
    title: t('themes.color_outline'),
    subtitle: t('themes.color_outline_desc')
  }
]);
const theme = useTheme();
const themeList = theme.themes;

const chosenThemeIsDark = ref(false);
const chosenTheme = computed({
  get() {
    return chosenThemeIsDark.value ? 'dark' : 'light'
  },
  set(value) {
    chosenThemeIsDark.value = value === 'dark';
    colorValues.value = getThemeColors(value);
  }
});

function getThemeColors(theme: 'light' | 'dark') {
  if (theme === 'light') {
    return { ...(themeList.value.themeClubLight?.colors || themeList.value.themeInitialLight?.colors) }
  }
  return { ...(themeList.value.themeClubDark?.colors || themeList.value.themeInitialDark?.colors) }
}


const colorValues = ref(getThemeColors('light'));
const selectedColorType = ref<themeColor>(colorTypes.value[0]!);
const currentColor = computed({
  get: () => {
    return colorValues.value[selectedColorType.value.value]
  },
  set(value) {
    colorValues.value[selectedColorType.value.value] = String(value ?? '');
  }
});

const selectedColorTypeComputed = computed({
  get() {
    return [selectedColorType.value.value];
  },
  set(value: unknown[]) {
    selectedColorType.value = colorTypes.value.find(item => item.value === value[0]) || colorTypes.value[0]!;
  }
})

function useThisTheme() {
  const defaultValueSources = chosenThemeIsDark.value ? themeList.value.themeInitialDark : themeList.value.themeInitialLight;
  if (!defaultValueSources) {
    return;
  }
  themeList.value.tempTheme = {
    dark: chosenThemeIsDark.value,
    colors: {
      ...defaultValueSources.colors,
      ...colorValues.value,
    },
    variables: {
      ...defaultValueSources.variables
    },
  };

  theme.global.name.value = 'tempTheme';
}
</script>

<style scoped>
.color-example {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  margin-right: 10px;
}
</style>