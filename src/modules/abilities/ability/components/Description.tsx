import { useTranslation } from '@/i18n';
import { versionGroupLabel } from '@/utils/games';

import type { IAbilityFlavorText } from '@/types';

type Props = {
  filterDesc?: IAbilityFlavorText[];
};

export function Description({ filterDesc }: Props) {
  const { t } = useTranslation();
  return (
    <section className="sectionTop">
      <h3 className="h3">{t(`common.gameDescriptions`)}</h3>
      <table className="descTable">
        <tbody>
          {filterDesc?.map((fd) => (
            <tr key={fd.flavor_text}>
              <th>{versionGroupLabel(fd?.version_group.name ?? ``)}</th>
              <td>{fd?.flavor_text}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
