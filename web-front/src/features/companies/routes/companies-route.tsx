import { CompaniesPage } from '@/features/companies/pages/CompaniesPage';
import { COMPANY_SORT_PARSERS } from '@/features/companies/sort-companies';
import { COMPANIES_TABS } from '@/features/companies/types';
import { useCompanies } from '@/features/companies/use-companies';
import { pageTabParser, usePageTab } from '@/hooks/use-page-tab';
import { useSortParams } from '@/hooks/use-sort-params';

const TAB_PARSER = pageTabParser(COMPANIES_TABS, 'all');

export function CompaniesRoute() {
  const {
    state,
    merge,
    removeCompany,
    updateReason,
    removeFromBlacklist,
    reload
  } = useCompanies();
  const [tab, setTab] = usePageTab(TAB_PARSER);
  const { sorting, setSorting } = useSortParams(COMPANY_SORT_PARSERS);

  return (
    <CompaniesPage
      state={state}
      tab={tab}
      onTabChange={setTab}
      sorting={sorting}
      onSortingChange={setSorting}
      onMerge={merge}
      onDelete={removeCompany}
      onUpdateReason={updateReason}
      onRemoveFromBlacklist={removeFromBlacklist}
      onBlacklisted={() => void reload()}
    />
  );
}
