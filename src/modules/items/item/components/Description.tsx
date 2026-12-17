import { localizedEntries, useTranslation } from '@/i18n';
import { versionGroupLabel } from '@/utils/games';

import type { IItem } from '@/types';

type Props = {
  item?: IItem;
};

export function Description({ item }: Props) {
  const { t, locale } = useTranslation();
  return (
    <section className="section">
      <h3 className="h3">{t(`common.gameDescriptions`)}</h3>
      <table className="descTable">
        <tbody>
          {localizedEntries(item?.flavor_text_entries, locale).map((ift) => (
            <tr key={ift.version_group.name}>
              <th>{versionGroupLabel(ift.version_group.name)}</th>
              <td>{ift.text}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
