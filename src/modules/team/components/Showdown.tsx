import { useId, useState } from 'react';

import { useTranslation } from '@/i18n';

import { MOVES } from '../moves';
import { exportShowdown, importShowdown, showdownIndex } from '../showdown';
import styles from '../Team.module.scss';
import { TEAM_SIZE } from '../useTeam';

import type { TeamMember } from '../members';

interface Props {
  team: TeamMember[];
  onImport: (team: TeamMember[]) => void;
}

// Export to and import from the team builder of Pokémon Showdown
export function Showdown({ team, onImport }: Props) {
  const { t } = useTranslation();
  const exportId = useId();
  const importId = useId();
  const [text, setText] = useState(``);
  const [status, setStatus] = useState(``);
  const exported = exportShowdown(team, MOVES);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(exported);
      setStatus(t(`team.copied`));
    } catch {
      setStatus(t(`team.copyFailed`));
    }
  };

  const load = async () => {
    // The list of every Pokémon is only needed here
    const { default: search } = await import(`@/data/search.json`);
    const { members, unknown } = importShowdown(
      text,
      showdownIndex(search.pokemon, MOVES),
    );
    if (members.length === 0) {
      setStatus(t(`team.importEmpty`));
      return;
    }
    onImport(members.slice(0, TEAM_SIZE));
    setText(``);
    setStatus(
      [
        t(`team.imported`, { count: Math.min(members.length, TEAM_SIZE) }),
        unknown.length > 0
          ? t(`team.importUnknown`, { names: unknown.join(`, `) })
          : ``,
      ]
        .filter(Boolean)
        .join(` `),
    );
  };

  return (
    <section className={styles.section}>
      <h3 className="h3">{t(`team.showdown`)}</h3>
      <p className={styles.intro}>{t(`team.showdownIntro`)}</p>
      <div className={styles.showdown}>
        {team.length > 0 && (
          <div className={styles.showdownField}>
            <label htmlFor={exportId}>{t(`team.export`)}</label>
            <textarea
              id={exportId}
              readOnly
              value={exported}
              rows={8}
              data-testid="showdownExport"
            />
            <button type="button" className={styles.button} onClick={copy}>
              {t(`team.export`)}
            </button>
          </div>
        )}
        <div className={styles.showdownField}>
          <label htmlFor={importId}>{t(`team.importLabel`)}</label>
          <textarea
            id={importId}
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={8}
            placeholder={`Garchomp @ Rocky Helmet\n- Earthquake\n- Dragon Claw`}
          />
          <button
            type="button"
            className={styles.button}
            onClick={load}
            disabled={!text.trim()}
          >
            {t(`team.import`)}
          </button>
        </div>
      </div>
      <p className={styles.status} role="status">
        {status}
      </p>
    </section>
  );
}
