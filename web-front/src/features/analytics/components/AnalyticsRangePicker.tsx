import { useTranslation } from 'react-i18next';

import { OptionSelect } from '@job-tracker/ui/form';
import {
  ANALYTICS_RANGE_VALUES,
  type AnalyticsRange
} from '@/features/analytics/use-analytics-range';

type AnalyticsRangePickerProps = {
  value: AnalyticsRange;
  onChange: (range: AnalyticsRange) => void;
};

/** Presentational: the page owns the range, since it also filters by it. */
export function AnalyticsRangePicker({
  value,
  onChange
}: AnalyticsRangePickerProps) {
  const { t } = useTranslation('analytics');

  return (
    // Fixed width, so the trigger does not resize between labels.
    <OptionSelect
      id="analytics-range"
      className="w-44"
      options={ANALYTICS_RANGE_VALUES}
      value={value}
      onChange={onChange}
      renderOption={(range) => t(`range.options.${range}`)}
    />
  );
}
