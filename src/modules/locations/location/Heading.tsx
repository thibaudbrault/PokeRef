import { PageHead } from '@/components/PageHead';
import { useNames, useTranslation } from '@/i18n';

type Props = {
  name: string;
  // The name in the language of the page, when the server knows it
  displayName?: string;
  description?: string;
};

export function Heading({ name, displayName, description }: Props) {
  const { t, locale } = useTranslation();
  const names = useNames();
  const localName = displayName ?? names(`location`, name);
  // English names are slugs (`mr-mime`): capitalize every word
  const title =
    locale === `en`
      ? localName.replace(/(^\w|\s\w)/g, (m) => m.toUpperCase())
      : localName;
  return (
    <PageHead
      title={`${title} | ${t(`resource.location`)}`}
      description={description ?? t(`meta.detail`, { name: title })}
      path={`/location/${name}`}
    />
  );
}
