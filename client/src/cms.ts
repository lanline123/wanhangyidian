/* Site-content override layer (admin "全站内容编辑").
 *
 * The built-in content (content.ts / i18n.ts / translations.ts / bundled
 * images) is the default and is never rewritten. The admin editor saves one
 * override document to the database; the public site fetches it on load and
 * applies it here:
 *  - texts[lang][sourceKey] replaces a rendered string. sourceKey is the
 *    English source string (the Simplified-Chinese source for zh-Hans /
 *    zh-Hant), matching how bi()/tr()/pageCopy() already localize, so one
 *    mechanism covers page copy, products, cases, markets, empowerment and
 *    every inline tr() string in all 25 languages.
 *  - images[slot] replaces a bundled image; slot is the asset file stem
 *    (e.g. "vehicle-pack"), stable across builds/deploys. Values are data
 *    URLs (uploaded + compressed in the admin) or https URLs.
 *  - collections[name] = { hidden: string[], order: string[] } for
 *    products / cases / areas / markets (keyed by product id, case/area/
 *    market English name).
 *  - custom[name] = admin-added items appended to those collections.
 *  - settings[key] = brand/contact strings (email, phone, slogan, ...).
 * An empty document renders the site exactly as built. */

export interface CmsCustomProduct {
  id: string; name: string; tagline: string; headline: string;
  category: string; image: string;
}
export interface CmsCustomCase {
  title: string; scale: string; config: string; logic: string; image: string;
}
export interface CmsCustomArea { title: string; text: string; image: string }
export interface CmsCustomMarket { name: string; region: string; image: string }

/** Admin-added home page module (title/body/image/optional page link). */
export interface CmsCustomModule {
  id: string; title: string; body: string; image: string;
  linkLabel: string; linkPage: string;
}

export interface CmsDoc {
  texts?: Record<string, Record<string, string>>;
  images?: Record<string, string>;
  settings?: Record<string, string>;
  collections?: Record<string, { hidden?: string[]; order?: string[] }>;
  custom?: {
    products?: CmsCustomProduct[];
    cases?: CmsCustomCase[];
    areas?: CmsCustomArea[];
    markets?: CmsCustomMarket[];
  };
  /** Home page module arrangement: `order` lists module keys (built-in
   *  keys below plus `custom:<id>`), `hidden` removes built-ins from the
   *  page (restorable), `custom` holds admin-added modules. */
  homeModules?: {
    order?: string[];
    hidden?: string[];
    custom?: CmsCustomModule[];
  };
}

/** Built-in home page modules, in default order. */
export const HOME_MODULES: { key: string; zh: string; en: string }[] = [
  { key: "hero", zh: "顶部轮播", en: "Hero slides" },
  { key: "business", zh: "业务方向", en: "Business lines" },
  { key: "products", zh: "主要产品", en: "Main products" },
  { key: "applications", zh: "应用场景", en: "Applications" },
  { key: "empowerment", zh: "技术赋能宽卡", en: "Technology empowerment card" },
  { key: "process", zh: "定制流程（深色板块）", en: "Custom process (dark band)" },
  { key: "cases", zh: "案例", en: "Cases" },
  { key: "faq", zh: "常见问题", en: "FAQ" },
  { key: "cta", zh: "询价引导", en: "Quote call-to-action" },
];

/** Effective home module order + hidden set + custom modules from a doc
 *  (defaults to the built-in order with nothing hidden). Unknown keys are
 *  dropped; built-ins missing from `order` keep their relative place at
 *  the end so a stale doc can never lose a section. */
export function homeModuleLayout(source?: CmsDoc): {
  order: string[]; hidden: Set<string>; custom: CmsCustomModule[];
} {
  const layout = (source ?? doc).homeModules ?? {};
  const custom = Array.isArray(layout.custom) ? layout.custom : [];
  const valid = new Set([
    ...HOME_MODULES.map((m) => m.key),
    ...custom.map((m) => `custom:${m.id}`),
  ]);
  const order = (layout.order ?? []).filter((k) => valid.has(k));
  for (const m of HOME_MODULES) if (!order.includes(m.key)) order.push(m.key);
  for (const m of custom) {
    const key = `custom:${m.id}`;
    if (!order.includes(key)) order.push(key);
  }
  return { order, hidden: new Set(layout.hidden ?? []), custom };
}

let doc: CmsDoc = {};
let version = 0;

export function setCmsDoc(next: CmsDoc): void {
  doc = next && typeof next === "object" ? next : {};
  version += 1;
}
export function cmsVersion(): number { return version; }
export function getCmsDoc(): CmsDoc { return doc; }

export function parseCmsDoc(raw: string | undefined | null): CmsDoc {
  if (!raw) return {};
  try {
    const parsed = JSON.parse(raw) as unknown;
    return parsed && typeof parsed === "object" && !Array.isArray(parsed)
      ? (parsed as CmsDoc) : {};
  } catch { return {}; }
}

/** Override key for a bilingual string in a given language. */
export function cmsSourceKey(lang: string, en: string, zh: string): string {
  return lang === "zh-Hans" || lang === "zh-Hant" ? zh : en;
}

export function cmsText(lang: string, en: string, zh: string): string | undefined {
  const key = cmsSourceKey(lang, en, zh);
  const value = doc.texts?.[lang]?.[key];
  return typeof value === "string" && value.length > 0 ? value : undefined;
}

/** Plain (non-localized) rendered strings: spec values, headlines, scales.
 *  Keyed by the string itself, per language. */
export function cmsPlain(lang: string, value: string): string {
  const override = doc.texts?.[lang]?.[value];
  return typeof override === "string" && override.length > 0 ? override : value;
}

export function cmsSetting(key: string, fallback: string): string {
  const value = doc.settings?.[key];
  return typeof value === "string" && value.trim().length > 0 ? value : fallback;
}

/** Display form for a China phone/mobile number: always carries the +86
 *  country code ("+86 18168798052", "+86 552-7158818"), whether the stored
 *  admin value was saved bare, with a trunk 0, or already prefixed. */
export function formatCnPhone(value: string): string {
  const v = value.trim();
  if (!v) return v;
  if (v.startsWith("+")) return v.replace(/^\+86(?=\d)/, "+86 ");
  const rest = v.replace(/^86(?=1[3-9]\d{9}$)/, "").replace(/^0/, "");
  return `+86 ${rest}`;
}

/** tel: href matching formatCnPhone, derived from the same stored value. */
export function cnPhoneHref(value: string): string {
  let digits = value.replace(/\D/g, "");
  if (digits.startsWith("86") && digits.length > 11) digits = digits.slice(2);
  digits = digits.replace(/^0/, "");
  return `tel:+86${digits}`;
}

/** Asset file stem from a bundled URL: ".../vehicle-pack-a1b2c3d4.jpg" ->
 *  "vehicle-pack". Data/remote URLs pass through untouched. */
export function imageSlot(src: string): string {
  if (!src || src.startsWith("data:") || /^https?:\/\//.test(src)) return "";
  const base = src.split("/").pop() ?? "";
  return base.replace(/\.[a-z0-9]+$/i, "").replace(/-[a-z0-9]{8}$/i, "");
}

export function cmsImg(src: string | undefined): string {
  if (!src) return "";
  const slot = imageSlot(src);
  const override = slot ? doc.images?.[slot] : undefined;
  return typeof override === "string" && override.length > 0 ? override : src;
}

export function cmsHidden(collection: string): Set<string> {
  return new Set(doc.collections?.[collection]?.hidden ?? []);
}

/** Apply hidden + order to a base collection. Items not named in `order`
 *  keep their relative position after the ordered ones. */
export function cmsCollection<T>(collection: string, items: T[], keyOf: (item: T) => string): T[] {
  const hidden = cmsHidden(collection);
  const visible = items.filter((item) => !hidden.has(keyOf(item)));
  const order = doc.collections?.[collection]?.order ?? [];
  if (order.length === 0) return visible;
  const rank = new Map(order.map((key, i) => [key, i]));
  return [...visible].sort((a, b) =>
    (rank.get(keyOf(a)) ?? Number.MAX_SAFE_INTEGER) -
    (rank.get(keyOf(b)) ?? Number.MAX_SAFE_INTEGER));
}

export function cmsCustom(): NonNullable<CmsDoc["custom"]> {
  return doc.custom ?? {};
}
