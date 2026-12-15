/* Google SEO helpers: per-page title/description/canonical/Open Graph/
   Twitter Card, hreflang alternates for the 25 site languages, and
   JSON-LD structured data (Organization/WebSite live statically in
   index.html; page-level WebPage/Breadcrumb/Product/FAQ/Article data is
   swapped in here on every route or language change).
 *
 * Canonical URLs always point at the production domain with real paths
 * (/products, /product/<id>, ...). The standalone deployment serves
 * those paths directly and injects the same meta server-side
 * (standalone/server.ts) so crawlers and share previews see the right
 * page before any JavaScript runs. Non-English versions are addressed
 * with ?lang=<code>, which the app honours ahead of IP-country
 * detection, so every hreflang alternate is a crawlable URL whose
 * content actually renders in that language. */

export const SITE_ORIGIN = "https://universalah.com";
export const SEO_LANGS = [
  "en", "zh-Hans", "zh-Hant", "es", "hi", "ar", "fr", "pt", "ru", "ja",
  "de", "ko", "it", "tr", "id", "vi", "th", "pl", "nl", "ur", "bn", "fa",
  "uk", "ms", "fil",
] as const;

export function canonicalUrl(path: string, lang: string): string {
  const base = `${SITE_ORIGIN}${path === "/" ? "/" : path}`;
  return lang === "en" ? base : `${base}?lang=${lang}`;
}

function setMeta(selector: string, create: () => HTMLMetaElement, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(selector);
  if (!el) {
    el = create();
    document.head.appendChild(el);
  }
  el.content = content;
}
const metaName = (name: string) => () => {
  const el = document.createElement("meta");
  el.name = name;
  return el;
};
const metaProp = (property: string) => () => {
  const el = document.createElement("meta");
  el.setAttribute("property", property);
  return el;
};

export interface SeoPage {
  title: string;
  description: string;
  /** Real production path, e.g. "/products" or "/product/ess-261-liquid-cooled". */
  path: string;
  lang: string;
  ogType?: "website" | "product" | "article";
  noindex?: boolean;
  jsonLd?: Record<string, unknown>[];
}

export function applySeo(page: SeoPage) {
  const url = canonicalUrl(page.path, page.lang);
  document.title = page.title;
  setMeta('meta[name="description"]', metaName("description"), page.description);
  setMeta('meta[name="robots"]', metaName("robots"),
    page.noindex ? "noindex,nofollow" : "index,follow,max-image-preview:large,max-snippet:-1");
  setMeta('meta[property="og:title"]', metaProp("og:title"), page.title);
  setMeta('meta[property="og:description"]', metaProp("og:description"), page.description);
  setMeta('meta[property="og:url"]', metaProp("og:url"), url);
  setMeta('meta[property="og:type"]', metaProp("og:type"), page.ogType ?? "website");
  setMeta('meta[name="twitter:title"]', metaName("twitter:title"), page.title);
  setMeta('meta[name="twitter:description"]', metaName("twitter:description"), page.description);

  let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!canonical) {
    canonical = document.createElement("link");
    canonical.rel = "canonical";
    document.head.appendChild(canonical);
  }
  canonical.href = url;

  // hreflang alternates (rebuilt per page; admin gets none).
  document.head.querySelectorAll('link[rel="alternate"][hreflang]').forEach((el) => el.remove());
  if (!page.noindex) {
    for (const code of SEO_LANGS) {
      const link = document.createElement("link");
      link.rel = "alternate";
      link.hreflang = code;
      link.href = canonicalUrl(page.path, code);
      document.head.appendChild(link);
    }
    const xDefault = document.createElement("link");
    xDefault.rel = "alternate";
    xDefault.hreflang = "x-default";
    xDefault.href = canonicalUrl(page.path, "en");
    document.head.appendChild(xDefault);
  }

  // Page-level JSON-LD (the static Organization/WebSite block in
  // index.html has no data-seo-page attribute and is left alone).
  document.head.querySelectorAll('script[type="application/ld+json"][data-seo-page]')
    .forEach((el) => el.remove());
  for (const data of page.jsonLd ?? []) {
    const script = document.createElement("script");
    script.type = "application/ld+json";
    script.setAttribute("data-seo-page", "");
    script.textContent = JSON.stringify(data);
    document.head.appendChild(script);
  }
}

/* ---------- JSON-LD builders (facts only, as published on the site) ---------- */

export function breadcrumbLd(items: { name: string; path: string }[], lang: string) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: canonicalUrl(item.path, lang),
    })),
  };
}

export function webPageLd(title: string, description: string, path: string, lang: string) {
  return {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: title,
    description,
    url: canonicalUrl(path, lang),
    inLanguage: lang,
    isPartOf: { "@type": "WebSite", name: "Universal Aerial Power 万航益电", url: `${SITE_ORIGIN}/` },
    about: { "@type": "Organization", name: "Anhui Universal Aerial Power Co., Ltd.", url: `${SITE_ORIGIN}/` },
  };
}

export function productLd(args: {
  name: string; description: string; path: string; lang: string;
  category: string; headline: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: args.name,
    description: `${args.description} ${args.headline}`.trim(),
    category: args.category,
    brand: { "@type": "Brand", name: "Universal Aerial Power" },
    manufacturer: { "@type": "Organization", name: "Anhui Universal Aerial Power Co., Ltd." },
    url: canonicalUrl(args.path, args.lang),
    image: `${SITE_ORIGIN}/og-image.jpg`,
  };
}

export function itemListLd(name: string, items: { name: string; path: string }[], lang: string) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name,
    numberOfItems: items.length,
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      url: canonicalUrl(item.path, lang),
    })),
  };
}

export function faqLd(faq: { q: string; a: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faq.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };
}

export function articleLd(args: {
  title: string; description: string; path: string; lang: string;
  category: string; datePublished: string; dateModified: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: args.title,
    description: args.description,
    articleSection: args.category,
    inLanguage: args.lang,
    datePublished: args.datePublished,
    dateModified: args.dateModified,
    mainEntityOfPage: canonicalUrl(args.path, args.lang),
    author: { "@type": "Organization", name: "Anhui Universal Aerial Power Co., Ltd." },
    publisher: {
      "@type": "Organization",
      name: "Anhui Universal Aerial Power Co., Ltd.",
      logo: { "@type": "ImageObject", url: `${SITE_ORIGIN}/favicon.png` },
    },
    image: `${SITE_ORIGIN}/og-image.jpg`,
  };
}
