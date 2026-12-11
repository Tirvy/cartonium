import type { ConfigType, Dayjs } from 'dayjs';

/**
 * Returns a dayjs factory bound to the active i18n locale.
 *
 * dayjs' global locale is shared between requests during SSR, so instead of
 * mutating it we set the locale on each instance. This keeps date formatting
 * correct when different locales are rendered concurrently.
 *
 * TODO: time and date preferences are still fixed (24-hour HH:mm, DD.MM).
 * Revisit when locale-aware time/date formats are needed.
 */
export function useLocalizedDayjs() {
  const dayjs = useDayjs();
  const { locale } = useI18n();

  return (date?: ConfigType): Dayjs => dayjs(date).locale(locale.value);
}
