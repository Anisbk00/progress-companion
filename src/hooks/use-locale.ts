/**
 * Re-export hook for useLocale.
 *
 * The canonical implementation lives in @/lib/i18n/locale-context.
 * This file exists so that components importing from @/hooks/use-locale
 * resolve correctly without changing import paths.
 */
export { useLocale } from '@/lib/i18n/locale-context';
export type { LocaleContextValue } from '@/lib/i18n/locale-context';
