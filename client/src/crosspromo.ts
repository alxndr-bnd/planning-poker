// "Other projects" cross-promo block (SERBITO-264): the ONE list of sibling products.
//
// Rendered at build time, not by React: the Vite plugin in vite.config.ts replaces
// CROSSPROMO_MARKER in index.html and in every prerendered guide page with plain
// static <a href> links, so crawlers and no-JS visitors see them and no script runs.
// Page language comes from <html lang>, strings from the UI i18n tables.
import { LANGS, t, type Lang, type StringKey } from "./i18n.js";

/** Placeholder the build replaces with the rendered block. */
export const CROSSPROMO_MARKER = "<!-- crosspromo -->";

/** Every link in the block carries these, so the sibling sites can attribute the visit. */
export const CROSSPROMO_UTM = "utm_source=poker&utm_medium=crosspromo&utm_campaign=footer";

/** Javi grows through a passive funnel (SERBITO-598): its link has its own campaign, so GA
 *  sees visits from poker apart from the general cross-promo. */
export const JAVI_UTM = "utm_source=poker&utm_medium=crosslink&utm_campaign=javi&utm_content=footer";

export interface Project {
  name: string;
  url: string;
  blurb: StringKey;
  /** Its own UTM instead of CROSSPROMO_UTM; "" links to the clean URL. */
  utm?: string;
  /** Pages in other languages; a language that is not here gets `url`. */
  urls?: Partial<Record<Lang, string>>;
}

export const OTHER_PROJECTS: readonly Project[] = [
  { name: "Serbito GTD", url: "https://gtd.serbito.rs/", blurb: "crosspromo.gtd" },
  { name: "Javi", url: "https://javi.serbito.rs/", blurb: "crosspromo.javi", utm: JAVI_UTM },
  { name: "Serbito", url: "https://serbito.rs/", blurb: "crosspromo.serbito" },
  // The next two have clean URLs on purpose: the sites read no UTM, and Google should find
  // their canonical pages, in the reader's language, not a copy with a query string.
  {
    name: "Autoelektričar",
    url: "https://autoelektricar.serbito.rs/en",
    urls: {
      sr: "https://autoelektricar.serbito.rs/",
      ru: "https://autoelektricar.serbito.rs/ru",
    },
    blurb: "crosspromo.auto",
    utm: "",
  },
  {
    name: "Serbito Booking",
    url: "https://booking.serbito.rs/en",
    urls: { sr: "https://booking.serbito.rs/", ru: "https://booking.serbito.rs/ru" },
    blurb: "crosspromo.booking",
    utm: "",
  },
];

export const MADE_BY = {
  name: "No Handoff",
  url: "https://www.linkedin.com/company/nohandoff/",
} as const;

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** The link target of a product for a page language: its own UTM if it has one (none for ""),
 *  else the footer cross-promo UTM. */
export const projectHref = (p: Pick<Project, "url" | "utm" | "urls">, lang: Lang = "en") => {
  const url = p.urls?.[lang] ?? p.url;
  const utm = p.utm ?? CROSSPROMO_UTM;
  return utm ? `${url}?${utm}` : url;
};

const link = (href: string, text: string) =>
  `<a href="${esc(href)}" rel="noopener">${esc(text)}</a>`;

/** `<html lang="pt-BR">` -> "pt"; anything unknown -> "en". */
export function pageLang(html: string): Lang {
  const tag = /<html[^>]*\slang="([a-zA-Z]+)/.exec(html)?.[1]?.toLowerCase();
  return LANGS.find((l) => l.code === tag)?.code ?? "en";
}

/** The block as static HTML: one line of products, one "Made by" line. */
export function renderCrossPromo(lang: Lang): string {
  const title = t(lang, "crosspromo.title");
  const items = OTHER_PROJECTS.map(
    (p) => `${link(projectHref(p, lang), p.name)} — ${esc(t(lang, p.blurb))}`,
  ).join(" · ");
  const [before, after] = t(lang, "crosspromo.madeBy").split("{name}");
  return (
    `<nav class="crosspromo" aria-label="${esc(title)}">` +
    `${esc(title)}: ${items}<br />` +
    `${esc(before)}${link(projectHref(MADE_BY), MADE_BY.name)}${esc(after ?? "")}` +
    `</nav>`
  );
}

/** Replace the marker in a page with the block in that page's language. */
export function injectCrossPromo(html: string): string {
  return html.includes(CROSSPROMO_MARKER)
    ? html.replace(CROSSPROMO_MARKER, renderCrossPromo(pageLang(html)))
    : html;
}
