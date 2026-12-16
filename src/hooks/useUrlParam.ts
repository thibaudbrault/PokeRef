import { useRouter } from 'next/router';

// A piece of page state kept in the URL (e.g. ?page=3 or ?tab=berries), so it
// survives a reload and can be shared. Setting it to undefined removes it.
export const useUrlParam = (key: string) => {
  const router = useRouter();
  const raw = router.query[key];
  const value = Array.isArray(raw) ? raw[0] : raw;

  const setValue = (next?: string, { push = false } = {}) => {
    const query = { ...router.query };
    if (next) {
      query[key] = next;
    } else {
      delete query[key];
    }
    const url = { pathname: router.pathname, query };
    const options = { shallow: true, scroll: false };
    if (push) {
      router.push(url, undefined, options);
    } else {
      router.replace(url, undefined, options);
    }
  };

  return [value, setValue] as const;
};

// A page number kept in the URL: ?page=2 is the index 1, the first page has
// no parameter
export const useUrlPage = () => {
  const [value, setValue] = useUrlParam(`page`);
  const pageIndex = Math.max(0, Math.floor(Number(value ?? 1)) - 1) || 0;
  const setPageIndex = (index: number) =>
    setValue(index > 0 ? String(index + 1) : undefined, { push: true });
  return [pageIndex, setPageIndex] as const;
};

// A list of names kept in the URL (?pokemon=pikachu,eevee), at most `max`
const isSlug = (value: string) => /^[a-z0-9-]{1,100}$/.test(value);

export const useUrlList = (
  key: string,
  max: number,
  isValid: (value: string) => boolean = isSlug,
) => {
  const [value, setValue] = useUrlParam(key);
  const list = (value ?? ``)
    .split(`,`)
    .filter(isValid)
    .filter((name, i, all) => all.indexOf(name) === i)
    .slice(0, max);
  const setList = (next: string[]) =>
    setValue(next.length > 0 ? next.slice(0, max).join(`,`) : undefined);
  return [list, setList] as const;
};
