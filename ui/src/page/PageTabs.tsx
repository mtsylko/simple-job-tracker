import { Tabs, TabsList, TabsTrigger } from '@job-tracker/ui/components/tabs';

export interface PageTab<K extends string> {
  key: K;
  label: string;
  /** Left out where the tab names a section rather than a filtered list. */
  count?: number;
}

interface PageTabsProps<K extends string> {
  tabs: readonly PageTab<K>[];
  value: K;
  onChange: (key: K) => void;
}

/** Every tabbed page shares this strip, so the content below never shifts between pages. */
export function PageTabs<K extends string>({
  tabs,
  value,
  onChange
}: PageTabsProps<K>) {
  return (
    <Tabs
      className="gap-0"
      value={value}
      onValueChange={(next) => onChange(next as K)}
    >
      <TabsList className="page-tabs h-auto w-full justify-start rounded-none bg-transparent p-0">
        {tabs.map((tab) => (
          <TabsTrigger
            key={tab.key}
            value={tab.key}
            // Base UI reports no change for the open tab, so its click is passed on here.
            onClick={tab.key === value ? () => onChange(tab.key) : undefined}
            className="page-tab h-auto flex-none rounded-none border-0 bg-transparent font-normal shadow-none data-[active]:bg-transparent data-[active]:shadow-none"
          >
            {tab.label}
            {tab.count !== undefined && (
              <span className="page-tab-count">{tab.count}</span>
            )}
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  );
}
