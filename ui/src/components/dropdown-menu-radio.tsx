import { useId, type ReactNode } from 'react';
import { Menu as MenuPrimitive } from '@base-ui/react/menu';
import { Check } from 'lucide-react';

import { cn } from '@job-tracker/ui/lib/utils';

// Labelled radio groups the vendored dropdown-menu lacks; they sit in its DropdownMenuContent.
function DropdownMenuRadioGroup({
  label,
  children,
  ...props
}: MenuPrimitive.RadioGroup.Props & { label: ReactNode }) {
  const labelId = useId();
  return (
    <MenuPrimitive.RadioGroup
      data-slot="dropdown-menu-radio-group"
      aria-labelledby={labelId}
      {...props}
    >
      <div
        id={labelId}
        className="px-2 pt-1.5 pb-1 text-2xs font-medium text-muted-foreground"
      >
        {label}
      </div>
      {children}
    </MenuPrimitive.RadioGroup>
  );
}

function DropdownMenuRadioItem({
  className,
  children,
  ...props
}: MenuPrimitive.RadioItem.Props) {
  return (
    <MenuPrimitive.RadioItem
      data-slot="dropdown-menu-radio-item"
      className={cn(
        'relative flex min-h-7 cursor-pointer items-center gap-2 rounded-md py-1 pr-8 pl-2 text-xs outline-hidden select-none data-highlighted:bg-accent data-highlighted:text-accent-foreground data-disabled:pointer-events-none data-disabled:opacity-50',
        className
      )}
      {...props}
    >
      {children}
      <span className="pointer-events-none absolute right-2 flex items-center">
        <MenuPrimitive.RadioItemIndicator>
          <Check className="size-3.5" aria-hidden="true" />
        </MenuPrimitive.RadioItemIndicator>
      </span>
    </MenuPrimitive.RadioItem>
  );
}

export { DropdownMenuRadioGroup, DropdownMenuRadioItem };
