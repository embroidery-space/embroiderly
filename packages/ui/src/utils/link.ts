export type LinkTarget = "_self" | "_blank" | "_parent" | "_top" | (string & {});

export function isExternalHref(href?: string) {
  return !!href && /^[a-z][a-z0-9+.-]*:/iu.test(href);
}

export function getLinkRel(item: { href?: string; rel?: string }) {
  if (item.rel) return item.rel;
  if (isExternalHref(item.href)) return "noopener noreferrer";
  return undefined;
}
