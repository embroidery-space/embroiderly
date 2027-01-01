import { describe, expect, it } from "vitest";

import { getLinkRel, isExternalHref } from "./link.ts";

describe("isExternalHref", () => {
  it.each([
    ["https://example.com"],
    ["http://example.com/path?query=1#hash"],
    ["mailto:user@example.com"],
    ["tel:+380501234567"],
    ["ftp://example.com/file.txt"],
    ["custom+scheme.v2-x://resource"],
    ["javascript:void(0)"],
  ])("treats %s as external", (href) => {
    expect(isExternalHref(href)).toBe(true);
  });

  it.each([["HTTPS://EXAMPLE.COM"], ["MailTo:user@example.com"]])(
    "matches the scheme case-insensitively in %s",
    (href) => {
      expect(isExternalHref(href)).toBe(true);
    },
  );

  it.each([
    ["/about"],
    ["about"],
    ["./about"],
    ["../about"],
    ["#section"],
    ["?query=1"],
    ["/path/with:colon"],
    ["folder/file:name"],
  ])("treats %s as internal", (href) => {
    expect(isExternalHref(href)).toBe(false);
  });

  it.each([[undefined], [""]])("returns false for a missing href (%j)", (href) => {
    expect(isExternalHref(href)).toBe(false);
  });

  it.each([["1http://example.com"], ["-x://example.com"], [":missing-scheme"], [" https://example.com"]])(
    "rejects %j, which does not start with a valid scheme",
    (href) => {
      expect(isExternalHref(href)).toBe(false);
    },
  );
});

describe("getLinkRel", () => {
  it("protects external links from tab-nabbing and referrer leaks", () => {
    expect(getLinkRel("https://example.com")).toBe("noopener noreferrer");
  });

  it.each([["/about"], ["#section"], ["about"]])("returns undefined for the internal href %s", (href) => {
    expect(getLinkRel(href)).toBeUndefined();
  });

  it("returns undefined when there is no href", () => {
    expect(getLinkRel()).toBeUndefined();
  });
});
