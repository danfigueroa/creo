import i18n from '@/lib/i18n'

export type PrayerCategory = 'HEALTH' | 'FAMILY' | 'WORK' | 'GRIEF' | 'THANKSGIVING' | 'OTHER'

export type PrayerCategoryOption = {
  value: PrayerCategory
  label: string
  hint: string
}

const CATEGORY_ORDER: PrayerCategory[] = ['HEALTH', 'FAMILY', 'WORK', 'GRIEF', 'THANKSGIVING', 'OTHER']

// Built fresh per render so labels reflect the active language. Consumers that
// subscribe to i18n (via useTranslation) re-render on language change.
export function prayerCategoryOptions(): PrayerCategoryOption[] {
  return CATEGORY_ORDER.map((value) => ({
    value,
    label: i18n.t(`categories.${value}.label`),
    hint: i18n.t(`categories.${value}.hint`)
  }))
}

export function categoryLabel(value: string): string {
  if (CATEGORY_ORDER.includes(value as PrayerCategory)) {
    return i18n.t(`categories.${value}.label`)
  }
  return value
}
