import { createElement, type ReactNode } from 'react';

import parse, {
  domToReact,
  Element,
  type DOMNode,
  type HTMLReactParserOptions,
} from 'html-react-parser';

// Tags used by the Smogon analyses. Anything else is replaced by its content
const ALLOWED_TAGS = new Set([
  `p`,
  `ul`,
  `ol`,
  `li`,
  `strong`,
  `b`,
  `em`,
  `i`,
  `br`,
  `h3`,
  `h4`,
  `h5`,
  `a`,
]);

const options: HTMLReactParserOptions = {
  replace(node) {
    if (!(node instanceof Element)) {
      return;
    }
    const children = domToReact(node.children as DOMNode[], options);
    if (!ALLOWED_TAGS.has(node.name)) {
      return <>{children}</>;
    }
    // Only keep the href of links, and only if it is an http(s) URL. Every
    // other attribute (event handlers, styles...) is dropped
    if (node.name === `a`) {
      const href = node.attribs.href;
      return /^https?:\/\//i.test(href ?? ``) ? (
        <a href={href} target="_blank" rel="noopener noreferrer">
          {children}
        </a>
      ) : (
        <>{children}</>
      );
    }
    return createElement(node.name, null, children);
  },
};

type Props = {
  className?: string;
  html: string;
};

// Renders third-party HTML (Smogon) without dangerouslySetInnerHTML: the HTML is
// parsed and only an allowlist of tags, without attributes, is rendered
export function SafeHtml({ className, html }: Props): ReactNode {
  return <div className={className}>{parse(html, options)}</div>;
}
