import { useQueryClient } from '@tanstack/react-query';

import { useTranslation } from '@/i18n';

import { SectionState } from './SectionState';

type Props = {
  // A whole page failed to load (otherwise, a section of a page)
  page?: boolean;
  // The title and the id of the section that failed to load, so the table of
  // contents still links to it
  section?: { id: string; title: string };
};

// Shown when PokeAPI (or another service) does not answer: "Try again"
// refetches every request of the page that failed
export function QueryError({ page, section }: Props) {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const retry = () =>
    queryClient.refetchQueries({
      type: `active`,
      predicate: (query) => query.state.status === `error`,
    });
  const state = (
    <SectionState
      message={
        typeof navigator !== `undefined` && !navigator.onLine
          ? t(`error.loadOffline`)
          : t(`error.load`)
      }
      onRetry={retry}
    />
  );
  if (page) {
    return <main className="mainBig">{state}</main>;
  }
  if (section) {
    return (
      <section className="section" id={section.id}>
        <h3 className="h3">{section.title}</h3>
        {state}
      </section>
    );
  }
  return state;
}
