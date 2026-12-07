import { Combobox as ComboboxPrimitive } from '@base-ui/react';
import { X } from 'lucide-react';
import {
  useEffect,
  useRef,
  useState,
  type ClipboardEvent,
  type KeyboardEvent
} from 'react';

import { Button } from '@/components/ui/button';
import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxContent,
  ComboboxItem,
  ComboboxList,
  ComboboxValue
} from '@/components/ui/combobox';

const SEARCH_MIN_LETTERS = 3;
const SEARCH_DEBOUNCE_MS = 300;
/** Typed or pasted, these end one value and start the next. */
const SEPARATORS = /[,;\r\n]/;

type MultipleSelectProps = {
  id: string;
  values: string[];
  onChange: (values: string[]) => void;
  /** Accessible name of each chip's remove button. */
  removeLabel: (value: string) => string;
  /** Two values with one key are the same value; the first spelling stays. */
  keyOf?: (value: string) => string;
  /** Suggestions while typing; without it the field takes free text only. */
  onSearch?: (query: string) => Promise<string[]>;
  placeholder?: string;
  maxLength?: number;
  disabled?: boolean;
};

const byLowercase = (value: string) => value.trim().toLowerCase();

/** A list of short free-text values shown as chips, added with Enter or a comma. */
export function MultipleSelect({
  id,
  values,
  onChange,
  removeLabel,
  keyOf = byLowercase,
  onSearch,
  placeholder,
  maxLength,
  disabled = false
}: MultipleSelectProps) {
  const anchorRef = useRef<HTMLDivElement | null>(null);
  const highlightedRef = useRef<string | undefined>(undefined);
  const [input, setInput] = useState('');
  // Kept with the query they answer, so an old answer never shows for new text.
  const [found, setFound] = useState<{ query: string; items: string[] }>({
    query: '',
    items: []
  });
  const query = input.trim();
  const suggestions = found.query === query ? found.items : [];

  useEffect(() => {
    if (onSearch === undefined || query.length < SEARCH_MIN_LETTERS) {
      return;
    }

    let current = true;
    const timer = window.setTimeout(() => {
      onSearch(query)
        .then((items) => current && setFound({ query, items }))
        .catch(() => current && setFound({ query, items: [] }));
    }, SEARCH_DEBOUNCE_MS);

    return () => {
      current = false;
      window.clearTimeout(timer);
    };
  }, [query, onSearch]);

  function merge(next: readonly string[]): string[] {
    const seen = new Set<string>();
    const merged: string[] = [];
    for (const raw of next) {
      const value = raw.trim().slice(0, maxLength);
      const key = keyOf(value);
      if (value !== '' && !seen.has(key)) {
        seen.add(key);
        merged.push(value);
      }
    }
    return merged;
  }

  function add(raw: readonly string[]) {
    const next = merge([...values, ...raw]);
    if (next.length !== values.length) {
      onChange(next);
    }
  }

  function handleInputChange(next: string) {
    if (!SEPARATORS.test(next)) {
      setInput(next);
      return;
    }

    const parts = next.split(SEPARATORS);
    const rest = parts.pop() ?? '';
    add(parts);
    setInput(rest);
  }

  /** Typed text left without Enter is still meant to be kept. */
  function keepTyped() {
    if (input.trim() !== '') {
      add([input]);
      setInput('');
    }
  }

  // The input itself would drop the line breaks and cut the paste at maxLength.
  function handlePaste(event: ClipboardEvent<HTMLInputElement>) {
    const pasted = event.clipboardData.getData('text');
    if (!SEPARATORS.test(pasted)) {
      return;
    }

    event.preventDefault();
    const { selectionStart, selectionEnd } = event.currentTarget;
    handleInputChange(
      input.slice(0, selectionStart ?? input.length) +
        pasted +
        input.slice(selectionEnd ?? input.length)
    );
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    // A highlighted suggestion is Base UI's to pick; a composing IME owns Enter.
    const picking =
      highlightedRef.current !== undefined && suggestions.length > 0;
    if (
      event.key !== 'Enter' ||
      event.nativeEvent.isComposing ||
      picking ||
      input.trim() === ''
    ) {
      return;
    }

    // Without this, Enter would submit the form around the field.
    event.preventDefault();
    add([input]);
    setInput('');
  }

  return (
    <Combobox
      multiple
      items={suggestions}
      filter={null}
      value={values}
      onValueChange={(next: string[]) => onChange(merge(next))}
      inputValue={input}
      onInputValueChange={handleInputChange}
      onItemHighlighted={(value: string | undefined) => {
        highlightedRef.current = value;
      }}
      // A click elsewhere closes the suggestions and empties the input before it blurs.
      onOpenChange={(open, { reason }) => {
        if (!open && (reason === 'outside-press' || reason === 'focus-out')) {
          keepTyped();
        }
      }}
      disabled={disabled}
    >
      <ComboboxChips ref={anchorRef}>
        <ComboboxValue>
          {(selected: string[]) => (
            <>
              {selected.map((value) => (
                <ComboboxChip key={value} showRemove={false}>
                  {value}
                  {/* The vendored chip's own remove button has no name to read out. */}
                  <ComboboxPrimitive.ChipRemove
                    render={<Button variant="ghost" size="icon-xs" />}
                    className="-ml-1 opacity-50 hover:opacity-100"
                    data-slot="combobox-chip-remove"
                    aria-label={removeLabel(value)}
                  >
                    <X className="pointer-events-none" aria-hidden="true" />
                  </ComboboxPrimitive.ChipRemove>
                </ComboboxChip>
              ))}
              <ComboboxChipsInput
                id={id}
                placeholder={selected.length === 0 ? placeholder : undefined}
                maxLength={maxLength}
                onKeyDown={handleKeyDown}
                onPaste={handlePaste}
                // Picking a suggestion never blurs the input, so this never doubles a pick.
                onBlur={keepTyped}
              />
            </>
          )}
        </ComboboxValue>
      </ComboboxChips>
      {onSearch !== undefined && (
        <ComboboxContent anchor={anchorRef}>
          <ComboboxList>
            {(item: string) => (
              <ComboboxItem key={item} value={item}>
                {item}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      )}
    </Combobox>
  );
}
