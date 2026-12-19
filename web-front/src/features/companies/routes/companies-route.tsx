import { CompaniesPage } from '@/features/companies/pages/CompaniesPage';
import { COMPANIES_TABS } from '@/features/companies/types';
import { useCompanies } from '@/features/companies/use-companies';
import { pageTabParser, usePageTab } from '@/hooks/use-page-tab';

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

  return (
    <CompaniesPage
      state={state}
      tab={tab}
      onTabChange={setTab}
      onMerge={merge}
      onDelete={removeCompany}
      onUpdateReason={updateReason}
      onRemoveFromBlacklist={removeFromBlacklist}
      onBlacklisted={() => void reload()}
    />
  );
}
