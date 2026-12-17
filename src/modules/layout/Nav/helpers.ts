import type { MessageKey } from '@/i18n';

type NavArray = {
  label: MessageKey;
  href: string;
}[];

export const navArray: NavArray = [
  { label: `nav.pokemon`, href: `/` },
  { label: `nav.moves`, href: `/moves` },
  { label: `nav.abilities`, href: `/abilities` },
  { label: `nav.types`, href: `/types` },
  { label: `nav.typeCalculator`, href: `/type-calculator` },
  { label: `nav.compare`, href: `/compare` },
  { label: `nav.team`, href: `/team` },
  { label: `nav.items`, href: `/items` },
  { label: `nav.natures`, href: `/natures` },
  { label: `nav.machines`, href: `/machines` },
  { label: `nav.locations`, href: `/locations` },
];
