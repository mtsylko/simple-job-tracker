import { useTranslation } from 'react-i18next';

import {
  Field,
  FieldLabel,
  FieldLegend,
  FieldSet
} from '@job-tracker/ui/components/field';
import { SelectField } from '@job-tracker/ui/components/select-field';
import { DEFAULT_LANGUAGE, LANGUAGES, isLanguage } from '@/app/language';
import { THEME_MODES, type ThemeMode } from '@/app/theme';
import { useThemeStore } from '@/app/theme-store';
import { setLanguage } from '@/i18n';
import {
  type AnalyticsConsent,
  useAnalyticsConsentStore
} from '@/lib/analytics-consent-store';
import { isAnalyticsEnabled } from '@/lib/google-analytics';

const ANALYTICS_CONSENTS: readonly AnalyticsConsent[] = ['granted', 'denied'];

function isThemeMode(value: string): value is ThemeMode {
  return (THEME_MODES as readonly string[]).includes(value);
}

function isAnalyticsConsent(value: string): value is AnalyticsConsent {
  return (ANALYTICS_CONSENTS as readonly string[]).includes(value);
}

export function PreferencesFieldSet() {
  const { t, i18n } = useTranslation(['profile', 'common']);
  const mode = useThemeStore((state) => state.mode);
  const setMode = useThemeStore((state) => state.setMode);
  const consent = useAnalyticsConsentStore((state) => state.choice);
  const chooseConsent = useAnalyticsConsentStore((state) => state.choose);
  const current = i18n.resolvedLanguage;

  return (
    <FieldSet>
      <FieldLegend>{t('account.preferences.title')}</FieldLegend>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field className="gap-1.5">
          <FieldLabel htmlFor="preferences-language">
            {t('language.label', { ns: 'common' })}
          </FieldLabel>
          <SelectField
            id="preferences-language"
            options={LANGUAGES.map((language) => ({
              value: language,
              label: t(`language.${language}`, { ns: 'common' })
            }))}
            value={isLanguage(current) ? current : DEFAULT_LANGUAGE}
            onChange={(next) => {
              if (isLanguage(next)) setLanguage(next);
            }}
          />
        </Field>
        <Field className="gap-1.5">
          <FieldLabel htmlFor="preferences-theme">
            {t('theme.label', { ns: 'common' })}
          </FieldLabel>
          <SelectField
            id="preferences-theme"
            options={THEME_MODES.map((themeMode) => ({
              value: themeMode,
              label: t(`theme.${themeMode}`, { ns: 'common' })
            }))}
            value={mode}
            onChange={(next) => {
              if (isThemeMode(next)) setMode(next);
            }}
          />
        </Field>
        {isAnalyticsEnabled && (
          <Field className="gap-1.5">
            <FieldLabel htmlFor="preferences-analytics">
              {t('cookieConsent.title', { ns: 'common' })}
            </FieldLabel>
            {/* Unanswered reads as blocked: nothing loads before a yes. */}
            <SelectField
              id="preferences-analytics"
              options={ANALYTICS_CONSENTS.map((option) => ({
                value: option,
                label: t(`account.preferences.analytics.${option}`)
              }))}
              value={consent ?? 'denied'}
              onChange={(next) => {
                if (isAnalyticsConsent(next)) chooseConsent(next);
              }}
            />
          </Field>
        )}
      </div>
    </FieldSet>
  );
}
