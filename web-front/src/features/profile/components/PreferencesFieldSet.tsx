import { useTranslation } from 'react-i18next';

import {
  Field,
  FieldLabel,
  FieldLegend,
  FieldSet
} from '@job-tracker/ui/components/field';
import { OptionSelect } from '@job-tracker/ui/form';
import { DEFAULT_LANGUAGE, LANGUAGES, isLanguage } from '@/app/language';
import { THEME_MODES } from '@/app/theme';
import { useThemeStore } from '@/app/theme-store';
import { setLanguage } from '@/i18n';
import {
  type AnalyticsConsent,
  useAnalyticsConsentStore
} from '@/lib/analytics-consent-store';
import { isAnalyticsEnabled } from '@/lib/google-analytics';

const ANALYTICS_CONSENTS: readonly AnalyticsConsent[] = ['granted', 'denied'];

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
          <OptionSelect
            id="preferences-language"
            options={LANGUAGES}
            renderOption={(language) =>
              t(`language.${language}`, { ns: 'common' })
            }
            value={isLanguage(current) ? current : DEFAULT_LANGUAGE}
            onChange={setLanguage}
          />
        </Field>
        <Field className="gap-1.5">
          <FieldLabel htmlFor="preferences-theme">
            {t('theme.label', { ns: 'common' })}
          </FieldLabel>
          <OptionSelect
            id="preferences-theme"
            options={THEME_MODES}
            renderOption={(themeMode) =>
              t(`theme.${themeMode}`, { ns: 'common' })
            }
            value={mode}
            onChange={setMode}
          />
        </Field>
        {isAnalyticsEnabled && (
          <Field className="gap-1.5">
            <FieldLabel htmlFor="preferences-analytics">
              {t('cookieConsent.title', { ns: 'common' })}
            </FieldLabel>
            {/* Unanswered reads as blocked: nothing loads before a yes. */}
            <OptionSelect
              id="preferences-analytics"
              options={ANALYTICS_CONSENTS}
              renderOption={(option) =>
                t(`account.preferences.analytics.${option}`)
              }
              value={consent ?? 'denied'}
              onChange={chooseConsent}
            />
          </Field>
        )}
      </div>
    </FieldSet>
  );
}
