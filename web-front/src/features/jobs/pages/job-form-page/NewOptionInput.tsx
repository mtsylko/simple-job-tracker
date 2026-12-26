import { Check, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { Button } from '@job-tracker/ui/components/button';
import { Input } from '@job-tracker/ui/components/input';

/** Takes the place of a select while a new option is typed. Leaving it cancels. */
export function NewOptionInput({
  id,
  value,
  onChange,
  onAccept,
  onCancel,
  placeholder
}: {
  id: string;
  value: string;
  onChange: (value: string) => void;
  onAccept: () => void;
  onCancel: () => void;
  placeholder: string;
}) {
  const { t } = useTranslation('common');

  return (
    <div
      className="flex items-center gap-2"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) onCancel();
      }}
    >
      <Input
        autoFocus
        id={id}
        value={value}
        onChange={(event) => onChange(event.currentTarget.value)}
        onKeyDown={(event) => {
          if (event.key !== 'Enter') return;
          // Enter would submit the whole form.
          event.preventDefault();
          onAccept();
        }}
        placeholder={placeholder}
      />
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        onClick={onAccept}
        aria-label={t('selectField.accept')}
        title={t('selectField.accept')}
      >
        <Check className="size-3.5" />
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        onClick={onCancel}
        aria-label={t('selectField.cancel')}
        title={t('selectField.cancel')}
      >
        <X className="size-3.5" />
      </Button>
    </div>
  );
}
