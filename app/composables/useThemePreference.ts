import { useTheme } from 'vuetify'

export const THEME_LIGHT = 'themeInitialLight'
export const THEME_DARK = 'themeInitialDark'

export const useThemePreference = () => {
  const theme = useTheme()
  const storedTheme = useCookie<string | null>('theme', {
    sameSite: 'lax',
    maxAge: 60 * 60 * 24 * 365,
  })

  function apply(name: string) {
    if (!theme.themes.value[name]) {
      return
    }
    theme.global.name.value = name
    storedTheme.value = name
  }

  function init() {
    if (storedTheme.value && theme.themes.value[storedTheme.value]) {
      theme.global.name.value = storedTheme.value
      return
    }

    if (import.meta.client && window.matchMedia) {
      apply(window.matchMedia('(prefers-color-scheme: dark)').matches ? THEME_DARK : THEME_LIGHT)
    }
  }

  const isDark = computed(() => theme.global.current.value.dark)

  function setDark(value: boolean) {
    apply(value ? THEME_DARK : THEME_LIGHT)
  }

  return {
    isDark,
    init,
    apply,
    setDark,
  }
}
