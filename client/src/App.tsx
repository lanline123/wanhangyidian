import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type FormEvent, type MouseEvent as ReactMouseEvent, type ReactNode } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, type ApiResponse } from "./api";
import { actionFields } from "@hatch/space-sdk/fields" with { type: "macro" };
import type { Actions } from "../../server/src/actions";
import {
LANGS, STRINGS, isLangCode, langFromBrowserTag, langFromCountry, langMeta,
type LangCode, type Strings,
} from "./i18n";
import {
AREAS, BRAND, BRAND_CN, CASES, CATEGORIES, addressLine, companyName,
CONTACT_EMAIL, CONTACT_PHONE, PRODUCTS, PRODUCT_SEO_META, SCENARIO_SEO_META, SLOGAN, bi, pageCopy, tr,
type Area, type BiText, type CaseStudy, type CatKey, type PageCopy, type Product, type SpecTable,
} from "./content";
import { applySeo, articleLd, breadcrumbLd, faqLd, itemListLd, webPageLd } from "./seo";
import { PRODUCT_GEO, GEO_FEATURED_ORDER, GEO_GUIDANCE, geoSegment } from "./geo";
import { cmsCollection, cmsCustom, cmsHidden, cmsImg, cmsPlain, cmsSetting, cmsText, cnPhoneHref, formatCnPhone, homeModuleLayout, parseCmsDoc, setCmsDoc, type CmsCustomModule } from "./cms";
import { AdminContent, ADMIN_CONTENT_MODULES, type AdminModuleKey } from "./AdminContent";
import solutionCompositionImg from "./assets/solutions/solution-composition.webp";
import testingLabImg from "./assets/testing-lab.webp";
import logoImg from "./assets/logo.png";
import logoWhiteImg from "./assets/logo-white.png";
import factoryBuildingImg from "./assets/about/factory-building-new.webp";
import missionBackgroundImg from "./assets/about/mission-background.webp";
import processCellTestImg from "./assets/about/process-cell-test.webp";
import processStackingImg from "./assets/about/process-stacking.webp";
import processScanningImg from "./assets/about/process-scanning.webp";
import processCleaningImg from "./assets/about/process-cleaning.webp";
import processLiftingImg from "./assets/about/process-lifting.webp";
import processLaserImg from "./assets/about/process-laser-welding.webp";
import processInsulationImg from "./assets/about/process-insulation.webp";
import processChargeImg from "./assets/about/process-charge-test.webp";
import certIatfImg from "./assets/about/certificate-iatf.webp";
import certIso9001Img from "./assets/about/certificate-1.webp";
import certIso14001Img from "./assets/about/certificate-2.webp";
import certIso45001Img from "./assets/about/certificate-3.webp";
import heroVehicleImg from "./assets/hero/slide-vehicle-pack.webp";
import heroCiEssImg from "./assets/hero/slide-ci-ess.webp";
import heroResidentialImg from "./assets/hero/slide-residential-ess.webp";
import heroPortableImg from "./assets/hero/slide-portable-storage.webp";
import portableSceneCampImg from "./assets/portable/scene-camp-night.webp";
import portableSceneOffroadImg from "./assets/portable/scene-offroad.webp";
import portableSceneLivestreamImg from "./assets/portable/scene-livestream.webp";
import portableSceneFishingImg from "./assets/portable/scene-fishing.webp";
import portableSceneSurveyImg from "./assets/portable/scene-survey.webp";
import portableSceneMarketImg from "./assets/portable/scene-market.webp";
import portableScenePhotoImg from "./assets/portable/scene-photo.webp";
import portableSceneRescueImg from "./assets/portable/scene-rescue.webp";
import portableSceneSnowImg from "./assets/portable/scene-snow.webp";
import sectionPowerImg from "./assets/home/section-power-battery.webp";
import sectionStorageImg from "./assets/home/section-energy-storage.webp";
import sectionMainProductsImg from "./assets/home/section-main-products.webp";
import sectionApplicationsImg from "./assets/home/section-applications.webp";
import productVehicleImg from "./assets/home/product-vehicle.webp";
import productTractorImg from "./assets/home/product-tractor.webp";
import productCiStorageImg from "./assets/home/product-ci-storage.webp";
import applicationAgricultureImg from "./assets/home/application-agriculture.webp";
import applicationLogisticsImg from "./assets/home/application-logistics.webp";
import applicationMowerImg from "./assets/home/application-mower.webp";
import applicationSpecialImg from "./assets/home/application-special.webp";
import homeResidentialSolarImg from "./assets/hero/slide-residential-solar.webp";
import headerBatteryPackImg from "./assets/headers/header-battery-pack.webp";
import headerResourcesImg from "./assets/headers/header-resources-home-storage.webp";
import headerContactImg from "./assets/headers/header-contact.webp";
import leichiReachLogoImg from "./assets/partners/leichi-reach.webp";
import headerProductsImg from "./assets/headers/header-products-new.webp";
import headerSolutionsImg from "./assets/headers/header-solutions-new.webp";
import headerManufacturingImg from "./assets/headers/header-manufacturing-new.webp";
import headerCasesImg from "./assets/headers/header-cases-new.webp";
import headerEmpowermentImg from "./assets/headers/header-empowerment.webp";
import empowermentLocalImg from "./assets/home/empowerment-local.webp";
import empowermentModernFactoryImg from "./assets/home/empowerment-modern-factory.webp";
import marketTanzaniaImg from "./assets/markets/tanzania.webp";
import marketZambiaImg from "./assets/markets/zambia.webp";
import marketGhanaImg from "./assets/markets/ghana.webp";
import marketNigeriaImg from "./assets/markets/nigeria.webp";
import marketKenyaImg from "./assets/markets/kenya.webp";
import marketBangladeshImg from "./assets/markets/bangladesh.webp";
import marketIndonesiaImg from "./assets/markets/indonesia.webp";
import marketVietnamImg from "./assets/markets/vietnam.webp";
import marketMexicoImg from "./assets/markets/mexico.webp";
import milestoneSurveyImg from "./assets/empowerment/milestone-survey.webp";
import milestoneBuildImg from "./assets/empowerment/milestone-build.webp";
import milestoneInstallImg from "./assets/empowerment/milestone-install.webp";
import milestoneProductionImg from "./assets/empowerment/milestone-production.webp";
import partnerEmobilityImg from "./assets/empowerment/partner-emobility.webp";
import partnerSolarImg from "./assets/empowerment/partner-solar.webp";
import partnerProjectsImg from "./assets/empowerment/partner-projects.webp";
import cellsCloseupImg from "./assets/cells-closeup.webp";
import factoryFloorImg from "./assets/factory.webp";
import rdTestLabImg from "./assets/rd-test-equipment.webp";
import caseEssCabinetsImg from "./assets/cases/ess-cabinets.webp";
import caseEssAerialImg from "./assets/cases/ess-aerial.webp";
import casePvStationImg from "./assets/cases/pv-charging-station.webp";
import caseHotelImg from "./assets/cases/hotel-ess.webp";
import homeAllInOneSceneImg from "./assets/products/home-5kwh-all-in-one-scene.webp";
import balconySolarImg from "./assets/applications/balcony-solar.webp";
import mobileConstructionSceneImg from "./assets/products/mobile-construction-scene.webp";

const FIELDS = actionFields<typeof Actions>();

/* Admin-customized collections: built-in items with hidden/order applied,
   plus admin-added custom items appended. Empty override doc = built-ins. */
function productsList(): Product[] {
  const custom = (cmsCustom().products ?? []).map((c): Product => ({
    id: c.id,
    category: (CATEGORIES as string[]).includes(c.category) ? c.category as CatKey : "catCommercial",
    name: { en: c.name, zh: c.name },
    tagline: { en: c.tagline, zh: c.tagline },
    headline: c.headline,
    image: { src: c.image || productVehicleImg, alt: { en: c.name, zh: c.name } },
    specTables: [],
  }));
  return [...cmsCollection("products", PRODUCTS, (item) => item.id), ...custom];
}
function casesList(): CaseStudy[] {
  const custom = (cmsCustom().cases ?? []).map((c): CaseStudy => ({
    title: { en: c.title, zh: c.title }, scale: c.scale,
    config: { en: c.config, zh: c.config }, logic: { en: c.logic, zh: c.logic },
    image: { src: c.image || empowermentLocalImg, alt: { en: c.title, zh: c.title } },
  }));
  return [...cmsCollection("cases", CASES, (item) => item.title.en), ...custom];
}
function areasList(): Area[] {
  const custom = (cmsCustom().areas ?? []).map((c): Area => ({
    title: { en: c.title, zh: c.title }, text: { en: c.text, zh: c.text },
    image: { src: c.image || empowermentLocalImg, alt: { en: c.title, zh: c.title } },
  }));
  return [...cmsCollection("areas", AREAS, (item) => item.title.en), ...custom];
}
/** UI strings with admin text overrides applied (keyed by source string). */
function applyStringOverrides(lang: LangCode): Strings {
  const base = STRINGS[lang];
  const en = STRINGS.en;
  const zh = STRINGS["zh-Hans"];
  const out = { ...base };
  (Object.keys(base) as (keyof Strings)[]).forEach((key) => {
    const override = cmsText(lang, en[key], zh[key]);
    if (override !== undefined) out[key] = override;
  });
  return out;
}

type Article = ApiResponse<typeof api, "listArticles">["articles"][number];
type Inquiry = ApiResponse<typeof api, "listInquiries">["inquiries"][number];
type Page = "home" | "about" | "products" | "solutions" | "manufacturing" | "empowerment" | "cases" | "resources" | "contact";
/* The four home hero slides each open a scenario page: pick the application
   scenario first, then the matched product. */
type ScenarioKey = "vehicle" | "commercial" | "residential" | "portable";
type View = { kind: Page } | { kind: "scenario"; id: ScenarioKey } | { kind: "product"; id: string } | { kind: "article"; id: number } | { kind: "admin" };

const PAGE_ROUTES: Page[] = ["home", "about", "products", "solutions", "manufacturing", "empowerment", "cases", "resources", "contact"];

/* Standalone deployment serves this same bundle from the site's own server
   (standalone/server.ts), which injects this marker into index.html. There
   the admin area lives at the real path /admin (http://your-site/admin)
   with username/password login; on Muse hosting the marker is absent,
   /admin is never pushed into the address bar, and the owner identity
   grants access via the #/admin hash route as before. */
declare global {
  interface Window { __UAP_STANDALONE__?: boolean }
}
const IS_STANDALONE = typeof window !== "undefined" && window.__UAP_STANDALONE__ === true;
const isAdminPath = () => /(?:^|\/)admin\/?$/.test(window.location.pathname);

/* Real crawlable paths (/products, /product/<id>, ...) are the public
   URLs Google indexes: the standalone deployment serves them directly
   and the client routes on the pathname there. Muse hosting embeds the
   app under a subpath it does not own, so it keeps hash routing; the
   canonical/hreflang URLs still point at the production paths.
   Legacy hash links (#/products) keep working on the standalone site:
   they are read once on load and replaced with the real path. */
function viewFromRoute(route: string): View {
  let decoded = route;
  try { decoded = decodeURIComponent(route); } catch { return { kind: "home" }; }
  const clean = decoded.replace(/^\/+|\/+$/g, "");
  if (!clean || clean === "home") return { kind: "home" };
  if (clean === "admin") return { kind: "admin" };
  const [kind, rawId] = clean.split("/");
  if (kind === "scenario" && (rawId === "vehicle" || rawId === "commercial" || rawId === "residential" || rawId === "portable")) {
    return { kind: "scenario", id: rawId };
  }
  if (kind === "product" && rawId) return { kind: "product", id: rawId };
  if (kind === "article" && rawId && /^\d+$/.test(rawId)) return { kind: "article", id: Number(rawId) };
  if (PAGE_ROUTES.includes(clean as Page)) return { kind: clean as Page };
  return { kind: "home" };
}
function viewFromUrl(): View {
  if (isAdminPath()) return { kind: "admin" };
  const hashRoute = window.location.hash.replace(/^#\/?/, "");
  if (IS_STANDALONE) {
    const pathRoute = window.location.pathname.replace(/^\/+/, "");
    if (pathRoute) return viewFromRoute(pathRoute);
    if (hashRoute) return viewFromRoute(hashRoute); // legacy shared hash link
    return { kind: "home" };
  }
  return viewFromRoute(hashRoute);
}
/** Production path for a view — also the canonical URL path. */
function pathFromView(view: View): string {
  if (view.kind === "home") return "/";
  if (view.kind === "scenario") return `/scenario/${view.id}`;
  if (view.kind === "product") return `/product/${encodeURIComponent(view.id)}`;
  if (view.kind === "article") return `/article/${view.id}`;
  return `/${view.kind}`;
}
function hashFromView(view: View): string {
  return `#${pathFromView(view)}`;
}
/* Language of the page being rendered, for building internal hrefs that
   keep a non-English visitor (and a crawler following hreflang) in the
   same language version. Set by useLanguage on every change. */
let hrefLang: LangCode = "en";
function hrefForView(view: View): string {
  if (!IS_STANDALONE) return hashFromView(view);
  const path = pathFromView(view);
  return hrefLang === "en" ? path : `${path}?lang=${hrefLang}`;
}
const pageHref = (p: Page) => hrefForView({ kind: p });
const productHref = (id: string) => hrefForView({ kind: "product", id });
const scenarioHref = (id: ScenarioKey) => hrefForView({ kind: "scenario", id });
const articleHref = (id: number) => hrefForView({ kind: "article", id });
/* Internal links are real <a href> (crawlable, open-in-new-tab works);
   a plain left click is intercepted for SPA navigation. */
function spaNav(e: ReactMouseEvent, go: () => void) {
  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  e.preventDefault();
  go();
}

const LANG_STORAGE_KEY = "uap-lang";
const LEGACY_LANG_STORAGE_KEY = "voltpack-lang"; // pre-brand-rename key, read once for migration

/* ---------- language detection: manual > IP country > browser > English ----------
   A manually chosen language persists in localStorage and always wins.
   Otherwise the visitor's IP country (api.country.is, country code only —
   the IP itself is never stored) picks the language via COUNTRY_LANG.
   The browser language shows provisionally while the lookup runs and
   remains the fallback if the lookup fails or the country is unmapped. */
function useLanguage() {
  const [lang, setLangState] = useState<LangCode>(() => {
    // ?lang=<code> is the crawlable language URL (hreflang alternates,
    // shared links): it wins over saved preference and IP detection so
    // the rendered language always matches the URL. It is not persisted
    // as the visitor's own preference.
    try {
      const fromUrl = new URLSearchParams(window.location.search).get("lang");
      if (isLangCode(fromUrl)) return fromUrl;
    } catch { /* ignore */ }
    try {
      const saved = localStorage.getItem(LANG_STORAGE_KEY) ?? localStorage.getItem(LEGACY_LANG_STORAGE_KEY);
      if (isLangCode(saved)) return saved;
    } catch { /* storage unavailable */ }
    return "en";
  });
  const manualRef = useRef(false);
  /* IP country code for targeted-push ordering (geo.ts). ?geo=<CC>
     previews a market segment; it never changes language or URL. */
  const [country, setCountry] = useState<string | null>(() => {
    try {
      const preview = new URLSearchParams(window.location.search).get("geo");
      if (preview && /^[A-Za-z]{2}$/.test(preview)) return preview.toUpperCase();
    } catch { /* ignore */ }
    return null;
  });
  useEffect(() => {
    let manual = false;
    try {
      if (isLangCode(new URLSearchParams(window.location.search).get("lang"))) manual = true;
    } catch { /* ignore */ }
    try {
      if (isLangCode(localStorage.getItem(LANG_STORAGE_KEY)) || isLangCode(localStorage.getItem(LEGACY_LANG_STORAGE_KEY))) manual = true;
    } catch { /* ignore */ }
    manualRef.current = manual;
    if (!manual) {
      // Provisional: browser language, until the IP-country result lands.
      for (const tag of navigator.languages ?? [navigator.language]) {
        const hit = langFromBrowserTag(tag);
        if (hit) { if (!manualRef.current) setLangState(hit); break; }
      }
    }
    // Country lookup always runs (targeted push needs it even when the
    // language was chosen manually); it only sets the language when the
    // visitor has not chosen one — manual language always wins.
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 2500);
    fetch("https://api.country.is/", { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { country?: string } | null) => {
        if (data?.country) {
          setCountry((prev) => prev ?? data.country!.toUpperCase());
        }
        const hit = langFromCountry(data?.country);
        if (hit && !manualRef.current) setLangState(hit);
      })
      .catch(() => { /* lookup unavailable: browser language / English stands */ })
      .finally(() => clearTimeout(timer));
    return () => { clearTimeout(timer); controller.abort(); };
  }, []);
  const setLang = (code: LangCode) => {
    manualRef.current = true;
    setLangState(code);
    try { localStorage.setItem(LANG_STORAGE_KEY, code); } catch { /* ignore */ }
  };
  hrefLang = lang;
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = langMeta(lang).dir;
  }, [lang]);
  return { lang, setLang, t: STRINGS[lang], country };
}

/* ---------- small building blocks ---------- */
/* Content renders visible immediately. The previous scroll-reveal fade
   (opacity 0 until IntersectionObserver fired, staggered delays) left
   whole sections blank or washed-out while scrolling — on phones the
   contact page could open as an empty dark screen. `delay` is accepted
   for call-site compatibility and ignored. */
function Reveal({ children, className = "" }: { children: ReactNode; className?: string; delay?: number }) {
  return <div className={className}>{children}</div>;
}

const I = {
  bolt: <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden="true"><path d="M13 2 4.5 13.5H11L9.5 22 19 10h-6.5L13 2z" /></svg>,
  globe: <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c2.5 2.6 3.8 5.7 3.8 9S14.5 18.4 12 21c-2.5-2.6-3.8-5.7-3.8-9S9.5 5.6 12 3z" /></svg>,
  menu: <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" strokeLinecap="round" /></svg>,
  x: <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" /></svg>,
  arrow: <svg viewBox="0 0 24 24" className="h-4 w-4 rtl:-scale-x-100" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true"><path d="M4 12h15m-6-7 7 7-7 7" strokeLinecap="round" strokeLinejoin="round" /></svg>,
  check: <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true"><path d="m4.5 12.5 5 5 10-11" strokeLinecap="round" strokeLinejoin="round" /></svg>,
  chev: <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true"><path d="m6 9 6 6 6-6" strokeLinecap="round" strokeLinejoin="round" /></svg>,
  search: <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" strokeLinecap="round" /></svg>,
};

function SectionHead({ title, dark = false }: { index?: string; kicker?: string; title: string; dark?: boolean }) {
  return (
    <Reveal>
      <h2 className={`font-display max-w-3xl text-2xl font-bold leading-[1.15] tracking-tight sm:text-[32px] ${dark ? "text-white" : "text-[var(--text)]"}`}>{title}</h2>
    </Reveal>
  );
}

/* Inner-page head: the wide storage / battery-pack photo IS the header
   background (title and subtitle overlaid on it, never a separate image
   below the title). ONE fixed height on every inner page
   (300px phone / 360px sm / 400px lg) regardless of title/subtitle
   length, object-cover with a per-page focal point so the subject is
   never distorted, and a dark scrim strongest behind the copy side.
   Title is one line; subtitle is one line from sm up with its font size
   scaled to the estimated text width (CJK = 1em, Latin ≈ 0.52em) so it
   never wraps or overflows — on phones it may wrap to two lines. */
function textEm(s: string) {
  let em = 0;
  for (const ch of s) em += /[\u1100-\u11ff\u2e80-\ua4cf\uac00-\ud7a3\uf900-\ufaff\ufe30-\ufe4f\uff00-\uff60]/.test(ch) ? 1 : 0.52;
  return Math.max(em, 1);
}
function PageHead({ title, sub, image }: {
  title: string; sub?: string;
  image?: { src: string; alt: string; focal: string };
}) {
  const titleEm = textEm(title);
  const subEm = sub ? textEm(sub) : 1;
  return (
    <section className="page-head relative isolate flex h-[300px] items-center overflow-hidden bg-[var(--ink)] text-white sm:h-[360px] lg:h-[400px]">
      {image ? (
        <img src={cmsImg(image.src)} alt={image.alt} loading="eager" fetchPriority="high" decoding="async"
          className={`absolute inset-0 h-full w-full object-cover ${image.focal}`} />
      ) : (
        <div className="absolute inset-0 bg-gradient-to-br from-[#081630] via-[#0d2650] to-[#17457f]" aria-hidden="true" />
      )}
      <div className="absolute inset-0 bg-[#06142c]/45 sm:bg-[#06142c]/20" aria-hidden="true" />
      <div className="absolute inset-0 bg-gradient-to-r from-[#06142c]/90 via-[#06142c]/60 to-[#06142c]/15 rtl:bg-gradient-to-l" aria-hidden="true" />
      <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#06142c]/55 to-transparent" aria-hidden="true" />
      {/* Fixed title box + fixed subtitle slot on every page (the slot is
          reserved even with no subtitle, e.g. Contact), so the title
          baseline sits at the exact same height on all six inner pages
          regardless of title length, subtitle length or phone wrapping.
          Measured: head 300/360/400px, title 46px/1.12 in Chinese,
          title-box top 87px phone / 147px desktop on every page. */}
      <div className="relative mx-auto w-full max-w-7xl px-4 sm:px-6">
        <h1 className="font-display flex h-[58px] items-end whitespace-nowrap font-bold leading-[1.12] tracking-tight [text-shadow:0_2px_18px_rgba(3,12,28,0.45)]"
          style={{ fontSize: `clamp(26px, min(46px, ${(880 / titleEm).toFixed(1)}px, calc((100vw - 32px) / ${titleEm.toFixed(1)})), 46px)` }}>{title}</h1>
        <p aria-hidden={!sub || undefined}
          className="mt-4 h-[52px] leading-relaxed text-white/90 [text-shadow:0_1px_12px_rgba(3,12,28,0.6)] sm:mt-5 sm:h-7 sm:whitespace-nowrap"
          style={{ fontSize: `clamp(13px, min(17px, ${(900 / subEm).toFixed(1)}px, calc((100vw - 32px) / ${subEm.toFixed(1)})), 17px)` }}>{sub ?? ""}</p>
      </div>
    </section>
  );
}

/* Visible breadcrumb trail; mirrors the BreadcrumbList JSON-LD. */
function Breadcrumb({ lang, items }: {
  lang: LangCode;
  items: { label: string; href?: string; onClick?: () => void }[];
}) {
  return (
    <nav aria-label={tr(lang, "Breadcrumb", "面包屑导航")}>
      <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm font-semibold text-[var(--dim)]">
        {items.map((item, i) => (
          <li key={`${item.label}-${i}`} className="flex items-center gap-2">
            {i > 0 && <span aria-hidden="true" className="text-[var(--border)]">/</span>}
            {item.href && item.onClick ? (
              <a href={item.href} onClick={(e) => spaNav(e, item.onClick as () => void)}
                className="transition hover:text-[#1b4b96]">{item.label}</a>
            ) : (
              <span aria-current="page" className="text-[#1b4b96]">{item.label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

/* ---------- header + language picker ---------- */
function LanguagePicker({ lang, setLang, t }: { lang: LangCode; setLang: (c: LangCode) => void; t: Strings }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const boxRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => { if (!boxRef.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [open]);
  const list = LANGS.filter((l) =>
    `${l.native} ${l.english} ${l.code}`.toLowerCase().includes(query.trim().toLowerCase()));
  return (
    <div ref={boxRef} className="relative">
      <button type="button" aria-label={t.language} aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-1.5 rounded-[6px] border border-[var(--border)] bg-white px-3 py-2 text-sm font-semibold text-[var(--text)] transition hover:border-[var(--ink)]/40">
        {I.globe}<span className="max-w-24 truncate">{langMeta(lang).native}</span>{I.chev}
      </button>
      {open && (
        <div className="absolute end-0 top-full z-50 mt-2 w-72 overflow-hidden rounded-[6px] border border-[var(--border)] bg-white">
          <label className="flex items-center gap-2 px-3 py-2.5 text-[var(--dim)]">
            {I.search}
            <input aria-label={t.language} value={query} onChange={(e) => setQuery(e.target.value)}
              placeholder={t.language} className="w-full bg-transparent text-sm text-[var(--text)] outline-none" />
          </label>
          <ul className="max-h-80 overflow-y-auto py-1" role="listbox" aria-label={t.language}>
            {list.map((l) => (
              <li key={l.code}>
                <button type="button" role="option" aria-selected={l.code === lang}
                  onClick={() => { setLang(l.code); setOpen(false); setQuery(""); }}
                  className={`flex w-full items-center justify-between px-4 py-2.5 text-start text-sm transition hover:bg-[#f0f3f8] ${l.code === lang ? "font-bold text-[#1b4b96]" : "text-[var(--text)]"}`}>
                  <span>{l.native}</span>
                  <span className="text-xs text-[var(--dim)]">{l.english}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

function Header({ t, lang, setLang, page, go }: {
  t: Strings; lang: LangCode; setLang: (c: LangCode) => void; page: Page | "other"; go: (p: Page) => void;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  const nav: [string, Page][] = [
    [t.about, "about"], [t.products, "products"], [t.solutions, "solutions"],
    [t.manufacturing, "manufacturing"], [tr(lang, "Technology Empowerment", "技术赋能"), "empowerment"],
    [t.cases, "cases"], [t.resources, "resources"], [t.contact, "contact"],
  ];
  const goPage = (p: Page) => { setMenuOpen(false); go(p); };
  return (
    <header className={`sticky top-0 z-40 border-b bg-white pt-safe transition ${scrolled ? "border-[var(--border)]" : "border-transparent"}`}>
      <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3 sm:px-6">
        <a href={pageHref("home")} onClick={(e) => spaNav(e, () => goPage("home"))}  aria-label={`${BRAND} ${BRAND_CN} — ${t.home}`} className="shrink-0">
          <img src={cmsImg(logoImg)} alt={`${BRAND} ${BRAND_CN} logo`} className="h-10 w-auto sm:h-11" />
        </a>
        <nav className="ms-4 hidden flex-1 items-center gap-4 xl:flex" aria-label={tr(lang, "Primary", "主导航")}>
          {nav.map(([label, p]) => (
            <a href={pageHref(p)} onClick={(e) => spaNav(e, () => goPage(p))} key={p}  aria-current={page === p ? "page" : undefined}
              className={`relative inline-block py-1 text-sm font-semibold transition hover:text-[#1b4b96] ${page === p ? "text-[#1b4b96]" : "text-[var(--text)]/80"}`}>
              {label}
              {page === p && <span className="absolute inset-x-0 -bottom-0.5 h-0.5 rounded-[6px] bg-[var(--volt)]" aria-hidden="true" />}
            </a>
          ))}
        </nav>
        <div className="ms-auto flex items-center gap-2 xl:ms-0">
          <LanguagePicker lang={lang} setLang={setLang} t={t} />
          <a href={pageHref("contact")} onClick={(e) => spaNav(e, () => goPage("contact"))} 
            className="hidden rounded-[6px] bg-[var(--ink)] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#1b4b96] sm:block">
            {t.getQuote}
          </a>
          <button type="button" aria-label={menuOpen ? t.close : t.menu} aria-expanded={menuOpen}
            onClick={() => setMenuOpen((v) => !v)}
            className="grid h-10 w-10 place-items-center rounded-[6px] border border-[var(--border)] bg-white xl:hidden">
            {menuOpen ? I.x : I.menu}
          </button>
        </div>
      </div>
      {menuOpen && (
        <nav className="bg-white px-4 pb-5 pt-2 xl:hidden" aria-label={tr(lang, "Mobile", "移动端导航")}>
          {([[t.home, "home"], ...nav] as [string, Page][]).map(([label, p]) => (
            <a href={pageHref(p)} onClick={(e) => spaNav(e, () => goPage(p))} key={p}  aria-current={page === p ? "page" : undefined}
              className={`flex w-full items-center justify-between py-3.5 text-start text-base font-semibold ${page === p ? "text-[#1b4b96]" : ""}`}>
              {label}
            </a>
          ))}
          <a href={pageHref("contact")} onClick={(e) => spaNav(e, () => goPage("contact"))} 
            className="mt-4 w-full rounded-[6px] bg-[var(--ink)] py-3.5 text-base font-bold text-white">
            {t.getQuote}
          </a>
        </nav>
      )}
    </header>
  );
}

/* ---------- product card (shared by home / products / related):
   image, name, one spec line; the whole card opens the detail page ---------- */
function ProductCard({ lang, product, open, compact = false }: {
  t: Strings; lang: LangCode; product: Product; open: (id: string) => void; compact?: boolean;
}) {
  const name = bi(product.name, lang);
  return (
    <a href={productHref(product.id)} onClick={(e) => spaNav(e, () => open(product.id))}  aria-label={name}
      className="product-card group flex h-full w-full flex-col text-start">
      <span className="relative block h-64 w-full shrink-0 overflow-hidden rounded-[6px] bg-white sm:h-72">
        <img src={cmsImg(product.image.src)} alt={bi(product.image.alt, lang)} loading="lazy" decoding="async"
          className="absolute inset-0 h-full w-full object-contain p-3" />
      </span>
      <span className="block px-1 pt-5">
        <span className={`font-display block font-bold leading-snug tracking-tight transition group-hover:text-[#1b4b96] ${compact ? "text-xl" : "text-xl"}`}>{name}</span>
        <span className="tnum font-display mt-2 block text-base font-bold text-[#1b4b96]">{cmsPlain(lang, product.headline)}</span>
        {!compact && <span className="mt-2.5 block text-sm leading-relaxed text-[var(--dim)]">{bi(product.tagline, lang)}</span>}
      </span>
    </a>
  );
}

/* ---------- specification table: V / Ah / kWh in separate columns or rows ---------- */
function SpecTableView({ table, lang }: { table: SpecTable; lang: LangCode }) {
  const cell = (c: string | BiText) => (typeof c === "string" ? cmsPlain(lang, c) : bi(c, lang));
  const wide = table.columns.length > 2;
  return (
    <div className="mt-8 first:mt-0">
      {table.title && (
        <h3 className="font-display mb-3 text-lg font-bold tracking-tight">{bi(table.title, lang)}</h3>
      )}
      <div className="overflow-x-auto rounded-[6px] border border-[var(--border)] bg-white">
        <table className={`w-full border-collapse text-start text-sm sm:text-base ${wide ? "min-w-[640px]" : "min-w-[420px]"}`}>
          <thead>
            <tr className="bg-[var(--ink)] text-white">
              {table.columns.map((col, i) => (
                <th key={col.en} scope="col"
                  className={`px-5 py-3.5 text-start font-bold ${!wide && i === 0 ? "w-2/5" : ""}`}>
                  {bi(col, lang)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {table.rows.map((row, i) => (
              <tr key={i} className={i % 2 ? "bg-[#f4f6f9]" : "bg-white"}>
                {row.map((c, j) => (
                  <td key={j}
                    className={`tnum border-t border-[var(--border)] px-5 py-3.5 ${j === 0 ? "font-bold" : "font-semibold text-[#24344d]"}`}>
                    {cell(c)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ---------- quote CTA band (home + about): title + supporting line + button.
   Light band so it reads as its own module above the dark footer.
   Email / phone / address appear once, in the footer (and in full on Contact). ---------- */
function QuoteCta({ t, copy, go }: { t: Strings; copy: PageCopy; go: (p: Page) => void }) {
  return (
    <section className="bg-[#e8eef6] py-14 text-[var(--ink)] sm:py-16">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-10 gap-y-7 px-4 sm:px-6">
        <div className="max-w-2xl">
          <h2 className="font-display text-2xl font-bold tracking-tight sm:text-[32px]">{copy.homeCtaTitle}</h2>
          <p className="mt-3 text-base leading-relaxed text-[#3d4f6b]">{copy.homeCtaText}</p>
        </div>
        <a href={pageHref("contact")} onClick={(e) => spaNav(e, () => go("contact"))} 
          className="inline-flex shrink-0 items-center gap-2 rounded-[6px] bg-[var(--ink)] px-8 py-4 text-base font-bold text-white transition hover:bg-[#1b4b96]">
          {t.getQuote}
        </a>
      </div>
    </section>
  );
}

/* ---------- home hero slideshow: fixed-height frame (560/600/640px), images object-cover
   so slide switches never change the height; overlay is title + subtitle + quote only ---------- */
const HOME_HERO_SLIDES: {
  scenario: ScenarioKey; image: string; alt: BiText; tab: BiText;
  title: BiText; subtitle: BiText;
  focalDesktop: string; focalMobile: string;
}[] = [
  { scenario: "vehicle", image: heroVehicleImg,
    alt: { en: "Electric vehicle charging beside a vehicle battery pack", zh: "电动车充电与车用动力电池包" },
    tab: { en: "Vehicle Power", zh: "车用动力" },
    title: { en: "Vehicle Power Battery Systems", zh: "车用动力电池系统" }, subtitle: { en: "Vehicle LFP battery packs designed around your platform, operating conditions and integration requirements.", zh: "围绕整车平台、运行工况与集成要求，提供车用磷酸铁锂电池 PACK 方案。" },
    focalDesktop: "60%", focalMobile: "74%" },
  { scenario: "commercial", image: heroCiEssImg,
    alt: { en: "Commercial and industrial energy storage cabinet at a solar-powered factory", zh: "工厂园区光伏与工商业储能柜" },
    tab: { en: "C&I Storage", zh: "工商业储能" },
    title: { en: "Storage solutions built for demanding sites", zh: "面向复杂工商业场景的储能方案" }, subtitle: { en: "Liquid-cooled storage systems and integrated battery solutions for commercial and industrial projects.", zh: "液冷储能系统及面向工商业项目的电池系统方案。" },
    focalDesktop: "62%", focalMobile: "82%" },
  { scenario: "residential", image: heroResidentialImg,
    alt: { en: "Wall-mounted residential battery beside a solar-roof home", zh: "别墅屋顶光伏与壁挂户用储能电池" },
    tab: { en: "Residential Storage", zh: "户用储能" },
    title: { en: "Reliable energy storage for the home", zh: "为家庭能源提供可靠储备" }, subtitle: { en: "Wall-mounted and floor-standing battery systems for residential solar and backup power.", zh: "壁挂与落地户用储能产品，适配户用光伏与家庭备电场景。" },
    focalDesktop: "64%", focalMobile: "86%" },
  { scenario: "portable", image: heroPortableImg,
    alt: { en: "Portable power station beside an off-road vehicle and tent in the mountains", zh: "山野营地越野车与帐篷旁的便携式储能电源" },
    tab: { en: "Portable Storage", zh: "便携式储能" },
    title: { en: "Portable Energy Storage, Power Anywhere", zh: "便携式储能，电力随行" }, subtitle: { en: "1 / 2 / 4.5 kWh all-in-one portable power stations — grab the handle or pull the trolley, plug in and go.", zh: "1 / 2 / 4.5 度电户外移动电源一体机——拎起把手或拉起拉杆，插上电就出发。" },
    focalDesktop: "72%", focalMobile: "78%" },
];
const HERO_SLIDE_MS = 6500;

/* One-line fit: measure the text at maxPx and shrink the font just enough to
   keep it on a single line; below minPx (long copy on a phone) allow wrapping
   instead of shrinking further. Re-fits on text change and container resize. */
function useOneLineFit(text: string, maxPx: number, minPx: number) {
  const ref = useRef<HTMLElement | null>(null);
  const [fit, setFit] = useState<{ fontSize: number; wrap: boolean }>({ fontSize: maxPx, wrap: false });
  const fitRef = useRef(fit);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => {
      el.style.whiteSpace = "nowrap";
      el.style.fontSize = `${maxPx}px`;
      const avail = el.clientWidth;
      const need = el.scrollWidth;
      let next: { fontSize: number; wrap: boolean };
      if (!avail || need <= avail) {
        next = { fontSize: maxPx, wrap: false };
      } else {
        const scaled = Math.floor(((maxPx * avail) / need) * 10) / 10;
        next = scaled >= minPx ? { fontSize: scaled, wrap: false } : { fontSize: minPx, wrap: true };
      }
      if (next.fontSize !== fitRef.current.fontSize || next.wrap !== fitRef.current.wrap) {
        fitRef.current = next;
        setFit(next);
      } else {
        el.style.fontSize = `${next.fontSize}px`;
        el.style.whiteSpace = next.wrap ? "normal" : "nowrap";
      }
    };
    measure();
    const parent = el.parentElement;
    if (!parent || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(parent);
    return () => observer.disconnect();
  }, [text, maxPx, minPx]);
  return { ref, style: { fontSize: `${fit.fontSize}px`, whiteSpace: fit.wrap ? "normal" : "nowrap" } as CSSProperties };
}

function HomeHero({ t, lang, go, openScenario }: { t: Strings; lang: LangCode; go: (p: Page) => void; openScenario: (key: ScenarioKey) => void }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const slide = HOME_HERO_SLIDES[index] ?? HOME_HERO_SLIDES[0];
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(media.matches);
    const onChange = (event: MediaQueryListEvent) => setReducedMotion(event.matches);
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);
  useEffect(() => {
    if (paused || reducedMotion) return;
    const timer = window.setInterval(() => setIndex((current) => (current + 1) % HOME_HERO_SLIDES.length), HERO_SLIDE_MS);
    return () => window.clearInterval(timer);
  }, [paused, reducedMotion, index]);
  const titleFit = useOneLineFit(slide ? bi(slide.title, lang) : "", 52, 22);
  const subtitleFit = useOneLineFit(slide ? bi(slide.subtitle, lang) : "", 18, 13);
  if (!slide) return null;
  return (
    <section className="relative isolate h-[560px] overflow-hidden bg-[var(--ink)] text-white sm:h-[600px] lg:h-[640px]" role="region"
      aria-roledescription="carousel" aria-label={tr(lang, "Universal Aerial Power battery solutions", "万航益电核心电池产品")}
      onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setPaused(false); }}>
      {HOME_HERO_SLIDES.map((item, i) => (
        <img key={item.scenario} src={cmsImg(item.image)} alt={i === index ? bi(item.alt, lang) : ""} aria-hidden={i !== index}
          fetchPriority={i === 0 ? "high" : "low"} loading={i === 0 ? "eager" : "lazy"} decoding="async"
          className="hero-slide-img pointer-events-none absolute inset-0 h-full w-full object-cover"
          style={{
            "--focal-desktop": item.focalDesktop, "--focal-mobile": item.focalMobile,
            opacity: i === index ? 1 : 0,
            transform: !reducedMotion && i === index ? "scale(1.06)" : "scale(1)",
            transformOrigin: `${item.focalDesktop} 55%`,
            transition: reducedMotion ? "none" : `opacity 1100ms ease, transform ${HERO_SLIDE_MS}ms linear`,
          } as CSSProperties} />
      ))}
      <div className="hero-scrim pointer-events-none absolute inset-0" aria-hidden="true" />
      <div className="relative mx-auto flex h-full max-w-7xl items-end px-4 pb-24 pt-16 sm:items-center sm:px-6 sm:pb-28">
        <div key={index} className="w-full max-w-4xl">
          <h1 ref={(el) => { titleFit.ref.current = el; }} style={titleFit.style} className="hero-text-in font-display font-bold leading-[1.15] tracking-tight [text-shadow:0_2px_24px_rgba(6,20,40,0.45)]">{bi(slide.title, lang)}</h1>
          <p ref={(el) => { subtitleFit.ref.current = el; }} style={{ ...subtitleFit.style, animationDelay: "120ms" }} className="hero-text-in mt-5 leading-8 text-white/85 [text-shadow:0_1px_16px_rgba(6,20,40,0.5)]">{bi(slide.subtitle, lang)}</p>
          <div className="hero-text-in mt-8 flex flex-wrap gap-3" style={{ animationDelay: "240ms" }}>
            <a href={pageHref("contact")} onClick={(e) => spaNav(e, () => go("contact"))}  className="rounded-md bg-white px-6 py-3.5 text-sm font-bold text-[var(--ink)] shadow-lg shadow-black/20 transition hover:bg-[#b8edf2]">{t.getQuote}</a>
            <a href={scenarioHref(slide.scenario)} onClick={(e) => spaNav(e, () => openScenario(slide.scenario))}  className="rounded-md border border-white/50 bg-[#061428]/25 px-6 py-3.5 text-sm font-bold text-white backdrop-blur-[2px] transition hover:border-white hover:bg-white/10">{tr(lang, "Explore by scenario", "按场景选产品")}</a>
          </div>
        </div>
      </div>
      <div className="absolute inset-x-0 bottom-0 z-20">
        <div className="mx-auto flex max-w-7xl px-4 pb-5 sm:px-6 sm:pb-7">
          <div className="flex items-end gap-3" role="group" aria-label={tr(lang, "Choose featured product", "选择首页主视觉")}>
            {HOME_HERO_SLIDES.map((item, i) => (
              <button key={item.scenario} type="button" onClick={() => setIndex(i)}
                aria-label={tr(lang, "Slide {n}: {name}", "第 {n} 张：{name}").replace("{n}", String(i + 1)).replace("{name}", bi(item.tab, lang))} aria-current={i === index}
                className="group flex min-h-11 items-end">
                <span className={"block h-[3px] overflow-hidden rounded-full transition-all " + (i === index ? "w-14 bg-white/30 sm:w-20" : "w-8 bg-white/30 group-hover:bg-white/50 sm:w-10")}>
                  {i === index && (
                    <span key={index} className="hero-progress block h-full w-full origin-left rounded-full bg-white"
                      style={{ animationDuration: `${HERO_SLIDE_MS}ms`, animationPlayState: paused || reducedMotion ? "paused" : "running" }} />
                  )}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function HomePage({ t, lang, copy, go, openProduct, openScenario, country }: { t: Strings; lang: LangCode; copy: PageCopy; go: (p: Page) => void; openProduct: (id: string) => void; openScenario: (key: ScenarioKey) => void; country: string | null }) {
  /* Targeted push: order + guidance only, admin can disable
     (site setting geoTargeting=off); default order is complete. */
  const segment = cmsSetting("geoTargeting", "on") === "off" ? "default" : geoSegment(country);
  const featuredIds = GEO_FEATURED_ORDER[segment];
  const featured = featuredIds.map((id) => productsList().find((p) => p.id === id)).filter((p): p is Product => Boolean(p));
  const homeCases = [CASES[1], CASES[3]].filter((c): c is CaseStudy => c !== undefined && !cmsHidden("cases").has(c.title.en));
  /* home product cards use scene imagery (generated from the original
     product photos) instead of the small catalogue cutouts, which stay on
     the Products page and detail pages */
  /* spec line keeps V · Ah · kWh as separate values, taken from each
     product's spec table (tractor Ah is not published in the source
     profile, so that card keeps its published V · kWh line) */
  const featuredScenes: Record<string, { image: string; alt: string; focal: string; spec: string }> = {
    "vehicle-lfp-pack": { image: productVehicleImg, focal: "object-[50%_55%]", spec: "76.8–332.8 V · 100–200 Ah · 8–34.6 kWh", alt: tr(lang, "Electric sedan and commercial van charging beside a vehicle battery PACK", "电动轿车、商用货车充电与车用动力电池 PACK") },
    "autonomous-tractor-battery": { image: productTractorImg, focal: "object-[45%_50%]", spec: "537.6 V · 123–369 kWh", alt: tr(lang, "Autonomous electric tractor and modular battery pack in a field", "田间的无人电动拖拉机与模块化电池包") },
    "residential-storage": { image: sectionMainProductsImg, focal: "object-[72%_55%]", spec: "51.2 V · 100–314 Ah · 5.12–16.076 kWh", alt: tr(lang, "Wall-mounted home storage and stacked battery modules beside a house", "别墅旁的壁挂户用储能与堆叠式电池模块") },
    "ess-261-liquid-cooled": { image: productCiStorageImg, focal: "object-[65%_50%]", spec: "702–936 V · 314 Ah · 261 kWh", alt: tr(lang, "Commercial and industrial storage cabinets beside factory solar panels", "工厂园区光伏旁的工商业储能柜") },
  };
  const homeAreaLinks = [
    { areaIndex: 0, productId: "autonomous-tractor-battery", image: applicationAgricultureImg, focal: "object-[50%_50%]", alt: tr(lang, "Autonomous electric tractor working in a field", "田间作业的无人电动拖拉机") },
    { areaIndex: 2, productId: "vehicle-lfp-pack", image: applicationLogisticsImg, focal: "object-[50%_50%]", alt: tr(lang, "Commercial logistics van charging in the city", "城市充电站充电的商用物流货车") },
    { areaIndex: 9, productId: "residential-storage", image: homeResidentialSolarImg, focal: "object-[35%_50%]", alt: tr(lang, "Rooftop solar home with wall-mounted storage batteries", "屋顶光伏住宅与壁挂户用储能") },
    { areaIndex: 8, productId: "pv-storage-charging-unit", image: sectionApplicationsImg, focal: "object-[50%_40%]", alt: tr(lang, "Aerial view of a solar plant and battery storage containers", "光伏电站与储能集装箱航拍") },
    { areaIndex: 1, productId: "laser-mower-battery", image: applicationMowerImg, focal: "object-[50%_50%]", alt: tr(lang, "Laser-guided mower vehicle on a manicured lawn", "草坪上的激光割草设备") },
    { areaIndex: 5, productId: "parking-start-battery", image: applicationSpecialImg, focal: "object-[50%_50%]", alt: tr(lang, "Golf cart on a landscaped grounds path", "园区道路上的高尔夫球车") },
  ];
  const sectionLink = (label: string, page: Page) => (
    <a href={pageHref(page)} onClick={(e) => spaNav(e, () => go(page))} className="inline-block shrink-0 text-sm font-bold text-[#1b4b96] transition hover:text-[var(--ink)]">{label}</a>
  );
  /* Home modules: built-in sections keyed for admin reorder / hide /
     custom-module insertion (see cms homeModuleLayout). */
  const sections: Record<string, ReactNode> = {
    hero: (
      <HomeHero t={t} lang={lang} go={go} openScenario={openScenario} />
    ),
    business: (
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20">
        <div className="max-w-2xl">
          <SectionHead index="01" kicker={tr(lang, "WHAT WE BUILD", "业务方向")} title={tr(lang, "Covering Power and Energy Storage with Integrated Solutions", "覆盖动力与储能，提供一体化解决方案")} />
        </div>
        <div className="mt-10 grid gap-10 md:grid-cols-2 md:gap-6 lg:gap-8">
          {[
            { image: sectionPowerImg, focal: "object-[50%_50%] md:object-[32%_50%]", alt: tr(lang, "Electric car, power battery PACK and electric tractor", "电动轿车、动力电池 PACK 与电动拖拉机"), title: tr(lang, "Power Battery PACK", "动力电池 PACK"), desc: tr(lang, "Power systems for vehicles, agricultural machinery, logistics fleets, low-speed vehicles and special equipment.", "车用、农机、物流车、低速车与特种设备动力系统。"), tags: [tr(lang, "Vehicle LFP PACK", "车用 LFP PACK"), tr(lang, "Agricultural", "农机电池"), tr(lang, "Industrial equipment", "工业设备电池")] },
            { image: sectionStorageImg, focal: "object-[72%_50%] md:object-[68%_50%]", alt: tr(lang, "Commercial and industrial energy storage cabinets beside a solar plant", "光伏电站旁的工商业储能柜"), title: tr(lang, "Energy Storage Systems", "储能电池系统"), desc: tr(lang, "Residential storage, C&I liquid-cooled systems, PV-storage-charging and mobile backup power.", "户用储能、工商业液冷储能、光储充及移动应急电源。"), tags: [tr(lang, "Residential", "户用储能"), tr(lang, "Commercial & industrial", "工商业储能"), tr(lang, "Mobile storage", "移动储能")] },
          ].map((line, i) => (
            <Reveal key={line.title} delay={i * 80}>
              <a href={pageHref("products")} onClick={(e) => spaNav(e, () => go("products"))}  aria-label={line.title} className="home-image-card group flex h-full w-full flex-col text-start">
                <span className="block overflow-hidden rounded-md bg-[#dbe7f4]">
                  <img src={cmsImg(line.image)} alt={line.alt} loading="lazy" className={`aspect-[16/10] w-full object-cover transition duration-700 group-hover:scale-[1.03] md:aspect-[2/1] ${line.focal}`} />
                </span>
                <span className="block pt-5">
                  <span className="block font-display text-xl font-bold tracking-tight text-[var(--ink)] transition group-hover:text-[#1b4b96] sm:text-2xl">{line.title}</span>
                  <span className="mt-2 block max-w-md text-sm leading-6 text-[var(--dim)]">{line.desc}</span>
                  <span className="mt-4 block text-[13px] font-semibold text-[#1b4b96]">{line.tags.join("  ·  ")}</span>
                </span>
              </a>
            </Reveal>
          ))}
        </div>
      </section>
    ),
    products: (
      <section className="bg-white py-16 sm:py-20" data-geo-segment={segment}>
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-5"><div className="min-w-64 flex-1"><SectionHead title={tr(lang, "Main Products", "主要产品")} /></div>{sectionLink(copy.viewAllProducts, "products")}</div>
          {segment !== "default" && (
            <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-lg border border-[var(--border)] bg-[#f4f7fb] px-5 py-4">
              <div className="min-w-64 flex-1">
                <p className="font-display text-base font-bold text-[var(--ink)]">{bi(GEO_GUIDANCE[segment].title, lang)}</p>
                <p className="mt-1 text-sm leading-6 text-[var(--dim)]">{bi(GEO_GUIDANCE[segment].text, lang)}</p>
                <p className="mt-1 text-sm text-[var(--dim)]">{tr(lang, "Business contacts", "业务联系人")}：{cmsSetting("contact1Name", "李经理")} · {cmsSetting("contact2Name", "孙经理")}</p>
              </div>
              <a href={pageHref("contact")} onClick={(e) => spaNav(e, () => go("contact"))}
                className="shrink-0 rounded-md bg-[var(--accent)] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#1b4b96]">
                {t.requestQuote}
              </a>
            </div>
          )}
          <div className="mt-10 grid gap-x-8 gap-y-12 md:grid-cols-2">
            {featured.map((product, i) => {
              const scene = featuredScenes[product.id];
              const name = bi(product.name, lang);
              return (
                <Reveal key={product.id} delay={(i % 2) * 80}>
                  <a href={productHref(product.id)} onClick={(e) => spaNav(e, () => openProduct(product.id))}  aria-label={name} className="home-image-card group flex h-full w-full flex-col text-start">
                    <span className="block overflow-hidden rounded-md bg-[#dbe7f4]">
                      <img src={cmsImg(scene?.image ?? product.image.src)} alt={scene?.alt ?? bi(product.image.alt, lang)} loading="lazy"
                        className={`aspect-[16/10] w-full object-cover transition duration-700 group-hover:scale-[1.03] ${scene?.focal ?? ""}`} />
                    </span>
                    <span className="block pt-5">
                      <span className="block font-display text-xl font-bold tracking-tight text-[var(--ink)] transition group-hover:text-[#1b4b96] sm:text-2xl">{name}</span>
                      <span className="tnum mt-2 block font-display text-base font-bold text-[#1b4b96]">{cmsPlain(lang, scene?.spec ?? product.headline)}</span>
                      <span className="mt-2 block max-w-md text-sm leading-6 text-[var(--dim)]">{bi(product.tagline, lang)}</span>
                    </span>
                  </a>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>
    ),
    applications: (
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20">
        <div className="flex flex-wrap items-end justify-between gap-5"><div className="min-w-64 flex-1"><SectionHead title={tr(lang, "Professional Battery Solutions Matched to Your Application", "根据应用场景，匹配专业电池解决方案")} /></div>{sectionLink(copy.viewAllApplications, "solutions")}</div>
        <div className="mt-10 grid gap-x-8 gap-y-12 sm:grid-cols-2 xl:grid-cols-3">
          {homeAreaLinks.map(({ areaIndex, productId, image, focal, alt }, i) => {
            const area = AREAS[areaIndex]; const product = PRODUCTS.find((p) => p.id === productId);
            if (!area || !product) return null;
            return (
              <Reveal key={productId} delay={(i % 3) * 60}>
                <a href={productHref(product.id)} onClick={(e) => spaNav(e, () => openProduct(product.id))}  aria-label={bi(area.title, lang)} className="home-image-card group flex h-full w-full flex-col text-start">
                  <span className="block overflow-hidden rounded-md bg-[#dbe7f4]">
                    <img src={cmsImg(image)} alt={alt} loading="lazy" className={`aspect-[4/3] w-full object-cover transition duration-700 group-hover:scale-[1.03] ${focal}`} />
                  </span>
                  <span className="block pt-5">
                    <span className="block font-display text-xl font-bold tracking-tight text-[var(--ink)] transition group-hover:text-[#1b4b96]">{bi(area.title, lang)}</span>
                    <span className="mt-2 block text-sm leading-6 text-[var(--dim)]">{bi(area.text, lang)}</span>
                    <span className="mt-3 block text-sm font-semibold text-[#1b4b96] sm:text-[15px]">{tr(lang, "Matched product: {name}", "匹配产品：{name}").replace("{name}", bi(product.name, lang))}</span>
                  </span>
                </a>
              </Reveal>
            );
          })}
        </div>
      </section>
    ),
    empowerment: (
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20">
        <Reveal>
          <a href={pageHref("empowerment")} onClick={(e) => spaNav(e, () => go("empowerment"))}  aria-label={copy.empowerment.homeCardTitle}
            className="group grid w-full overflow-hidden rounded-2xl border border-[var(--border)] bg-white text-start shadow-[var(--shadow-soft)] transition duration-300 hover:-translate-y-1 hover:border-[rgba(36,86,166,0.28)] hover:shadow-[var(--shadow-hover)] lg:grid-cols-[1.15fr_1fr]">
            <span className="relative block overflow-hidden bg-[#dbe7f4]">
              <img src={cmsImg(empowermentModernFactoryImg)} loading="lazy" decoding="async"
                onError={(e) => { const t = e.currentTarget; if (!t.src.endsWith(factoryFloorImg)) t.src = factoryFloorImg; }}
                alt={tr(lang, "Modern lithium battery PACK factory exterior", "现代化锂电池 PACK 工厂外观")}
                className="block h-60 w-full object-cover object-[68%_50%] transition duration-700 group-hover:scale-[1.03] sm:h-80 lg:h-full lg:min-h-[460px]" />
              <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[rgba(10,28,56,0.18)] via-transparent to-transparent lg:bg-gradient-to-r lg:from-transparent lg:via-transparent lg:to-[rgba(10,28,56,0.10)]" aria-hidden="true" />
            </span>
            <span className="flex flex-col justify-center px-6 py-9 sm:px-10 sm:py-11 lg:px-12 lg:py-14 xl:px-14">
              <span className="mb-6 block h-1 w-12 rounded-full bg-[var(--volt)]" aria-hidden="true" />
              <span className="block font-display text-[26px] font-bold leading-[1.35] tracking-tight text-[var(--ink)] transition group-hover:text-[#1b4b96] sm:text-[30px] lg:text-[32px]">{copy.empowerment.homeCardTitle}</span>
              <span className="mt-6 flex flex-wrap gap-2">
                {copy.empowerment.homeCardLine.split(/[·•]/).map((part) => part.trim()).filter(Boolean).map((part) => (
                  <span key={part} className="inline-flex items-center rounded-full bg-[#eef3f9] px-3.5 py-1.5 text-sm font-bold leading-5 text-[#1b4b96]">{part}</span>
                ))}
              </span>
              <span className="mt-6 block max-w-lg text-[15px] leading-8 text-[var(--dim)]">{copy.empowerment.homeCardText}</span>
              <span className="mt-9 block">
                <span className="inline-flex min-h-12 items-center rounded-lg bg-[var(--accent)] px-7 py-3 text-[15px] font-bold text-white shadow-[0_10px_24px_rgba(36,86,166,0.28)] transition duration-300 group-hover:bg-[#1b4b96] group-hover:shadow-[0_14px_30px_rgba(27,75,150,0.34)]">
                  {tr(lang, "Explore technology empowerment", "了解技术赋能")}
                </span>
              </span>
            </span>
          </a>
        </Reveal>
      </section>
    ),
    process: (
      <section className="bg-[var(--ink)] py-16 text-white sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
            <SectionHead dark title={tr(lang, "Custom battery PACKs, built around your equipment", "按设备需求定制电池 PACK")} />
            <a href={pageHref("contact")} onClick={(e) => spaNav(e, () => go("contact"))}  className="shrink-0 rounded-md bg-white px-6 py-3.5 text-sm font-bold text-[var(--ink)] transition hover:bg-[#b8edf2]">{tr(lang, "Submit your requirements", "提交定制需求")}</a>
          </div>
          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {copy.homeProcess.map((step, i) => (
              <Reveal key={step.title} delay={i * 60} className={i === copy.homeProcess.length - 1 ? "sm:col-span-2 lg:col-span-1" : ""}>
                <div className="home-process-step h-full rounded-md bg-white/[0.05] p-6">
                  <h3 className="font-display text-lg font-bold tracking-tight">{step.title}</h3>
                  <p className="mt-2.5 text-sm leading-6 text-white/65">{step.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    ),
    cases: (
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20">
        <div className="flex flex-wrap items-end justify-between gap-5"><div className="min-w-64 flex-1"><SectionHead index="06" kicker={t.cases} title={copy.homeCasesTitle} /></div>{sectionLink(copy.viewAllCases, "cases")}</div>
        <div className="mt-9 grid gap-5 md:grid-cols-2">{homeCases.map((item, i) => <Reveal key={item.title.en} delay={i * 70}><a href={pageHref("cases")} onClick={(e) => spaNav(e, () => go("cases"))}  className="home-image-card group flex h-full w-full flex-col text-start">
          <span className="block aspect-[16/10] overflow-hidden bg-[#edf2f8]"><img src={cmsImg(item.image.src)} alt={bi(item.image.alt, lang)} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]" /></span>
          <span className="block p-5"><span className="block font-display text-xl font-bold text-[var(--ink)]">{bi(item.title, lang)}</span><span className="mt-2 block font-display text-lg font-bold text-[#1b4b96]">{cmsPlain(lang, item.scale)}</span><span className="mt-2 block text-sm leading-6 text-[var(--dim)]">{bi(item.config, lang)}</span></span>
        </a></Reveal>)}</div>
      </section>
    ),
    faq: (
      <section className="bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6"><div className="flex flex-wrap items-end justify-between gap-5"><div><SectionHead index="07" kicker={t.resources} title={tr(lang, "Questions from battery buyers and engineers", "采购与工程评估常见问题")} /></div>{sectionLink(tr(lang, "More news", "更多新闻"), "resources")}</div>
          <div className="mt-8 grid gap-3 md:grid-cols-2">{copy.faq.slice(0, 4).map((item) => <details key={item.q} className="rounded-lg border border-[var(--border)] bg-white p-5"><summary className="cursor-pointer font-semibold text-[var(--ink)]">{item.q}</summary><p className="mt-3 text-sm leading-7 text-[var(--dim)]">{item.a}</p></details>)}</div>
        </div>
      </section>
    ),
    cta: (
      <QuoteCta t={t} copy={copy} go={go} />
    ),
  };
  const layout = homeModuleLayout();
  const customSection = (m: CmsCustomModule) => (
    <section key={m.id} className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20">
      <div className={`grid items-center gap-10 ${m.image ? "lg:grid-cols-2" : ""}`}>
        {m.image && (
          <div className="overflow-hidden rounded-[14px] bg-[#dbe7f4]">
            <img src={m.image} alt={m.title} loading="lazy" className="aspect-[16/10] w-full object-cover" />
          </div>
        )}
        <div>
          <span className="mb-6 block h-1 w-12 rounded-full bg-[var(--volt)]" aria-hidden="true" />
          <h2 className="font-display text-3xl font-bold leading-tight tracking-tight text-[var(--ink)] sm:text-4xl">{m.title}</h2>
          {m.body && <p className="mt-5 max-w-xl whitespace-pre-line text-base leading-8 text-[var(--dim)]">{m.body}</p>}
          {m.linkLabel && m.linkPage && (
            <a href={pageHref(m.linkPage as Page)} onClick={(e) => spaNav(e, () => go(m.linkPage as Page))} 
              className="mt-8 rounded-md bg-[var(--accent)] px-6 py-3.5 text-sm font-bold text-white transition hover:bg-[#1b4b96]">
              {m.linkLabel}
            </a>
          )}
        </div>
      </div>
    </section>
  );
  return (
    <main className="page-home">
      {layout.order.filter((key) => !layout.hidden.has(key)).map((key) => {
        if (key.startsWith("custom:")) {
          const m = layout.custom.find((c) => `custom:${c.id}` === key);
          return m ? customSection(m) : null;
        }
        return <div key={key} className="contents">{sections[key]}</div>;
      })}
    </main>
  );
}

/* ---------- about: manufacturer profile — full-width factory photo with
   the intro card floating on the right (moved from the home page),
   key figures, the mission statement band, the two
   business lines with product imagery, manufacturing strength with selected
   process photos, the certificate wall, partnerships & customers, quote CTA.
   Full capacity / process / equipment detail stays on Manufacturing. ---------- */
const ABOUT_CERT_IMGS = [certIatfImg, certIso9001Img, certIso14001Img, certIso45001Img];
/* one scene image per partnership card (existing site imagery, no partner logos) */
const ABOUT_COOP_IMGS = [
  { src: cellsCloseupImg, focal: "object-[50%_55%]", altZh: "动力与储能电芯特写", altEn: "Close-up of power and storage battery cells" },
  { src: testingLabImg, focal: "object-[58%_45%]", altZh: "研发测试实验室", altEn: "R&D testing laboratory" },
  { src: sectionStorageImg, focal: "object-[72%_50%]", altZh: "光伏电站旁的工商业储能柜", altEn: "Commercial and industrial energy storage cabinets beside a solar plant" },
  { src: headerBatteryPackImg, focal: "object-[76%_55%]", altZh: "电池 PACK 系统", altEn: "Battery PACK system" },
];
/* selected process photos for the manufacturing summary (full set of eight
   with the same captions lives on Manufacturing & Quality) */
const ABOUT_PROCESS: [string, number][] = [
  [processLaserImg, 4],
  [processStackingImg, 1],
  [processChargeImg, 7],
];

function AboutPage({ t, lang, copy, go, goProducts }: {
  t: Strings; lang: LangCode; copy: PageCopy; go: (p: Page) => void; goProducts: (c: CatKey) => void;
}) {
  const [lightbox, setLightbox] = useState<number | null>(null);
  useEffect(() => {
    if (lightbox === null) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setLightbox(null); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [lightbox]);
  /* one representative product image per business line
     (full cards and spec tables live on Products) */
  const lineHeroIds = ["vehicle-lfp-pack", "ess-261-liquid-cooled"];
  return (
    <main className="page-about">
      {/* opening: full-width factory photo with a spacious intro card
          floating on the right (moved here from the home page) */}
      <section className="relative overflow-hidden bg-[var(--ink)]">
        <img src={cmsImg(factoryBuildingImg)} alt={copy.aboutFactoryCaption} loading="eager"
          className="absolute inset-0 h-full w-full object-cover object-[30%_50%]" />
        <div className="relative mx-auto max-w-7xl px-4 pb-10 pt-52 sm:px-6 sm:py-20 lg:py-24">
          <Reveal className="ms-auto max-w-xl">
            <div className="rounded-md bg-white p-8 shadow-xl sm:p-11 lg:p-12">
              <h1 className="font-display text-2xl font-bold leading-[1.15] tracking-tight text-[var(--ink)] sm:text-[32px]">{copy.aboutTitle}</h1>
              <p className="mt-6 text-[17px] font-semibold leading-[1.75] text-[var(--ink)]">{copy.aboutPositioning}</p>
              <p className="mt-5 text-[15px] leading-[1.9] text-[var(--dim)]">
                {tr(lang, "Based in the Yuhui New Material Industrial Park in Bengbu, Anhui, the company serves new-energy agricultural machinery, logistics and low-speed vehicles, energy storage and special equipment — one-stop, from cell selection and system integration to delivered, commissioned systems.", "公司位于安徽蚌埠禹会新型材料产业园，产品应用覆盖新能源农机、物流车、低速车、储能与特种装备，提供从电芯选型、系统集成到落地交付的一站式电池系统解决方案。")}
              </p>
              <p className="mt-8 text-[15px] font-bold tracking-wide text-[#1b4b96] sm:text-base">
                {tr(lang, "Design · Simulation · Manufacturing · Testing", "设计 · 仿真 · 制造 · 测试")}
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* key figures: one row of large numbers, separated by whitespace */}
      <section className="bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <Reveal>
            <dl className="grid grid-cols-2 gap-x-6 gap-y-9 py-14 sm:grid-cols-3 sm:py-16 lg:grid-cols-6 lg:gap-y-0">
              {copy.aboutFigures.map(([value, label]) => (
                <div key={label}>
                  <dd className="tnum font-display whitespace-nowrap text-[26px] font-bold leading-none tracking-tight text-[var(--ink)] xl:text-[30px]">{value}</dd>
                  <dt className="mt-2.5 text-[13px] font-semibold uppercase leading-snug tracking-[0.08em] text-[var(--dim)] sm:text-sm">{label}</dt>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>
      </section>

      {/* mission: wide generated panorama (solar field, plant and ESS
          cabinet at dusk) as a full-bleed background under a dark
          gradient scrim that deepens on the copy side; large title and
          a smaller statement, all left-aligned. The focal point shifts
          on phones so the open sky sits behind the copy instead of the
          cabinet, and the section grows with longer translations. */}
      <section className="relative isolate overflow-hidden bg-[var(--ink)] text-white">
        <img src={cmsImg(missionBackgroundImg)} alt="" aria-hidden="true" loading="lazy"
          className="absolute inset-0 h-full w-full object-cover object-[36%_50%] sm:object-[62%_50%]" />
        <div aria-hidden="true" className="absolute inset-0"
          style={{ background: "linear-gradient(90deg, rgba(6,20,40,0.72) 0%, rgba(6,20,40,0.48) 42%, rgba(6,20,40,0.14) 72%, rgba(6,20,40,0.04) 100%), linear-gradient(180deg, rgba(6,20,40,0.30) 0%, rgba(6,20,40,0.18) 52%, rgba(6,20,40,0.48) 100%)" }} />
        <div className="relative mx-auto flex min-h-[420px] max-w-7xl flex-col items-start justify-center px-4 py-20 text-left sm:min-h-[480px] sm:px-6 sm:py-24">
          <Reveal>
            <h2 className="font-display text-[34px] font-bold leading-[1.2] tracking-tight [text-shadow:0_2px_24px_rgba(6,20,40,0.55)] sm:text-[44px] lg:text-[48px]">{copy.missionTitle}</h2>
          </Reveal>
          <Reveal delay={80}>
            <p className="mt-6 max-w-2xl text-[17px] leading-[1.9] text-white/85 [text-shadow:0_1px_16px_rgba(6,20,40,0.6)] sm:mt-7 sm:text-[19px]">
              {copy.mission}
            </p>
          </Reveal>
        </div>
      </section>

      {/* two business lines: one large product image each, short text
          and the entry into Products */}
      <section className="py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <SectionHead title={copy.homeBusinessTitle} />
          <div className="mt-12 grid gap-14 md:grid-cols-2 md:gap-10 lg:gap-14">
            {copy.homeBusiness.map((b, i) => {
              const hero = PRODUCTS.find((p) => p.id === lineHeroIds[i]);
              return (
                <Reveal key={b.title} delay={i * 80}>
                  <article className="flex h-full flex-col">
                    {hero && (
                      <div className="overflow-hidden rounded-[6px] bg-white">
                        <img src={cmsImg(hero.image.src)} alt={bi(hero.image.alt, lang)} loading="lazy"
                          className="aspect-[4/3] w-full object-contain p-4" />
                      </div>
                    )}
                    <h3 className="font-display mt-8 text-[28px] font-bold leading-tight tracking-tight">{b.title}</h3>
                    <p className="mt-3 max-w-md leading-[1.8] text-[var(--dim)]">{b.text}</p>
                    <a href={pageHref("products")} onClick={(e) => spaNav(e, () => goProducts(b.category))} 
                      className="mt-8 self-start rounded-[6px] bg-[var(--ink)] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#1b4b96]">
                      {t.exploreProducts}
                    </a>
                  </article>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* manufacturing strength: one large process photograph beside two
          smaller ones, the four capability points in a single row and
          the equipment list to close; the full detail is one click away.
          The process photos are small profile extracts, so the large
          frame stops at eight columns instead of full width. */}
      <section className="bg-white py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
            <div className="min-w-64 max-w-2xl flex-1">
              <SectionHead title={copy.aboutMfgTitle} />
              <Reveal delay={60}>
                <p className="mt-4 text-[17px] leading-[1.8] text-[var(--dim)]">{copy.aboutMfgSub}</p>
              </Reveal>
            </div>
            <Reveal delay={80}>
              <a href={pageHref("manufacturing")} onClick={(e) => spaNav(e, () => go("manufacturing"))} 
                className="shrink-0 text-sm font-bold text-[#1b4b96] transition hover:text-[var(--ink)]">
                {copy.viewManufacturing}
              </a>
            </Reveal>
          </div>

          <div className="mt-12 grid gap-6 lg:grid-cols-12 lg:gap-8">
            {ABOUT_PROCESS[0] && (
              <Reveal className="lg:col-span-8">
                <figure className="h-full">
                  <div className="relative h-72 overflow-hidden rounded-[14px] sm:h-96 lg:h-full">
                    <img src={cmsImg(ABOUT_PROCESS[0][0])} alt={copy.processCaptions[ABOUT_PROCESS[0][1]] ?? ""} loading="lazy"
                      className="absolute inset-0 h-full w-full scale-[1.05] object-cover" />
                    <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-2/5"
                      style={{ background: "linear-gradient(to top, rgba(6,20,40,0.62), rgba(6,20,40,0))" }} />
                    <figcaption className="font-display absolute bottom-0 start-0 p-6 text-lg font-bold tracking-tight text-white sm:p-8 sm:text-xl">
                      {copy.processCaptions[ABOUT_PROCESS[0][1]] ?? ""}
                    </figcaption>
                  </div>
                </figure>
              </Reveal>
            )}
            <div className="grid grid-cols-2 gap-6 lg:col-span-4 lg:grid-cols-1 lg:gap-8">
              {ABOUT_PROCESS.slice(1).map(([src, captionIndex], i) => {
                const caption = copy.processCaptions[captionIndex] ?? "";
                return (
                  <Reveal key={caption} delay={i * 80}>
                    <figure>
                      <div className="overflow-hidden rounded-[14px]">
                        <img src={cmsImg(src)} alt={caption} loading="lazy"
                          className="aspect-[4/3] w-full scale-[1.05] object-cover lg:aspect-[16/10]" />
                      </div>
                      <figcaption className="font-display mt-3.5 text-base font-bold tracking-tight">{caption}</figcaption>
                    </figure>
                  </Reveal>
                );
              })}
            </div>
          </div>

          <div className="mt-14 grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
            {copy.aboutMfgPoints.map((point, i) => (
              <Reveal key={point.title} delay={i * 60}>
                <div className="border-t border-[var(--border)] pt-6">
                  <h3 className="font-display text-[17px] font-bold leading-snug tracking-tight">{point.title}</h3>
                  <p className="mt-2.5 leading-[1.8] text-[var(--dim)]">{point.text}</p>
                </div>
              </Reveal>
            ))}
          </div>

          <Reveal className="mt-14">
            <div className="flex flex-col gap-3 border-t border-[var(--border)] pt-8 sm:flex-row sm:gap-10">
              <h3 className="font-display shrink-0 text-base font-bold tracking-tight sm:w-52">{copy.equipmentTitle}</h3>
              <p className="max-w-3xl leading-[1.9] text-[var(--dim)]">{copy.equipment.join(" · ")}</p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* certifications: moderate four-column certificate wall on desktop
          (two columns on phones) — certificate scans are ~256px wide, so
          the image is capped near native size to stay crisp; tap to enlarge */}
      <section className="py-20 sm:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <SectionHead title={copy.certTitle} />
          <div className="mt-12 grid grid-cols-2 gap-x-5 gap-y-10 sm:gap-x-6 md:grid-cols-4">
            {copy.aboutCerts.map((cert, i) => (
              <Reveal key={cert.name} delay={(i % 4) * 60}>
                <button type="button" onClick={() => setLightbox(i)}
                  aria-label={`${copy.aboutEnlarge}: ${cert.name}`}
                  className="certificate-card group block w-full text-center">
                  <span className="block rounded-[14px] border border-[var(--border)] bg-white px-4 py-6 shadow-[0_8px_28px_rgba(15,35,65,0.055)] transition group-hover:border-[#2456a6]/30 group-hover:shadow-[0_20px_48px_rgba(15,35,65,0.14)] sm:px-5 sm:py-7">
                    <img src={cmsImg(ABOUT_CERT_IMGS[i])} alt={`${cert.name} — ${cert.detail}`} loading="lazy"
                      className="mx-auto h-44 w-auto max-w-full object-contain sm:h-60 lg:h-64" />
                  </span>
                  <span className="font-display mt-4 block text-base font-bold leading-snug tracking-tight transition group-hover:text-[#1b4b96] sm:text-lg">
                    {cert.name}
                  </span>
                  <span className="mt-1 block text-sm leading-snug text-[var(--dim)]">{cert.detail}</span>
                </button>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* partnerships & customers: image cards for the cooperation areas,
          then a logo/name wall for core customers (雷驰汽车 uses its
          official REACH logo; the other three have no reliable public
          logo, so their names are typeset large on uniform cards) */}
      <section className="bg-white py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <SectionHead title={copy.aboutCoopTitle} />
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {copy.aboutCoop.map((item, i) => {
              const img = ABOUT_COOP_IMGS[i % ABOUT_COOP_IMGS.length];
              return (
                <Reveal key={item.title} delay={(i % 4) * 70} className="h-full">
                  <article className="group h-full overflow-hidden rounded-[14px] border border-[var(--border)] bg-white shadow-[0_8px_28px_rgba(15,35,65,0.055)] transition hover:border-[#2456a6]/30 hover:shadow-[0_20px_48px_rgba(15,35,65,0.14)]">
                    <div className="h-40 overflow-hidden sm:h-44">
                      <img src={cmsImg(img?.src)} alt={img ? tr(lang, img.altEn, img.altZh) : ""} loading="lazy"
                        className={`h-full w-full object-cover transition duration-500 group-hover:scale-[1.04] ${img?.focal ?? ""}`} />
                    </div>
                    <div className="p-5">
                      <h3 className="font-display text-lg font-bold leading-snug tracking-tight">{item.title}</h3>
                      <p className="mt-2 text-sm leading-[1.8] text-[var(--dim)]">{item.text}</p>
                    </div>
                  </article>
                </Reveal>
              );
            })}
          </div>
          <Reveal>
            <div className="mt-16">
              <h3 className="font-display text-2xl font-bold leading-[1.15] tracking-tight text-[var(--text)] sm:text-[28px]">{copy.partnersTitle}</h3>
              <ul className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
                {copy.partners.map((name) => (
                  <li key={name}
                    className="grid h-28 place-items-center rounded-[14px] border border-[var(--border)] bg-[#f7f9fc] px-4 text-center transition hover:border-[#2456a6]/30 hover:bg-white hover:shadow-[0_14px_36px_rgba(15,35,65,0.09)] sm:h-32">
                    {name === "雷驰汽车" ? (
                      <img src={cmsImg(leichiReachLogoImg)} alt="雷驰汽车 REACH" loading="lazy"
                        className="max-h-16 w-auto max-w-[88%] object-contain mix-blend-multiply sm:max-h-20" />
                    ) : (
                      <span>
                        <span className="font-display block text-[26px] font-bold leading-tight tracking-[0.12em] text-[var(--ink)] sm:text-[34px]">{name}</span>
                        <span aria-hidden="true" className="mx-auto mt-3 block h-[3px] w-10 rounded-full bg-[var(--volt)]" />
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        </div>
      </section>

      <QuoteCta t={t} copy={copy} go={go} />

      {/* certificate lightbox */}
      {lightbox !== null && copy.aboutCerts[lightbox] && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-[var(--ink)]/85 p-4"
          role="dialog" aria-modal="true" aria-label={copy.aboutCerts[lightbox].name}
          onClick={() => setLightbox(null)}>
          <figure className="max-h-full" onClick={(e) => e.stopPropagation()}>
            <img src={cmsImg(ABOUT_CERT_IMGS[lightbox])}
              alt={`${copy.aboutCerts[lightbox].name} — ${copy.aboutCerts[lightbox].detail}`}
              className="mx-auto h-[min(86vh,760px)] w-auto max-w-[92vw] rounded-[6px] bg-white object-contain" />
            <figcaption className="mt-4 text-center text-sm font-bold text-white">
              {copy.aboutCerts[lightbox].name} · {copy.aboutCerts[lightbox].detail}
            </figcaption>
          </figure>
          <button type="button" aria-label={t.close} onClick={() => setLightbox(null)}
            className="absolute end-4 top-4 grid h-11 w-11 place-items-center rounded-[6px] bg-white/10 text-white transition hover:bg-white/20">
            {I.x}
          </button>
        </div>
      )}
    </main>
  );
}


/* ---------- scenario pages: one per home hero slide. The visitor picks an
   application scenario first; tapping a scene opens the matched product's
   detail page directly. The page then lists
   the whole product line. Portable convenience points and scene photography
   moved here from the former Products-page showcase. ---------- */
interface ScenarioScene {
  image: string; focal?: string; alt: BiText; title: BiText; text?: BiText; productId: string;
}
interface Scenario {
  key: ScenarioKey; intro: BiText; scenes: ScenarioScene[]; productIds: string[];
  points?: { title: BiText; text: BiText }[];
}
const SCENARIOS: Scenario[] = [
  {
    key: "vehicle",
    intro: { en: "From delivery fleets to autonomous tractors, match the pack to the machine: voltage, capacity and protection sized for the job, with heating film and IP67 where the field demands it.",
             zh: "从物流车队到无人拖拉机，按机器选电池包：电压、容量与防护按工况匹配，田间工况有机型带加热膜与 IP67。" },
    scenes: [
      { image: applicationLogisticsImg, alt: { en: "Commercial logistics van charging in the city", zh: "城市充电站充电的商用物流货车" },
        title: { en: "Logistics & commercial vehicles", zh: "物流与商用车辆" },
        text: { en: "Vehicle LFP PACKs and parking/starting batteries for delivery and commercial fleets.", zh: "车用 LFP PACK 与驻启电池，服务物流与商用车队。" },
        productId: "vehicle-lfp-pack" },
      { image: applicationAgricultureImg, alt: { en: "Autonomous electric tractor working in a field", zh: "田间作业的无人电动拖拉机" },
        title: { en: "New-energy agricultural machinery", zh: "新能源农机" },
        text: { en: "High-voltage packs for autonomous tractors, heating film and IP67 for field conditions.", zh: "无人拖拉机高压电池包，加热膜与 IP67 适应田间工况。" },
        productId: "autonomous-tractor-battery" },
      { image: applicationMowerImg, alt: { en: "Laser-guided mower vehicle on a manicured lawn", zh: "草坪上的激光割草设备" },
        title: { en: "Laser mowing equipment", zh: "激光割草设备" },
        text: { en: "320 V prismatic LFP packs for laser-guided mowing equipment.", zh: "激光割草机用 320 V 方形磷酸铁锂电池包。" },
        productId: "laser-mower-battery" },
      { image: applicationSpecialImg, alt: { en: "Golf cart on a landscaped grounds path", zh: "园区道路上的高尔夫球车" },
        title: { en: "Special vehicles", zh: "特种车辆" },
        text: { en: "Golf carts, tricycles, four-wheel and other special-vehicle power systems.", zh: "高尔夫球车、三轮、四轮及其他特种车配套动力系统。" },
        productId: "parking-start-battery" },
    ],
    productIds: ["vehicle-lfp-pack", "parking-start-battery", "laser-mower-battery", "autonomous-tractor-battery"],
  },
  {
    key: "commercial",
    intro: { en: "Peak shaving, backup and PV self-consumption for factories, hotels, data centers and charging stations — modular cabinets from 261 kWh that scale with your site.",
             zh: "为工厂、酒店、数据中心与充电站削峰填谷、备电与光伏自发自用——261 kWh 起模块化储能柜，随场地规模扩展。" },
    scenes: [
      { image: caseEssCabinetsImg, alt: { en: "Row of Universal Aerial Power storage cabinets", zh: "一排万航益电储能柜" },
        title: { en: "Factories & industrial parks", zh: "工厂与工业园区" },
        text: { en: "Charge at valley prices, discharge at peak: liquid-cooled cabinets shave demand charges and keep production running through grid dips.",
                zh: "谷时充电、峰时放电：液冷储能柜削减需量电费，电网波动时保障生产不停。" },
        productId: "ess-261-liquid-cooled" },
      { image: caseHotelImg, alt: { en: "Storage cabinets installed at a hotel", zh: "酒店储能柜" },
        title: { en: "Hotels, data centers & large sites", zh: "酒店、数据中心与大型场所" },
        text: { en: "One 522 kWh cabinet with 250 kW PCS, liquid cooling and grid-connected / islanded switching for bigger loads and backup duty.",
                zh: "单柜 522 kWh、250 kW 变流器，液冷与并离网切换，面向更大负荷与备电需求。" },
        productId: "ess-522-liquid-cooled" },
      { image: casePvStationImg, alt: { en: "Industrial-park PV-storage-charging station", zh: "工业园光储充充电站" },
        title: { en: "PV-storage-charging microgrid", zh: "光储充微网" },
        text: { en: "Integrated photovoltaic, storage and charging for stations and industrial parks, grid-connected or islanded.",
                zh: "光伏、储能、充电一体化，适用于充电站与工业园，支持并网与离网运行。" },
        productId: "pv-storage-charging-unit" },
      { image: caseEssAerialImg, alt: { en: "Aerial view of a containerized energy storage station", zh: "储能电站航拍，橙白集装箱阵列" },
        title: { en: "Off-grid & diesel-hybrid sites", zh: "离网与柴储混合供电" },
        text: { en: "Storage paired with diesel generation for sites where the grid is weak or absent — fewer generator hours, steadier power.",
                zh: "储能与柴油发电配合，服务电网薄弱或无电地区——减少发电机运行时间，供电更稳。" },
        productId: "diesel-storage-system" },
    ],
    productIds: ["ess-261-liquid-cooled", "ess-522-liquid-cooled", "pv-storage-charging-unit", "diesel-storage-system"],
  },
  {
    key: "residential",
    intro: { en: "Store rooftop solar for the evening, ride through outages, and cut peak-price electricity — wall-mounted and floor-standing systems from 5 to 16 kWh.",
             zh: "把屋顶光伏存到晚上用，停电时不断电，避开高峰电价——5 至 16 kWh 壁挂与落地系统可选。" },
    scenes: [
      { image: homeResidentialSolarImg, focal: "object-[35%_50%]", alt: { en: "Rooftop solar home with wall-mounted storage batteries", zh: "屋顶光伏住宅与壁挂户用储能" },
        title: { en: "Residential PV + storage", zh: "户用光伏配储" },
        text: { en: "Rooftop PV paired with 5 / 10 / 16 kWh home storage.", zh: "户用光伏配 5 / 10 / 16 kWh 户用储能。" },
        productId: "residential-storage" },
      { image: homeAllInOneSceneImg, alt: { en: "All-in-one home storage wall-mounted beside rooftop solar", zh: "家储一体机壁挂安装，旁有屋顶光伏" },
        title: { en: "Home backup power", zh: "家庭备电" },
        text: { en: "Wall-mount storage as a UPS where grids are unstable (e.g. California, Australia, South Africa), plus peak-valley arbitrage.",
                zh: "针对电网不稳定地区（如美国加州、澳洲、南非等），壁挂储能作为不间断电源（UPS），兼顾峰谷套利。" },
        productId: "home-5kwh-all-in-one" },
      { image: balconySolarImg, alt: { en: "Balcony solar and storage", zh: "阳台光伏与储能" },
        title: { en: "Balcony storage", zh: "阳台储能" },
        text: { en: "Plug-in balcony PV popular in Europe, with compact wall-mount storage forming a micro PV-storage system for apartments.",
                zh: "针对欧洲流行的插电式光伏，小容量壁挂储能作为补充，构成微型光储系统，适合公寓用户。" },
        productId: "home-5kwh-all-in-one" },
      { image: sectionMainProductsImg, focal: "object-[72%_55%]", alt: { en: "Wall-mounted home storage and stacked battery modules beside a house", zh: "别墅旁的壁挂户用储能与堆叠式电池模块" },
        title: { en: "Larger homes & capacity expansion", zh: "大户型与容量扩展" },
        text: { en: "10 / 16 kWh floor-standing units, up to 6 in parallel and 18 kW of PV input for bigger roofs and heavier loads.",
                zh: "10 / 16 kWh 落地机型，最多 6 台并机、光伏输入最高 18 kW，适配大屋顶与大负荷家庭。" },
        productId: "residential-storage" },
    ],
    productIds: ["residential-storage", "home-5kwh-all-in-one"],
  },
  {
    key: "portable",
    intro: { en: "Battery, inverter and sockets in one box. Pick the size that fits your day — a light 1 kWh for a weekend, 2 kWh for work and stalls, or 4.5 kWh on a trolley for hours of whole-camp power — then simply take your electricity with you.",
             zh: "电池、逆变器与插座装进一个箱子。按需求选大小：1 度电轻便过周末，2 度电够工作与摆摊，4.5 度电拉杆款带起整个营地数小时——把电随身带走，就这么方便。" },
    scenes: [
      { image: portableSceneCampImg, alt: { en: "Portable power station lighting a campsite movie night", zh: "户外移动电源为营地露天电影供电" },
        title: { en: "Camping & outdoor cinema", zh: "露营与露天电影" }, productId: "portable-2kwh" },
      { image: portableSceneOffroadImg, alt: { en: "Portable power station beside an off-road vehicle at a mountain camp", zh: "山野营地越野车旁的户外移动电源" },
        title: { en: "Road trips & off-road camps", zh: "自驾与越野营地" }, productId: "portable-45kwh" },
      { image: portableSceneLivestreamImg, alt: { en: "Portable power station powering a livestream setup on grass", zh: "户外移动电源为草地直播设备供电" },
        title: { en: "Livestreaming & content creation", zh: "直播与内容创作" }, productId: "portable-1kwh" },
      { image: portableSceneFishingImg, alt: { en: "Portable power station by a lakeside fishing spot at dawn", zh: "清晨湖边钓位旁的户外移动电源" },
        title: { en: "Fishing & lakeside days", zh: "钓鱼与湖畔休闲" }, productId: "portable-1kwh" },
      { image: portableSceneSurveyImg, alt: { en: "Portable power station powering survey instruments on a mountain road", zh: "户外移动电源为山路测绘仪器供电" },
        title: { en: "Surveying & field work", zh: "测绘与野外作业" }, productId: "portable-2kwh" },
      { image: portableSceneMarketImg, alt: { en: "Portable power station running a market stall", zh: "户外移动电源为市集摊位供电" },
        title: { en: "Market stalls & small business", zh: "市集摊位与小生意" }, productId: "portable-2kwh" },
      { image: portableScenePhotoImg, alt: { en: "Portable power station powering photo shoot lighting by the sea", zh: "户外移动电源为海边拍摄灯光供电" },
        title: { en: "Photo & video shoots", zh: "摄影与视频拍摄" }, productId: "portable-1kwh" },
      { image: portableSceneRescueImg, alt: { en: "Portable power station supporting an emergency rescue team", zh: "户外移动电源支援应急救援" },
        title: { en: "Emergency & rescue support", zh: "应急与救援支援" }, productId: "portable-45kwh" },
      { image: portableSceneSnowImg, alt: { en: "Portable power station at a snowy winter campsite", zh: "雪地营地中的户外移动电源" },
        title: { en: "Winter camping", zh: "冬季露营" }, productId: "portable-45kwh" },
      { image: mobileConstructionSceneImg, alt: { en: "WH-11.7 kWh outdoor construction power unit working on a road site", zh: "WH-11.7 kWh 户外施工电源在道路施工现场供电" },
        title: { en: "Construction sites & field crews", zh: "工地施工与野外作业队" },
        productId: "mobile-construction-storage" },
    ],
    productIds: ["portable-1kwh", "portable-2kwh", "portable-45kwh", "mobile-construction-storage", "base-station-backup"],
    points: [
      { title: { en: "Grab it and go", zh: "拎起就走" },
        text: { en: "Carry handles on the 1 and 2 kWh units, a telescopic trolley and wheels on the 4.5 kWh — no installation, no wiring, no generator to fuel.",
                zh: "1、2 度电带提手，4.5 度电带伸缩拉杆与滚轮——不用安装、不用接线、不用给发电机加油。" } },
      { title: { en: "Plug in like at home", zh: "像在家一样插电" },
        text: { en: "230 V AC sockets for lights, fridges, tools and cooking gear, plus USB and Type-C for phones, cameras and laptops.",
                zh: "230 V 交流插座带灯光、冰箱、工具与炊具，USB 与 Type-C 充手机、相机和笔记本。" } },
      { title: { en: "Charge two ways", zh: "两种充电方式" },
        text: { en: "Top up from a wall socket at home, or unfold a solar panel outdoors (11 – 55 V DC) and let the sun refill it.",
                zh: "在家插市电充，户外展开光伏板（11 – 55 V DC）靠太阳补电。" } },
      { title: { en: "Quiet, clean, ready", zh: "安静清洁，随时待命" },
        text: { en: "No fuel, no fumes, no noise — keep one charged for outages, and take the same unit camping, to the market or to site.",
                zh: "无燃油、无尾气、无噪音——充满电备停电，同一台还能带去露营、摆摊或工地。" } },
    ],
  },
];

function ScenarioPage({ t, lang, copy, scenarioKey, go, openScenario, openProduct }: {
  t: Strings; lang: LangCode; copy: PageCopy; scenarioKey: ScenarioKey;
  go: (p: Page) => void; openScenario: (key: ScenarioKey) => void;
  openProduct: (id: string) => void;
}) {
  const scenario = SCENARIOS.find((s) => s.key === scenarioKey) ?? SCENARIOS[0];
  const slide = HOME_HERO_SLIDES.find((s) => s.scenario === scenarioKey) ?? HOME_HERO_SLIDES[0];
  if (!scenario || !slide) return null;
  const lineProducts = scenario.productIds
    .map((id) => productsList().find((p) => p.id === id))
    .filter((p): p is Product => Boolean(p));
  const others = HOME_HERO_SLIDES.filter((s) => s.scenario !== scenarioKey);
  return (
    <main className="page-scenario">
      <PageHead title={(lang === "en" || lang === "zh-Hans" || lang === "zh-Hant") && SCENARIO_SEO_META[scenarioKey] ? bi(SCENARIO_SEO_META[scenarioKey]!.h1, lang) : bi(slide.title, lang)} sub={(lang === "en" || lang === "zh-Hans" || lang === "zh-Hant") && SCENARIO_SEO_META[scenarioKey] ? bi(SCENARIO_SEO_META[scenarioKey]!.sub, lang) : bi(slide.subtitle, lang)}
        image={{ src: slide.image, focal: "object-[68%_50%]", alt: bi(slide.alt, lang) }} />

      {/* scenario switcher + intro */}
      <section className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 sm:pt-12">
        <Breadcrumb lang={lang} items={[
          { label: t.home, href: pageHref("home"), onClick: () => go("home") },
          { label: bi(slide.tab, lang) },
        ]} />
        <div className="mt-6 flex flex-wrap gap-2" role="group" aria-label={tr(lang, "Application scenarios", "应用场景")}>
          {HOME_HERO_SLIDES.map((s) => (
            <a href={scenarioHref(s.scenario)} onClick={(e) => spaNav(e, () => openScenario(s.scenario))} key={s.scenario} 
              aria-current={s.scenario === scenarioKey ? "page" : undefined}
              className={`rounded-full border px-5 py-2.5 text-sm font-bold transition ${s.scenario === scenarioKey
                ? "border-[var(--ink)] bg-[var(--ink)] text-white"
                : "border-[var(--border)] bg-white text-[var(--text)] hover:border-[#2456a6]/50 hover:text-[#1b4b96]"}`}>
              {bi(s.tab, lang)}
            </a>
          ))}
        </div>
        <p className="mt-8 max-w-3xl text-lg leading-relaxed text-[#34445c] sm:text-xl sm:leading-relaxed">
          {bi(scenario.intro, lang)}
        </p>
      </section>

      {/* pick a scenario, go straight to the matched product's detail page */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16">
        <SectionHead title={tr(lang, "Choose by application scenario", "按应用场景选产品")} />
        <p className="mt-3 max-w-2xl text-base leading-relaxed text-[var(--dim)]">
          {tr(lang, "Pick your scenario and we match the product — tap a scene to open the product details.",
              "先选使用场景，再看匹配的产品——点选场景直接进入产品详情页。")}
        </p>
        <div className={`mt-9 grid gap-5 sm:grid-cols-2 ${scenario.scenes.length > 6 ? "lg:grid-cols-3 xl:grid-cols-5" : "xl:grid-cols-4"}`}>
          {scenario.scenes.map((s) => (
            <a href={productHref(s.productId)} onClick={(e) => spaNav(e, () => openProduct(s.productId))} key={s.title.en} 
              aria-label={bi(s.title, lang)}
              className="group flex h-full flex-col overflow-hidden rounded-[14px] border border-[var(--border)] bg-white text-start shadow-[var(--shadow-soft)] transition hover:-translate-y-1 hover:border-[#2456a6]/30 hover:shadow-[var(--shadow-hover)]">
              <span className="relative block overflow-hidden">
                <img src={cmsImg(s.image)} alt={bi(s.alt, lang)} loading="lazy"
                  className={`aspect-[4/3] w-full object-cover transition duration-500 group-hover:scale-[1.04] ${s.focal ?? ""}`} />
              </span>
              <span className="block p-5">
                <span className="font-display block text-lg font-bold leading-snug tracking-tight">{bi(s.title, lang)}</span>
              </span>
            </a>
          ))}
        </div>

        {/* portable convenience points */}
        {scenario.points && (
          <div className="mt-12 grid gap-x-10 gap-y-8 sm:grid-cols-2 xl:grid-cols-4">
            {scenario.points.map((point) => (
              <div key={point.title.en} className="border-t-2 border-[var(--volt)] pt-4">
                <h3 className="font-display text-lg font-bold tracking-tight">{bi(point.title, lang)}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--dim)]">{bi(point.text, lang)}</p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* whole product line */}
      <section className="bg-white py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-5">
            <div className="min-w-64 flex-1">
              <SectionHead title={tr(lang, "Product line overview", "产品线一览")} />
            </div>
            <a href={pageHref("products")} onClick={(e) => spaNav(e, () => go("products"))} 
              className="shrink-0 text-sm font-bold text-[#1b4b96] transition hover:text-[var(--ink)]">
              {copy.viewAllProducts}
            </a>
          </div>
          <div className="mt-10 grid gap-x-6 gap-y-12 sm:grid-cols-2 xl:grid-cols-3">
            {lineProducts.map((p) => (
              <div key={p.id} className="min-w-0">
                <ProductCard t={t} lang={lang} product={p} open={openProduct} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* other scenarios */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20">
        <SectionHead title={tr(lang, "Explore other scenarios", "看看其他应用场景")} />
        <div className="mt-9 grid gap-5 sm:grid-cols-3">
          {others.map((s) => (
            <a href={scenarioHref(s.scenario)} onClick={(e) => spaNav(e, () => openScenario(s.scenario))} key={s.scenario} 
              aria-label={bi(s.tab, lang)}
              className="group relative block overflow-hidden rounded-[14px] text-start shadow-[var(--shadow-soft)] transition hover:-translate-y-1 hover:shadow-[var(--shadow-hover)]">
              <img src={cmsImg(s.image)} alt={bi(s.alt, lang)} loading="lazy"
                className="aspect-[16/10] w-full object-cover transition duration-500 group-hover:scale-[1.04]" />
              <span className="absolute inset-0 bg-gradient-to-t from-[#06142c]/85 via-[#06142c]/25 to-transparent" aria-hidden="true" />
              <span className="absolute inset-x-0 bottom-0 flex items-center p-5 text-white">
                <span className="font-display text-lg font-bold tracking-tight">{bi(s.tab, lang)}</span>
              </span>
            </a>
          ))}
        </div>
      </section>

      <QuoteCta t={t} copy={copy} go={go} />
    </main>
  );
}

/* ---------- products ---------- */
function ProductsPage({ t, lang, initialCategory, openProduct }: {
  t: Strings; lang: LangCode; initialCategory: CatKey | "all"; openProduct: (id: string) => void;
}) {
  const [cat, setCat] = useState<CatKey | "all">(initialCategory);
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const shown = productsList().filter((p) => {
    if (cat !== "all" && p.category !== cat) return false;
    if (!q) return true;
    const specifications = p.specTables.flatMap((table) => [
      table.title ? bi(table.title, lang) : "", table.title?.en ?? "", table.title?.zh ?? "",
      ...table.columns.flatMap((column) => [bi(column, lang), column.en, column.zh]),
      ...table.rows.flatMap((row) => row.map((cell) =>
        typeof cell === "string" ? cell : `${bi(cell, lang)} ${cell.en} ${cell.zh}`)),
    ]);
    const features = (p.features ?? []).flatMap((f) => [bi(f, lang), f.en, f.zh]);
    return [
      bi(p.name, lang), p.name.en, p.name.zh, bi(p.tagline, lang), p.tagline.en, p.tagline.zh,
      p.headline, t[p.category], ...features, ...specifications,
    ].some((value) => value.toLowerCase().includes(q));
  });
  const chip = (active: boolean) =>
    `rounded-[6px] border px-4 py-2 text-sm font-semibold transition ${active
      ? "border-[var(--ink)] bg-[var(--ink)] text-white"
      : "border-[var(--border)] bg-white text-[var(--text)] hover:border-[var(--ink)]/40"}`;
  return (
    <main className="page-products">
      <PageHead title={t.productsTitle} sub={t.productsSub}
        image={{ src: headerProductsImg, focal: "object-[78%_50%]",
          alt: tr(lang, "Row of commercial and industrial storage cabinets at an industrial park, the nearest open showing its battery modules", "工业园区一排工商业储能柜，最近一台开门露出电池模组") }} />
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16">
        <div className="mb-5 max-w-md">
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)}
            aria-label={t.searchProducts} placeholder={t.searchProducts}
            className="w-full rounded-[6px] border border-[var(--border)] bg-white px-5 py-3 text-base outline-none transition placeholder:text-[var(--dim)] focus:border-[#2456a6] focus:ring-2 focus:ring-[#2456a6]/20" />
        </div>
        <div className="flex flex-wrap gap-2" role="group" aria-label={t.products}>
          <button type="button" className={chip(cat === "all")} onClick={() => setCat("all")}>{t.filterAll}</button>
          {CATEGORIES.map((c) => (
            <button key={c} type="button" className={chip(cat === c)} onClick={() => setCat(c)}>{t[c]}</button>
          ))}
        </div>
        <p className="mt-6 text-sm text-[var(--dim)]" role="status">
          {shown.length} {t.products}
        </p>
        {/* No scroll-reveal wrapper on the card grid: cards must be visible,
            images included, the moment the product center opens. */}
        {shown.length === 0 ? (
          <p className="mt-10 rounded-[6px] border border-dashed border-[var(--border)] bg-white px-6 py-10 text-center text-[var(--dim)]">{t.noProducts}</p>
        ) : (
          <div className="mt-9 grid gap-x-6 gap-y-12 sm:grid-cols-2 xl:grid-cols-3">
            {shown.map((p) => (
              <div key={p.id} className="min-w-0">
                <ProductCard t={t} lang={lang} product={p} open={openProduct} />
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

function ProductDetailPage({ t, lang, copy, id, back, go, openProduct, quote }: {
  t: Strings; lang: LangCode; copy: PageCopy; id: string;
  back: () => void; go: (p: Page) => void; openProduct: (id: string) => void; quote: (prefill: string) => void;
}) {
  const product = productsList().find((p) => p.id === id);
  const [imgIdx, setImgIdx] = useState(0);
  if (!product) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-16 sm:px-6 page-product-detail">
        <a href={pageHref("products")} onClick={(e) => spaNav(e, back)}  className="inline-flex items-center gap-2 text-sm font-bold text-[#1b4b96]">
          <span className="rotate-180 rtl:rotate-0">{I.arrow}</span>{t.backToProducts}
        </a>
        <h1 className="mt-10 text-[var(--dim)]">{t.noProducts}</h1>
      </main>
    );
  }
  const name = bi(product.name, lang);
  const related = productsList().filter((p) => p.category === product.category && p.id !== product.id);
  const images = [product.image, ...(product.gallery ?? [])];
  const current = images[Math.min(imgIdx, images.length - 1)] ?? product.image;
  return (
    <main className="page-product-detail">
      <section className="bg-white">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14">
          <Breadcrumb lang={lang} items={[
            { label: t.home, href: pageHref("home"), onClick: () => go("home") },
            { label: t.products, href: pageHref("products"), onClick: back },
            { label: name },
          ]} />
          <div className="mt-7 grid items-center gap-10 lg:grid-cols-2">
            <div>
              <p className="text-base font-bold uppercase tracking-[0.1em] text-[#1b4b96] sm:text-lg">{t[product.category]}</p>
              <h1 className="font-display mt-3 max-w-3xl text-4xl font-bold leading-tight tracking-tight sm:text-5xl">{name}</h1>
              <span className="tnum font-display mt-5 block text-2xl font-bold text-[#1b4b96]">{cmsPlain(lang, product.headline)}</span>
              <p className="mt-5 max-w-2xl text-lg leading-relaxed text-[var(--dim)]">{bi(product.tagline, lang)}</p>
              <a href={pageHref("contact")} onClick={(e) => spaNav(e, () => quote(`${name} · ${product.headline}`))}
                className="mt-8 inline-flex items-center gap-2 rounded-[6px] bg-[var(--ink)] px-7 py-3.5 font-bold text-white transition hover:bg-[#1b4b96]">
                {t.requestQuote}
              </a>
            </div>
            <div>
              <div className="relative h-80 overflow-hidden rounded-[6px] border border-[var(--border)] bg-white sm:h-[28rem]">
                <img src={cmsImg(current.src)} alt={bi(current.alt, lang)}
                  className="absolute inset-0 h-full w-full object-contain p-3 sm:p-4" />
              </div>
              {images.length > 1 && (
                <div className="mt-3 flex flex-wrap gap-3">
                  {images.map((im, i) => (
                    <button key={im.src} type="button" onClick={() => setImgIdx(i)}
                      aria-label={`${name} ${i + 1}`} aria-pressed={i === imgIdx}
                      className={`relative h-16 w-20 overflow-hidden rounded-[6px] border bg-white transition ${i === imgIdx ? "border-[#2456a6] ring-2 ring-[#2456a6]/30" : "border-[var(--border)] hover:border-[var(--ink)]/40"}`}>
                      <img src={cmsImg(im.src)} alt={bi(im.alt, lang)} loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-contain p-1.5" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16">
        <h2 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">{t.specifications}</h2>
        <div className="mt-7">
          {product.specTables.map((table, i) => (
            <SpecTableView key={i} table={table} lang={lang} />
          ))}
        </div>
        {product.features && product.features.length > 0 && (
          <>
            <h2 className="font-display mt-12 text-2xl font-bold tracking-tight">{copy.featuresTitle}</h2>
            <ul className="mt-5 grid gap-x-12 sm:grid-cols-2">
              {product.features.map((f) => (
                <li key={f.en} className="flex gap-3 py-3.5 text-sm leading-relaxed">
                  <span className="mt-[9px] h-px w-3 shrink-0 bg-[#2456a6]" aria-hidden="true" />{bi(f, lang)}
                </li>
              ))}
            </ul>
          </>
        )}
        {PRODUCT_GEO[product.id] && (
          <>
            <h2 className="font-display mt-14 text-2xl font-bold tracking-tight">{tr(lang, "Frequently asked questions", "常见问题")}</h2>
            <div className="mt-6 grid gap-3 md:grid-cols-2">
              {PRODUCT_GEO[product.id]!.faq.map((item) => (
                <details key={item.q.en} className="rounded-lg border border-[var(--border)] bg-white p-5">
                  <summary className="cursor-pointer font-semibold text-[var(--ink)]">{bi(item.q, lang)}</summary>
                  <p className="mt-3 text-sm leading-7 text-[var(--dim)]">{bi(item.a, lang)}</p>
                </details>
              ))}
            </div>
          </>
        )}
        {related.length > 0 && (
          <>
            <h2 className="font-display mt-14 text-2xl font-bold tracking-tight">{copy.relatedTitle}</h2>
            <div className="mt-7 grid gap-x-6 gap-y-12 sm:grid-cols-2 xl:grid-cols-3">
              {related.map((p) => (
                <ProductCard key={p.id} t={t} lang={lang} product={p} open={openProduct} compact />
              ))}
            </div>
          </>
        )}
      </section>
    </main>
  );
}

/* ---------- solutions ---------- */
function SolutionsPage({ t, lang, copy }: { t: Strings; lang: LangCode; copy: PageCopy }) {
  return (
    <main className="page-solutions">
      <PageHead title={t.solutionsTitle} sub={t.solutionsSub}
        image={{ src: headerSolutionsImg, focal: "object-[78%_50%]",
          alt: tr(lang, "Storage cabinet and charging post under a solar canopy charging an electric car", "光伏车棚下的储能柜与充电桩为电动汽车充电") }} />
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20">
        <SectionHead index="01" kicker={t.applications} title={t.applicationsTitle} />
        <div className="mt-12 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {areasList().map((a, i) => (
            <Reveal key={a.title.en} delay={(i % 4) * 60}>
              <article className="group flex h-full flex-col overflow-hidden rounded-[6px] bg-white">
                <div className="relative h-52 shrink-0 bg-white">
                  <img src={cmsImg(a.image.src)} alt={bi(a.image.alt, lang)} loading="lazy"
                    className="absolute inset-0 h-full w-full object-contain p-5" />
                </div>
                <div className="flex-1 p-6 pt-5">
                  <h3 className="font-display mt-1.5 text-lg font-bold leading-snug">{bi(a.title, lang)}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--dim)]">{bi(a.text, lang)}</p>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </section>
      <section className="bg-white py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <SectionHead index="02" kicker={t.solutions} title={copy.solutionBlocksTitle} />
          <Reveal delay={60}>
            <div className="mt-10 overflow-hidden rounded-[14px] sm:mt-12">
              <img src={cmsImg(solutionCompositionImg)} loading="lazy"
                alt={tr(lang, "Solar panels, a storage cabinet and a charging post powering an electric car at an industrial park", "工业园区光伏、储能柜与充电桩为电动汽车供电")}
                className="aspect-[4/3] w-full object-cover object-[68%_50%] sm:aspect-[21/9] sm:object-[50%_50%]" />
            </div>
          </Reveal>
          <div className="mt-6 grid gap-6 sm:mt-8 sm:grid-cols-2 xl:grid-cols-4">
            {copy.solutionBlocks.map((b, i) => (
              <Reveal key={b.title} delay={(i % 4) * 70} className="h-full">
                <article className="solution-card flex h-full flex-col rounded-[14px] border border-[var(--border)] bg-white p-6 sm:p-7">
                  <h3 className="font-display text-xl font-bold leading-snug">{b.title}</h3>
                  <ul className="mt-4 text-sm leading-relaxed text-[var(--dim)]">
                    {b.points.map((p) => (
                      <li key={p} className="py-1.5 first:pt-0 last:pb-0">{p}</li>
                    ))}
                  </ul>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}

/* ---------- manufacturing & quality: the single home for capacity,
   process photos, core technology and test equipment detail ---------- */
const PROCESS_PHOTOS: [string, number][] = [
  [processCellTestImg, 0],
  [processStackingImg, 1],
  [processScanningImg, 2],
  [processCleaningImg, 3],
  [processLaserImg, 4],
  [processInsulationImg, 5],
  [processLiftingImg, 6],
  [processChargeImg, 7],
];

/* Production-capacity cards: one photograph behind each figure, in the
   same order as copy.capacityStats — finished PACKs for daily output,
   assembly workstations for staffing, the long line view for line
   length, and a cell/module close-up for CTP + modules. */
const CAPACITY_CARD_IMAGES: { src: string; focal: string; altZh: string; altEn: string }[] = [
  { src: factoryFloorImg, focal: "object-[50%_62%]", altZh: "车间内成排的成品电池 PACK", altEn: "Rows of finished battery packs on the factory floor" },
  { src: processStackingImg, focal: "object-[50%_45%]", altZh: "PACK 装配线模组堆叠工位", altEn: "Module stacking workstations on the PACK assembly line" },
  { src: processChargeImg, focal: "object-[62%_50%]", altZh: "PACK 产线长景", altEn: "Long view down the PACK production line" },
  { src: cellsCloseupImg, focal: "object-[50%_55%]", altZh: "电芯模组与 BMS 特写", altEn: "Close-up of battery cells, module and BMS" },
];

function ManufacturingPage({ t, lang, copy }: { t: Strings; lang: LangCode; copy: PageCopy }) {
  return (
    <main className="page-manufacturing">
      <PageHead title={t.manufacturingTitle} sub={t.manufacturingSub}
        image={{ src: headerManufacturingImg, focal: "object-[75%_50%]",
          alt: tr(lang, "Robotic arms laser-welding battery modules on the PACK production line", "PACK 产线上机械臂激光焊接电池模组") }} />

      {/* 01 production capacity: image cards — the photograph fills the
          card behind the figure, a navy gradient deepens toward the
          bottom so the white value + label stay legible on every photo */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20">
        <SectionHead index="01" kicker={t.manufacturing} title={copy.capacityTitle} />
        <dl className="mt-10 grid grid-cols-2 gap-4 sm:mt-12 sm:gap-5 lg:grid-cols-4">
          {copy.capacityStats.map(([value, label], i) => {
            const image = CAPACITY_CARD_IMAGES[i] ?? CAPACITY_CARD_IMAGES[0];
            if (!image) return null;
            return (
              <Reveal key={label} delay={i * 70}>
                <div className="group relative isolate h-[210px] overflow-hidden rounded-[14px] bg-[var(--ink)] text-white shadow-[var(--shadow-soft)] sm:h-[260px] lg:h-[300px]">
                  <img src={cmsImg(image.src)} alt={tr(lang, image.altEn, image.altZh)} loading="lazy"
                    className={`absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-[1.04] ${image.focal}`} />
                  <div aria-hidden="true" className="absolute inset-0"
                    style={{ background: "linear-gradient(180deg, rgba(6,20,40,0.10) 0%, rgba(6,20,40,0.30) 42%, rgba(6,20,40,0.84) 100%)" }} />
                  <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6">
                    <dd className="tnum font-display text-[25px] font-bold leading-[1.08] tracking-tight [text-shadow:0_1px_14px_rgba(6,20,40,0.55)] sm:text-[32px] lg:text-[34px]">{value}</dd>
                    <dt className="mt-2 min-h-[4.05em] text-[13px] font-semibold leading-[1.35] text-white/90 sm:min-h-[2.7em] sm:text-sm">{label}</dt>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </dl>
      </section>

      {/* 02 inside the PACK line: all eight process steps */}
      <section className="bg-white py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <SectionHead index="02" kicker={t.manufacturing} title={copy.lineGalleryTitle} />
          <div className="mt-12 grid grid-cols-2 gap-x-5 gap-y-10 lg:grid-cols-4">
            {PROCESS_PHOTOS.map(([src, captionIndex], i) => {
              const caption = copy.processCaptions[captionIndex] ?? "";
              return (
                <Reveal key={caption} delay={(i % 4) * 60}>
                  <figure>
                    {/* All eight PACK line photos share ONE fixed height
                        per breakpoint via .process-photo in theme.css
                        (128 / 200 / 180 / 220px) — never the photo's own
                        aspect ratio, which differs per source file and
                        made the second row taller than the first.
                        object-cover crops to fill, without distortion. */}
                    <div className="process-photo">
                      <img src={cmsImg(src)} alt={caption} loading="lazy" />
                    </div>
                    <figcaption className="mt-3 flex items-baseline gap-2.5">
                      <span className="text-sm font-semibold leading-snug">{caption}</span>
                    </figcaption>
                  </figure>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* 03 core technology */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-24">
        <SectionHead index="03" kicker={t.quality} title={copy.techTitle} />
        <div className="mt-12 grid gap-x-12 gap-y-10 sm:grid-cols-2">
          {copy.tech.map((item, i) => (
            <Reveal key={item.title} delay={(i % 2) * 70}>
              <div className="h-full">
                <h3 className="font-display mt-2 text-lg font-bold">{item.title}</h3>
                <p className="mt-2 max-w-md text-sm leading-relaxed text-[var(--dim)]">{item.text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* 04 R&D and test equipment, its own section */}
      <section className="bg-white py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <SectionHead index="04" kicker={t.quality} title={copy.equipmentTitle} />
          <div className="mt-12 grid items-start gap-10 lg:grid-cols-2 lg:gap-14">
            <Reveal>
              <div className="overflow-hidden rounded-[14px]">
                <img src={cmsImg(rdTestLabImg)} alt={tr(lang, "Battery pack on a test bench connected by orange high-voltage cables to charge-discharge test cabinets", "电池包测试台架经橙色高压线束连接充放电测试柜")}
                  className="aspect-[16/11] w-full object-cover" loading="lazy" />
              </div>
            </Reveal>
            <Reveal delay={80}>
              <ul className="grid gap-x-10 sm:grid-cols-2">
                {copy.equipment.map((e) => (
                  <li key={e} className="flex items-baseline gap-3 border-b border-[var(--border)] py-3.5 text-[15px] font-semibold last:border-b-0 sm:[&:nth-last-child(2)]:border-b-0">
                    <span className="h-1.5 w-1.5 shrink-0 translate-y-[-2px] rounded-full bg-[var(--volt)]" aria-hidden="true" />{e}
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>
        </div>
      </section>

      {/* 05 delivery process in detail */}
      <section className="bg-[var(--ink)] py-20 text-white sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <SectionHead index="05" dark kicker={t.solutions} title={t.processTitle} />
          <ol className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {copy.process.map((step, i) => (
              <Reveal key={step.title} delay={(i % 3) * 70}>
                <li>
                  <p className="font-display mt-3 font-bold">{step.title}</p>
                  <p className="mt-1.5 text-sm leading-relaxed text-white/65">{step.text}</p>
                </li>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>
    </main>
  );
}

/* ---------- technology empowerment: turnkey PACK factory + own local brand.
   Customer-facing distillation of the program document — positioning,
   partners & markets, advantages, cooperation models & line tiers,
   delivery milestones, partnership roadmap, safeguards and channels. ---------- */
/* Country-card photos, aligned by index with copy.empowerment.markets. */
const MARKET_IMAGES = [
  marketTanzaniaImg, marketZambiaImg, marketGhanaImg, marketNigeriaImg,
  marketKenyaImg, marketBangladeshImg, marketIndonesiaImg, marketVietnamImg,
  marketMexicoImg,
];
/* Partner-type scene photos (crops of existing site imagery), aligned by
   index with copy.empowerment.partners. */
const PARTNER_IMAGES = [partnerEmobilityImg, partnerSolarImg, partnerProjectsImg];
const MILESTONE_IMAGES = [milestoneSurveyImg, milestoneBuildImg, milestoneInstallImg, milestoneProductionImg];

function EmpowermentPage({ t, lang, copy, go }: { t: Strings; lang: LangCode; copy: PageCopy; go: (p: Page) => void }) {
  const e = copy.empowerment;
  const card = "empowerment-card flex h-full flex-col rounded-[14px] border border-[var(--border)] bg-white p-6 sm:p-7";
  return (
    <main className="page-empowerment">
      <PageHead title={e.title} sub={e.sub}
        image={{ src: headerEmpowermentImg, focal: "object-[72%_50%]",
          alt: tr(lang, "Robotic arms laser-welding battery modules while engineers supervise the PACK line", "机械臂激光焊接电池模组，工程师在 PACK 产线旁监督") }} />

      {/* positioning: lead + three commitments beside the local-factory scene */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20">
        <div className="grid items-start gap-10 lg:grid-cols-2 lg:gap-14">
          <Reveal>
            <SectionHead title={e.positioningTitle} />
            <p className="mt-5 text-[17px] leading-[1.85] text-[var(--dim)]">{e.positioningLead}</p>
            <div className="mt-9 space-y-7">
              {e.positioningPoints.map((point) => (
                <div key={point.title}>
                  <h3 className="font-display text-lg font-bold tracking-tight">{point.title}</h3>
                  <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-[var(--dim)]">{point.text}</p>
                </div>
              ))}
            </div>
          </Reveal>
          <Reveal delay={80}>
            <div className="overflow-hidden rounded-[14px]">
              <img src={cmsImg(empowermentLocalImg)} loading="lazy"
                onError={(e) => { const t = e.currentTarget; if (!t.src.endsWith(factoryFloorImg)) t.src = factoryFloorImg; }}
                alt={tr(lang, "Local battery factory with solar panels, e-scooters, a battery-swap station and storage cabinets", "本地电池工厂：光伏、电动车、换电站与储能柜")}
                className="aspect-[4/3] w-full object-cover object-[62%_50%] lg:aspect-[5/4]" />
            </div>
          </Reveal>
        </div>
      </section>

      {/* who it is for + priority markets */}
      <section className="bg-white py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <SectionHead title={e.partnersTitle} />
          <Reveal delay={40}>
            <p className="mt-4 max-w-3xl text-[17px] leading-[1.8] text-[var(--dim)]">{e.partnersLead}</p>
          </Reveal>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {e.partners.map((partner, i) => (
              <Reveal key={partner.title} delay={i * 70} className="h-full">
                <article className="empowerment-card flex h-full flex-col overflow-hidden rounded-[14px] border border-[var(--border)] bg-white">
                  <img src={cmsImg(PARTNER_IMAGES[i] ?? partnerEmobilityImg)} loading="lazy"
                    alt={[
                      tr(lang, "Local battery factory with solar panels, e-scooters, a battery-swap station and storage cabinets", "本地电池工厂：光伏、电动车、换电站与储能柜"),
                      tr(lang, "Rooftop solar home with wall-mounted storage batteries", "屋顶光伏住宅与壁挂户用储能"),
                      tr(lang, "Aerial view of a containerized energy storage station", "储能电站航拍，橙白集装箱阵列"),
                    ][i] ?? partner.title}
                    className="aspect-[16/10] w-full object-cover" />
                  <div className="p-6 sm:p-7">
                    <h3 className="font-display text-xl font-bold leading-snug">{partner.title}</h3>
                    <p className="mt-3 text-sm leading-relaxed text-[var(--dim)]">{partner.text}</p>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
          <div className="mt-16 text-[var(--ink)]">
            <Reveal>
              <h3 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">{e.marketsTitle}</h3>
              <p className="mt-3 max-w-3xl text-[15px] leading-relaxed text-[var(--dim)]">{e.marketsText}</p>
            </Reveal>
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {cmsCollection("markets", e.markets.map((market, i) => ({ ...market, image: MARKET_IMAGES[i] ?? "", key: `market-${i}` })), (m) => m.key)
                .concat((cmsCustom().markets ?? []).map((m, i) => ({ name: m.name, region: m.region, image: m.image, key: `custom-market-${i}` })))
                .map((market, i) => (
                <Reveal key={market.key} delay={(i % 3) * 70} className="h-full">
                  <article className="empowerment-card flex h-full flex-col overflow-hidden rounded-[14px] border border-[var(--border)] bg-white text-[var(--ink)]">
                    <img src={cmsImg(market.image)} loading="lazy"
                      alt={market.name}
                      className="aspect-[16/10] w-full object-cover" />
                    <div className="p-5">
                      <p className="text-sm font-bold uppercase tracking-[0.08em] text-[#0e7d90]">{market.region}</p>
                      <h4 className="font-display mt-1.5 text-xl font-bold leading-snug">{market.name}</h4>
                    </div>
                  </article>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* core advantages */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20">
        <SectionHead title={e.advantagesTitle} />
        <div className="mt-10 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {e.advantages.map((item, i) => (
            <Reveal key={item.title} delay={(i % 3) * 70} className="h-full">
              <article className={card}>
                <span className="h-1.5 w-8 rounded-full bg-[var(--volt)]" aria-hidden="true" />
                <h3 className="font-display mt-4 text-xl font-bold leading-snug">{item.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-[var(--dim)]">{item.text}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </section>

      {/* cooperation models + line tiers */}
      <section className="bg-[var(--ink)] py-14 text-white sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <SectionHead dark title={e.modelsTitle} />
          <Reveal delay={40}>
            <p className="mt-4 max-w-3xl text-[17px] leading-[1.8] text-white/70">{e.modelsLead}</p>
          </Reveal>
          <div className="mt-10 grid gap-x-10 gap-y-9 md:grid-cols-2 xl:grid-cols-3">
            {e.models.map((model, i) => (
              <Reveal key={model.title} delay={(i % 3) * 70}>
                <div className="home-process-step h-full rounded-md bg-white/[0.05] p-6">
                  <h3 className="font-display text-lg font-bold tracking-tight">{model.title}</h3>
                  <p className="mt-2.5 text-sm leading-6 text-white/65">{model.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
          <h3 className="font-display mt-14 text-2xl font-bold tracking-tight">{e.tiersTitle}</h3>
          <div className="mt-7 grid gap-6 md:grid-cols-3">
            {e.tiers.map((tier, i) => (
              <Reveal key={tier.title} delay={i * 70} className="h-full">
                <article className="h-full rounded-[14px] bg-white p-6 text-[var(--ink)] sm:p-7">
                  <h4 className="font-display text-lg font-bold leading-snug">{tier.title}</h4>
                  <p className="mt-2.5 text-sm leading-relaxed text-[var(--dim)]">{tier.text}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* delivery milestones */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20">
        <SectionHead title={e.milestonesTitle} />
        <ol className="mt-10 grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
          {e.milestones.map((stage, i) => (
            <Reveal key={stage.title} delay={i * 70} className="h-full">
              <li className="empowerment-card flex h-full flex-col overflow-hidden rounded-[14px] border border-[var(--border)] bg-white">
                <img src={cmsImg(MILESTONE_IMAGES[i])} loading="lazy" alt={stage.title}
                  className="aspect-[16/10] w-full object-cover" />
                <div className="p-6">
                  <span className="block h-1.5 w-8 rounded-full bg-[var(--volt)]" aria-hidden="true" />
                  <h3 className="font-display mt-4 text-lg font-bold leading-snug">{stage.title}</h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[var(--dim)]">{stage.text}</p>
                </div>
              </li>
            </Reveal>
          ))}
        </ol>
      </section>

      {/* partnership roadmap */}
      <section className="bg-white py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <SectionHead title={e.roadmapTitle} />
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {e.roadmap.map((phase, i) => (
              <Reveal key={phase.title} delay={i * 70} className="h-full">
                <article className="empowerment-card flex h-full flex-col rounded-[14px] border border-[var(--border)] bg-white">
                  <div className="p-6 sm:p-7">
                    <span className="block h-1.5 w-8 rounded-full bg-[var(--volt)]" aria-hidden="true" />
                    <h3 className="font-display mt-4 text-xl font-bold leading-snug">{phase.title}</h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-[var(--dim)]">{phase.text}</p>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* safeguards */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20">
        <SectionHead title={e.safeguardsTitle} />
        <Reveal delay={40}>
          <p className="mt-4 max-w-3xl text-[17px] leading-[1.8] text-[var(--dim)]">{e.safeguardsLead}</p>
        </Reveal>
        <div className="mt-10 grid gap-x-10 gap-y-9 sm:grid-cols-2 xl:grid-cols-3">
          {e.safeguards.map((item, i) => (
            <Reveal key={item.title} delay={(i % 3) * 60}>
              <div>
                <h3 className="font-display text-lg font-bold tracking-tight">{item.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[var(--dim)]">{item.text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* channels to meet us */}
      <section className="bg-white py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="grid items-start gap-10 lg:grid-cols-2 lg:gap-14">
            <Reveal>
              <SectionHead title={e.connectTitle} />
              <p className="mt-5 max-w-xl text-[17px] leading-[1.85] text-[var(--dim)]">{e.connectText}</p>
            </Reveal>
            <Reveal delay={80}>
              <ul className="grid gap-x-10 sm:grid-cols-2">
                {e.connectItems.map((item) => (
                  <li key={item} className="flex items-baseline gap-3 border-b border-[var(--border)] py-4 text-[15px] font-semibold">
                    <span className="h-1.5 w-1.5 shrink-0 translate-y-[-2px] rounded-full bg-[var(--volt)]" aria-hidden="true" />{item}
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>
        </div>
      </section>

      {/* quote CTA: light band above the dark footer, like Home/About */}
      <section className="bg-[#e8eef6] py-14 text-[var(--ink)] sm:py-16">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-10 gap-y-7 px-4 sm:px-6">
          <div className="max-w-2xl">
            <h2 className="font-display text-2xl font-bold tracking-tight sm:text-[32px]">{e.ctaTitle}</h2>
            <p className="mt-3 text-base leading-relaxed text-[#3d4f6b]">{e.ctaText}</p>
          </div>
          <a href={pageHref("contact")} onClick={(e) => spaNav(e, () => go("contact"))} 
            className="inline-flex shrink-0 items-center gap-2 rounded-[6px] bg-[var(--ink)] px-8 py-4 text-base font-bold text-white transition hover:bg-[#1b4b96]">
            {t.getQuote}
          </a>
        </div>
      </section>
    </main>
  );
}

/* ---------- cases: every project with its site photo from the profile;
   partner / group projects keep their label above the title ---------- */
function CasesPage({ t, lang, copy }: { t: Strings; lang: LangCode; copy: PageCopy }) {
  return (
    <main className="page-cases">
      <PageHead title={lang === "en" || lang === "zh-Hans" || lang === "zh-Hant" ? tr(lang, "Energy Storage Project Case Studies", "储能项目案例") : t.cases} sub={copy.casesIntro}
        image={{ src: headerCasesImg, focal: "object-[68%_55%]",
          alt: tr(lang, "Aerial view of a solar plant and energy storage project site", "航拍光伏电站与储能系统项目现场") }} />
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20">
        <div className="grid gap-x-6 gap-y-12 md:grid-cols-2 xl:grid-cols-3">
          {casesList().map((c, i) => (
            <Reveal key={c.title.en} delay={(i % 3) * 70}>
              <article className="group flex h-full flex-col overflow-hidden rounded-[6px] bg-white">
                <div className="relative h-60 shrink-0 overflow-hidden bg-[#edf1f6]">
                  <img src={cmsImg(c.image.src)} alt={bi(c.image.alt, lang)} loading="lazy"
                    className="absolute inset-0 h-full w-full object-cover" />
                </div>
                <div className="flex flex-1 flex-col p-7 pt-6">
                  {c.partner && (
                    <p className="text-[15px] font-bold uppercase tracking-[0.08em] text-[#1b4b96]">
                      {copy.casePartnerLabel}
                    </p>
                  )}
                  <h2 className="font-display mt-1.5 text-xl font-bold leading-snug tracking-tight">{bi(c.title, lang)}</h2>
                  <p className="tnum font-display mt-2 text-2xl font-bold tracking-tight text-[#1b4b96]">{cmsPlain(lang, c.scale)}</p>
                  <dl className="mt-5 flex-1 space-y-4 text-sm leading-relaxed">
                    <div>
                      <dt className="text-sm font-bold uppercase tracking-[0.06em] text-[var(--dim)]">{copy.caseConfigLabel}</dt>
                      <dd className="tnum mt-1 font-semibold">{bi(c.config, lang)}</dd>
                    </div>
                    <div>
                      <dt className="text-sm font-bold uppercase tracking-[0.06em] text-[var(--dim)]">{copy.caseLogicLabel}</dt>
                      <dd className="mt-1 text-[var(--dim)]">{bi(c.logic, lang)}</dd>
                    </div>
                  </dl>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </section>
    </main>
  );
}

/* Article categories are stored in English; display them in the
   visitor's language. Unknown (admin-typed) categories show as stored. */
const ARTICLE_CATEGORIES = ["Company News", "Engineering", "Products", "Applications", "Quality"] as const;
function categoryLabel(lang: LangCode, t: Strings, category: string): string {
  switch (category) {
    case "Company News": return tr(lang, "Company News", "公司新闻");
    case "Engineering": return tr(lang, "Engineering", "工程技术");
    case "Products": return t.products;
    case "Applications": return t.applications;
    case "Quality": return tr(lang, "Quality", "质量");
    default: return category;
  }
}

/* ---------- resources (articles from admin) ---------- */
function ResourcesPage({ t, lang, openArticle }: { t: Strings; lang: LangCode; openArticle: (id: number) => void }) {
  const articles = useQuery({ queryKey: ["articles"], queryFn: () => api.listArticles({ limit: 60 }) });
  const sorted = useMemo(() => {
    const rows = articles.data?.articles ?? [];
    const rank = (a: Article) => (a.language === lang ? 0 : a.language === "en" ? 1 : 2);
    return [...rows].sort((a, b) => rank(a) - rank(b) || b.id - a.id);
  }, [articles.data, lang]);
  const fmt = (iso: string) =>
    new Intl.DateTimeFormat(lang, { year: "numeric", month: "short", day: "numeric" }).format(new Date(iso));
  return (
    <main className="page-resources">
      <PageHead title={t.resourcesTitle} sub={t.resourcesSub}
        image={{ src: headerResourcesImg, focal: "object-[82%_50%]",
          alt: tr(lang, "Home with rooftop solar and a wall-mounted residential storage battery at dusk", "黄昏时带屋顶光伏的住宅与墙挂式户用储能电池") }} />
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20">
        {articles.isPending ? (
          <p className="text-[var(--dim)]">…</p>
        ) : sorted.length === 0 ? (
          <Reveal><p className="rounded-[6px] border border-dashed border-[var(--border)] bg-white px-6 py-12 text-center text-[var(--dim)]">{t.noArticles}</p></Reveal>
        ) : (
          <div className="grid gap-x-12 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {sorted.map((a, i) => (
              <Reveal key={a.id} delay={(i % 3) * 70}>
                <article className="flex h-full flex-col">
                  <div className="flex flex-wrap items-center gap-2 text-sm font-bold uppercase tracking-[0.06em] text-[var(--dim)]">
                    <span className="text-[#2456a6]">{categoryLabel(lang, t, a.category)}</span>
                    <span aria-hidden="true">·</span><time dateTime={a.createdAt}>{fmt(a.createdAt)}</time>
                    {a.language !== lang && (
                      <span className="border border-[var(--border)] px-2 py-0.5 normal-case tracking-normal text-[#1b4b96]">
                        {a.language === "en" ? t.englishVersion : langMeta(isLangCode(a.language) ? a.language : "en").native}
                      </span>
                    )}
                  </div>
                  <h2 className="font-display mt-3 text-xl font-bold leading-snug">{a.title}</h2>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-[var(--dim)]">{a.excerpt}</p>
                  <a href={articleHref(a.id)} onClick={(e) => spaNav(e, () => openArticle(a.id))} 
                    className="mt-5 inline-flex items-center gap-2 self-start text-sm font-bold text-[#1b4b96] transition hover:text-[var(--ink)]">
                    {t.readMore}
                  </a>
                </article>
              </Reveal>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

/* ---------- contact / quote ---------- */
/* Business contacts (sales managers): name / WeChat / mobile stay verbatim
   in every language; only the labels localize. Editable in admin settings. */
function businessContacts() {
  return [
    { name: cmsSetting("contact1Name", "李经理"), wechat: cmsSetting("contact1Wechat", "song_414"), mobile: cmsSetting("contact1Mobile", "+86 18168798052") },
    { name: cmsSetting("contact2Name", "孙经理"), wechat: cmsSetting("contact2Wechat", "Hanghang-S"), mobile: cmsSetting("contact2Mobile", "+86 15055355327") },
  ];
}
function BusinessContacts({ lang }: { lang: LangCode }) {
  const label = "shrink-0 text-sm font-bold uppercase tracking-[0.06em] text-[var(--dim)]";
  return (
    <div>
      <h3 className="font-display text-lg font-bold">{tr(lang, "Business contacts", "业务联系人")}</h3>
      <ul className="mt-3 divide-y divide-[var(--border)]">
        {businessContacts().map((c) => (
          <li key={c.mobile} className="flex flex-wrap items-baseline gap-x-5 gap-y-0.5 py-3 text-sm">
            <span className="font-display min-w-14 font-bold text-[var(--text)]">{c.name}</span>
            <span className="flex items-baseline gap-2">
              <span className={label}>{tr(lang, "WeChat", "微信")}</span>
              <span className="break-all font-semibold text-[var(--text)]">{c.wechat}</span>
            </span>
            <span className="ms-auto flex items-baseline gap-2">
              <span className={label}>{tr(lang, "Mobile", "手机")}</span>
              <a href={cnPhoneHref(c.mobile)}
                className="tnum py-0.5 font-bold text-[#1b4b96] hover:text-[var(--ink)]">
                {formatCnPhone(c.mobile)}
              </a>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function QuoteForm({ t, lang, copy, prefill, clearPrefill }: {
  t: Strings; lang: LangCode; copy: PageCopy; prefill: string; clearPrefill: () => void;
}) {
  const [form, setForm] = useState({
    name: "", email: "", company: "", country: "", application: "",
    voltageCapacity: "", quantity: "", message: "", website: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sent, setSent] = useState(false);
  useEffect(() => {
    if (prefill) setForm((f) => ({ ...f, voltageCapacity: prefill }));
  }, [prefill]);
  const submit = useMutation({
    mutationFn: () => api.submitInquiry({ ...form, locale: lang }),
    onSuccess: () => { setSent(true); clearPrefill(); },
    onError: () => setErrors({ form: tr(lang, "Something went wrong. Please try again.", "提交失败，请重试。") }),
  });
  const set = (k: keyof typeof form) => (e: { target: { value: string } }) => {
    setForm((f) => ({ ...f, [k]: e.target.value }));
    setErrors((er) => ({ ...er, [k]: "" }));
  };
  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const er: Record<string, string> = {};
    if (!form.name.trim()) er.name = t.fRequired;
    if (!form.email.trim()) er.email = t.fRequired;
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) er.email = t.fInvalidEmail;
    if (!form.country.trim()) er.country = t.fRequired;
    if (!form.message.trim() && !form.voltageCapacity.trim()) er.message = t.fRequired;
    setErrors(er);
    if (Object.keys(er).length === 0) submit.mutate();
  };
  const field = "w-full rounded-[6px] border border-[var(--border)] bg-white px-4 py-3 text-base outline-none transition focus:border-[#2456a6] focus:ring-2 focus:ring-[#2456a6]/20";
  const label = "mb-1.5 block text-[13px] font-bold";
  const err = (k: string) => errors[k] ? <p role="alert" className="mt-1.5 text-sm font-semibold text-[#c2410c]">{errors[k]}</p> : null;

  return (
    <section className="bg-[#eef3f9] py-20 sm:py-24">
      <div className="mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-[1fr_1.25fr]">
        <div>
          <SectionHead kicker={t.contact} title={t.quoteTitle} />
          <Reveal delay={100}>
            <ul className="mt-9 space-y-4 text-sm text-[var(--dim)]">
              <li className="flex items-center gap-3"><span className="h-px w-4 shrink-0 bg-[var(--volt)]" aria-hidden="true" />{t.heroResponse}</li>
              <li className="flex items-center gap-3"><span className="h-px w-4 shrink-0 bg-[var(--volt)]" aria-hidden="true" />{tr(lang, "NDA available on request", "可按需签署保密协议（NDA）")}</li>
              <li className="flex items-center gap-3"><span className="h-px w-4 shrink-0 bg-[var(--volt)]" aria-hidden="true" />{tr(lang, "Drawings, BOM or a sample photo help us quote faster", "提供图纸、BOM 或样品照片，报价更快捷")}</li>
            </ul>
            <div className="mt-10 space-y-5">
              <h3 className="font-display text-lg font-bold">{copy.contactInfoTitle}</h3>
              <p className="font-semibold">{companyName(lang)}</p>
              <dl className="space-y-6 text-sm">
                <div>
                  <dt className="text-sm font-bold uppercase tracking-[0.06em] text-[var(--dim)]">{copy.emailLabel}</dt>
                  <dd className="mt-1"><a className="font-bold text-[#1b4b96] underline decoration-[var(--volt)] underline-offset-4 hover:text-[var(--ink)]" href={`mailto:${cmsSetting("email", CONTACT_EMAIL)}`}>{cmsSetting("email", CONTACT_EMAIL)}</a></dd>
                </div>
                <div>
                  <dt className="text-sm font-bold uppercase tracking-[0.06em] text-[var(--dim)]">{copy.phoneLabel}</dt>
                  <dd className="tnum mt-1"><a className="font-semibold text-[var(--text)] hover:text-[#1b4b96]" href={cnPhoneHref(cmsSetting("phone", CONTACT_PHONE))}>{formatCnPhone(cmsSetting("phone", CONTACT_PHONE))}</a></dd>
                </div>
                <div>
                  <dt className="text-sm font-bold uppercase tracking-[0.06em] text-[var(--dim)]">{copy.addressLabel}</dt>
                  <dd className="mt-1 max-w-md leading-relaxed text-[var(--dim)]">{addressLine(lang)}</dd>
                </div>
              </dl>
            </div>
            <div className="mt-10 border-t border-[var(--border)] pt-8">
              <BusinessContacts lang={lang} />
            </div>
          </Reveal>
        </div>
        <Reveal delay={120}>
          <div className="rounded-[14px] border border-[var(--border)] bg-white p-6 text-[var(--text)] shadow-[0_14px_36px_rgba(15,35,65,0.09)] sm:p-9">
            {sent ? (
              <div className="py-10 text-center" role="status">
                <span className="mx-auto grid h-16 w-16 place-items-center rounded-[6px] bg-[#e9f1fb] text-[#1b4b96]">
                  <svg viewBox="0 0 24 24" className="h-8 w-8" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true"><path d="m4.5 12.5 5 5 10-11" strokeLinecap="round" strokeLinejoin="round" /></svg>
                </span>
                <h3 className="font-display mt-5 text-2xl font-bold">{t.fSuccessTitle}</h3>
                <p className="mx-auto mt-2 max-w-sm text-[var(--dim)]">{t.fSuccessSub}</p>
                <button type="button"
                  onClick={() => { setSent(false); setForm({ name: "", email: "", company: "", country: "", application: "", voltageCapacity: "", quantity: "", message: "", website: "" }); }}
                  className="mt-7 rounded-[6px] border border-[var(--border)] bg-white px-6 py-3 text-sm font-bold transition hover:border-[var(--ink)]/40">
                  {t.fSendAnother}
                </button>
              </div>
            ) : (
              <form onSubmit={onSubmit} noValidate>
                <div className="grid gap-5 sm:grid-cols-2">
                  <div className="absolute -left-[10000px] top-auto h-px w-px overflow-hidden" aria-hidden="true">
                    <label htmlFor="q-website">{tr(lang, "Leave this field empty", "请勿填写此字段")}</label>
                    <input id="q-website" {...FIELDS.submitInquiry.website} name="website" tabIndex={-1} autoComplete="off"
                      value={form.website} onChange={set("website")} />
                  </div>
                  <div><label className={label} htmlFor="q-name">{t.fName} *</label>
                    <input id="q-name" {...FIELDS.submitInquiry.name} className={field} autoComplete="name" value={form.name} onChange={set("name")} />{err("name")}</div>
                  <div><label className={label} htmlFor="q-email">{t.fEmail} *</label>
                    <input id="q-email" {...FIELDS.submitInquiry.email} className={field} autoComplete="email" value={form.email} onChange={set("email")} />{err("email")}</div>
                  <div><label className={label} htmlFor="q-company">{t.fCompany}</label>
                    <input id="q-company" {...FIELDS.submitInquiry.company} className={field} autoComplete="organization" value={form.company} onChange={set("company")} /></div>
                  <div><label className={label} htmlFor="q-country">{t.fCountry} *</label>
                    <input id="q-country" {...FIELDS.submitInquiry.country} className={field} autoComplete="country-name" value={form.country} onChange={set("country")} />{err("country")}</div>
                  <div><label className={label} htmlFor="q-app">{t.fApplication}</label>
                    <select id="q-app" className={field} value={form.application} onChange={set("application")}>
                      <option value="">—</option>
                      {copy.quoteApps.map((a) => <option key={a.value} value={a.value}>{a.label}</option>)}
                    </select></div>
                  <div><label className={label} htmlFor="q-vc">{t.fVoltageCapacity}</label>
                    <input id="q-vc" {...FIELDS.submitInquiry.voltageCapacity} className={field} placeholder="48 V / 100 Ah" value={form.voltageCapacity} onChange={set("voltageCapacity")} /></div>
                  <div className="sm:col-span-2"><label className={label} htmlFor="q-qty">{t.fQuantity}</label>
                    <input id="q-qty" {...FIELDS.submitInquiry.quantity} className={field} placeholder={tr(lang, "e.g. 500 pcs / year", "如：500 套/年")} value={form.quantity} onChange={set("quantity")} /></div>
                  <div className="sm:col-span-2"><label className={label} htmlFor="q-msg">{t.fMessage}</label>
                    <textarea id="q-msg" {...FIELDS.submitInquiry.message} rows={4} className={field} value={form.message} onChange={set("message")} />{err("message")}</div>
                </div>
                {errors.form && <p role="alert" className="mt-4 text-sm font-semibold text-[#c2410c]">{errors.form}</p>}
                <button type="submit" disabled={submit.isPending}
                  className="mt-7 inline-flex w-full items-center justify-center gap-2 rounded-[6px] bg-[var(--ink)] py-4 text-base font-bold text-white transition hover:bg-[#1b4b96] disabled:opacity-60 sm:w-auto sm:px-10">
                  {submit.isPending ? t.fSending : t.fSubmit}
                </button>
              </form>
            )}
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function ContactPage({ t, lang, copy, prefill, clearPrefill }: {
  t: Strings; lang: LangCode; copy: PageCopy; prefill: string; clearPrefill: () => void;
}) {
  const [open, setOpen] = useState(0);
  return (
    <main>
      <PageHead title={lang === "en" || lang === "zh-Hans" || lang === "zh-Hant" ? tr(lang, "Contact Our Lithium Battery Pack Supplier Team", "联系锂电池 PACK 供应商") : t.contact}
        image={{ src: headerContactImg, focal: "object-[80%_50%]",
          alt: tr(lang, "Engineer inspecting an open energy storage cabinet beside a solar plant", "工程师在光伏电站旁检查打开的储能柜") }} />
      <QuoteForm t={t} lang={lang} copy={copy} prefill={prefill} clearPrefill={clearPrefill} />
      <section className="bg-white py-20 sm:py-24">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <SectionHead kicker="FAQ" title={t.faqTitle} />
          <div className="mt-9 divide-y divide-[var(--border)] border-y border-[var(--border)]">
            {copy.faq.map((f, i) => (
              <div key={f.q}>
                <button type="button" aria-expanded={open === i} onClick={() => setOpen(open === i ? -1 : i)}
                  className="flex w-full items-center justify-between gap-4 py-5 text-start">
                  <span className="font-display text-base font-bold sm:text-lg">{f.q}</span>
                  <span className={`shrink-0 transition-transform ${open === i ? "rotate-180" : ""}`}>{I.chev}</span>
                </button>
                {open === i && <p className="max-w-3xl pb-6 text-sm leading-relaxed text-[var(--dim)] sm:text-base">{f.a}</p>}
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}

/* ---------- footer ---------- */
function Footer({ t, lang, go, goAdmin, openScenario }: {
  t: Strings; lang: LangCode; go: (p: Page) => void; goAdmin: () => void;
  openScenario: (key: ScenarioKey) => void;
}) {
  const [legal, setLegal] = useState<"privacy" | null>(null);
  return (
    <footer className="border-t border-white/10 bg-[var(--ink)] pb-28 pt-14 text-white sm:pb-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="grid gap-10 pt-12 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.1fr]">
          <div>
            <p>
              <img src={cmsImg(logoWhiteImg)} alt={`${BRAND} ${BRAND_CN}`} className="h-14 w-auto sm:h-16" />
            </p>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/65">{t.footerTag}</p>
            <p className="mt-3 text-sm text-white/50">{cmsSetting("slogan", SLOGAN)}</p>
          </div>
          <nav aria-label={tr(lang, "Footer", "页脚导航")} className="space-y-2.5 text-sm font-semibold">
            {([[t.home, "home"], [t.about, "about"], [t.products, "products"], [t.solutions, "solutions"],
               [t.manufacturing, "manufacturing"], [tr(lang, "Technology Empowerment", "技术赋能"), "empowerment"],
               [t.cases, "cases"], [t.resources, "resources"], [t.contact, "contact"]] as [string, Page][]).map(([label, p]) => (
              <p key={p}><a href={pageHref(p)} onClick={(e) => spaNav(e, () => go(p))}  className="text-white/75 transition hover:text-white">{label}</a></p>
            ))}
          </nav>
          <nav aria-label={tr(lang, "Application scenarios", "应用场景")} className="space-y-2.5 text-sm font-semibold">
            <p className="text-[15px] font-bold uppercase tracking-[0.06em] text-white/60">{tr(lang, "Application scenarios", "应用场景")}</p>
            {HOME_HERO_SLIDES.map((slide) => (
              <p key={slide.scenario}>
                <a href={scenarioHref(slide.scenario)} onClick={(e) => spaNav(e, () => openScenario(slide.scenario))}  className="text-white/75 transition hover:text-white">
                  {bi(slide.tab, lang)}
                </a>
              </p>
            ))}
          </nav>
          <div className="space-y-4 text-sm">
            <p className="font-semibold text-white/85">{companyName(lang)}</p>
            <p><a href={`mailto:${cmsSetting("email", CONTACT_EMAIL)}`} className="font-semibold text-white/75 hover:text-white">{cmsSetting("email", CONTACT_EMAIL)}</a></p>
            <p className="tnum"><a href={cnPhoneHref(cmsSetting("phone", CONTACT_PHONE))} className="text-white/75 hover:text-white">{formatCnPhone(cmsSetting("phone", CONTACT_PHONE))}</a></p>
            <p className="max-w-xs leading-relaxed text-white/50">{addressLine(lang)}</p>
          </div>
        </div>
        {legal && (
          <div className="mt-10 rounded-[6px] border border-white/15 bg-white/5 p-6 text-sm leading-relaxed text-white/75" role="region" aria-label={t.privacy}>
            <div className="flex items-start justify-between gap-4">
              <h3 className="font-display text-base font-bold text-white">{t.privacy}</h3>
              <button type="button" aria-label={t.close} onClick={() => setLegal(null)} className="text-white/60 hover:text-white">{I.x}</button>
            </div>
            <p className="mt-3">
              {tr(lang, "We use the details you submit through the inquiry form only to respond to your request and prepare a quotation. We do not sell personal data. Language preference is stored on your device; country-level lookup is used only to suggest a display language and is not stored. Contact us to access or delete your data.", "我们仅将您通过询价表单提交的信息用于回复您的需求与准备报价，不会出售个人数据。语言偏好保存在您的设备上；国家级定位仅用于推荐显示语言，不会被存储。如需查询或删除您的数据，请联系我们。")}
            </p>
          </div>
        )}
        <div className="mt-12 flex flex-wrap items-center gap-x-6 gap-y-3 pt-6 text-xs text-white/50">
          <span>© {new Date().getFullYear()} {companyName(lang)} {t.rights}</span>
          <button type="button" onClick={() => setLegal("privacy")} className="font-semibold hover:text-white">{t.privacy}</button>
          <button type="button" onClick={goAdmin} className="ms-auto font-semibold hover:text-white">{tr(lang, "Admin", "后台")}</button>
        </div>
      </div>
    </footer>
  );
}

function ArticleView({ t, lang, id, back, go, goContact }: {
  t: Strings; lang: LangCode; id: number; back: () => void; go: (p: Page) => void; goContact: () => void;
}) {
  const articles = useQuery({ queryKey: ["articles"], queryFn: () => api.listArticles({ limit: 60 }) });
  const article = articles.data?.articles.find((a) => a.id === id);
  useEffect(() => {
    if (!article) return;
    const title = `${article.title} | ${BRAND}`;
    const descriptionText = article.excerpt || article.title;
    const path = `/article/${article.id}`;
    applySeo({
      title,
      description: descriptionText,
      path,
      lang,
      ogType: "article",
      jsonLd: [
        webPageLd(title, descriptionText, path, lang),
        breadcrumbLd([
          { name: t.home, path: "/" },
          { name: t.resources, path: "/resources" },
          { name: article.title, path },
        ], lang),
        articleLd({
          title: article.title,
          description: descriptionText,
          path,
          lang: article.language,
          category: article.category,
          datePublished: article.createdAt,
          dateModified: article.updatedAt,
        }),
      ],
    });
  }, [article, lang, t.home, t.resources]);
  const fmt = (iso: string) =>
    new Intl.DateTimeFormat(lang, { year: "numeric", month: "long", day: "numeric" }).format(new Date(iso));
  return (
    <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16 page-article">
      {article ? (
        <Breadcrumb lang={lang} items={[
          { label: t.home, href: pageHref("home"), onClick: () => go("home") },
          { label: t.resources, href: pageHref("resources"), onClick: back },
          { label: article.title },
        ]} />
      ) : (
        <a href={pageHref("resources")} onClick={(e) => spaNav(e, back)} className="inline-flex items-center gap-2 text-sm font-bold text-[#1b4b96]">
          <span className="rotate-180 rtl:rotate-0">{I.arrow}</span>{t.backResources}
        </a>
      )}
      {articles.isPending ? <h1 className="mt-10 text-[var(--dim)]">{t.resourcesTitle}</h1> : !article ? (
        <h1 className="mt-10 text-[var(--dim)]">{t.noArticles}</h1>
      ) : (
        <article className="mt-8">
          <p className="text-sm font-bold uppercase tracking-[0.06em] text-[var(--dim)]">
            <span className="text-[#2456a6]">{categoryLabel(lang, t, article.category)}</span> · <time dateTime={article.createdAt}>{fmt(article.createdAt)}</time>
          </p>
          <h1 className="font-display mt-3 text-3xl font-bold leading-tight tracking-tight sm:text-4xl">{article.title}</h1>
          {article.excerpt && <p className="mt-4 text-lg leading-relaxed text-[var(--dim)]">{article.excerpt}</p>}
          <div className="mt-8 space-y-5 text-base leading-[1.85]">
            {article.body.split(/\n{2,}/).filter(Boolean).map((para, i) => <p key={i}>{para}</p>)}
          </div>
          <a href={pageHref("contact")} onClick={(e) => spaNav(e, goContact)} 
            className="mt-12 inline-flex items-center gap-2 rounded-[6px] bg-[var(--ink)] px-7 py-3.5 font-bold text-white transition hover:bg-[#1b4b96]">
            {t.getQuote}
          </a>
        </article>
      )}
    </main>
  );
}

/* ---------- admin: standalone back-office shell (dark sidebar + light
   work area), deliberately independent of the public site's header,
   footer and page styling. Follows the selected site language. ---------- */
const AI = {
  grid: <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true"><rect x="3.5" y="3.5" width="7" height="7" rx="1.5" /><rect x="13.5" y="3.5" width="7" height="7" rx="1.5" /><rect x="3.5" y="13.5" width="7" height="7" rx="1.5" /><rect x="13.5" y="13.5" width="7" height="7" rx="1.5" /></svg>,
  inbox: <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true"><path d="M4 5h16v11h-5l-1.5 2.5h-3L9 16H4z" strokeLinejoin="round" /><path d="M4 13h5l1.5 2.5h3L15 13h5" strokeLinejoin="round" /></svg>,
  article: <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true"><path d="M6 3.5h9L19 7v13.5H6z" strokeLinejoin="round" /><path d="M14.5 3.5V7.5H19M9 11h6M9 14.5h6M9 18h4" strokeLinecap="round" strokeLinejoin="round" /></svg>,
  layers: <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true"><path d="m12 3.5 8.5 4.5L12 12.5 3.5 8z" strokeLinejoin="round" /><path d="m4.5 12.5 7.5 4 7.5-4M4.5 16.5l7.5 4 7.5-4" strokeLinejoin="round" /></svg>,
  external: <svg viewBox="0 0 24 24" className="h-4.5 w-4.5 shrink-0" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true"><path d="M14 4h6v6M20 4l-9 9M19 13.5V20H4V5h6.5" strokeLinecap="round" strokeLinejoin="round" /></svg>,
  logout: <svg viewBox="0 0 24 24" className="h-4.5 w-4.5 shrink-0" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true"><path d="M14 4H6v16h8M10 12h10M16.5 8l4 4-4 4" strokeLinecap="round" strokeLinejoin="round" /></svg>,
};
function statusLabel(lang: LangCode, status: Inquiry["status"]): string {
  switch (status) {
    case "new": return tr(lang, "New", "新询价");
    case "read": return tr(lang, "Read", "已查看");
    case "replied": return tr(lang, "Replied", "已回复");
    case "archived": return tr(lang, "Archived", "已归档");
  }
}
const STATUS_STYLE: Record<Inquiry["status"], string> = {
  new: "bg-[#e9f1fb] text-[#1b4b96]", read: "bg-slate-100 text-slate-600",
  replied: "bg-sky-50 text-sky-700", archived: "bg-zinc-100 text-zinc-500",
};

function downloadInquiryCsv(rows: Inquiry[], lang: LangCode) {
  const A = (en: string, zh: string) => tr(lang, en, zh);
  const columns: [string, keyof Inquiry][] = [
    [A("ID", "编号"), "id"], [A("Name", "姓名"), "name"], [A("Email", "邮箱"), "email"], [A("Company", "公司"), "company"],
    [A("Country / Region", "国家/地区"), "country"], [A("Application", "应用"), "application"], [A("Voltage & capacity", "电压与容量"), "voltageCapacity"],
    [A("Estimated quantity", "预估数量"), "quantity"], [A("Message", "留言"), "message"], [A("Language", "语言"), "locale"],
    [A("Status", "状态"), "status"], [A("Submitted at", "提交时间"), "createdAt"],
  ];
  const escape = (value: unknown) => {
    const raw = String(value ?? "");
    const first = raw.trimStart()[0];
    const lead = raw[0];
    const safe = (first && ["=", "+", "-", "@"].includes(first)) || lead === "\t" || lead === "\r"
      ? "'" + raw : raw;
    return '"' + safe.replace(/"/g, '""') + '"';
  };
  const csv = ["\uFEFF" + columns.map(([label]) => escape(label)).join(","), ...rows.map((row) =>
    columns.map(([, key]) => escape(row[key])).join(","))].join("\r\n");
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = `wanhangyidian-inquiries-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

function Admin({ back, lang, setLang, t }: {
  back: () => void; lang: LangCode; setLang: (c: LangCode) => void; t: Strings;
}) {
  const A = (en: string, zh: string) => tr(lang, en, zh);
  const zhUi = lang === "zh-Hans" || lang === "zh-Hant";
  const qc = useQueryClient();
  const [tab, setTab] = useState<"overview" | "inquiries" | "articles" | "content">("overview");
  const [contentModule, setContentModule] = useState<AdminModuleKey>("home");
  const [navOpen, setNavOpen] = useState(false);
  const [inquiryQuery, setInquiryQuery] = useState("");
  /* Login gate: Muse hosting authenticates the site owner by identity;
     standalone deployment (/admin) requires the environment-configured
     username/password, held in a signed HttpOnly session cookie. Admin
     data is only requested once the session says authenticated, and the
     server independently rejects every admin action without it. */
  const session = useQuery({ queryKey: ["admin-session"], queryFn: () => api.adminSession({}) });
  const authenticated = session.data?.authenticated === true;
  const [loginForm, setLoginForm] = useState({ username: "", password: "" });
  const [loginError, setLoginError] = useState("");
  const login = useMutation({
    mutationFn: () => api.adminLogin({ username: loginForm.username.trim(), password: loginForm.password }),
    onSuccess: () => {
      setLoginError("");
      setLoginForm({ username: "", password: "" });
      qc.invalidateQueries({ queryKey: ["admin-session"] });
      qc.invalidateQueries({ queryKey: ["admin-inquiries"] });
      qc.invalidateQueries({ queryKey: ["admin-articles"] });
    },
    onError: (error) => {
      const message = error instanceof Error ? error.message : "";
      setLoginError(
        message.includes("15") ? A("Too many failed sign-in attempts. Please try again in 15 minutes.", "登录失败次数过多，请 15 分钟后再试。")
        : message.includes("ADMIN_USERNAME") ? A("Admin login is not configured. Set ADMIN_USERNAME and ADMIN_PASSWORD first.", "后台登录尚未配置，请先设置 ADMIN_USERNAME 与 ADMIN_PASSWORD。")
        : message.includes("请输入密码") ? A("Please enter your password.", "请输入密码。")
        : message.includes("账号或密码") ? A("Incorrect username or password.", "账号或密码不正确。")
        : A("Login failed. Please try again.", "登录失败，请重试。"));
    },
  });
  const logout = useMutation({
    mutationFn: () => api.adminLogout({}),
    onSuccess: () => {
      qc.removeQueries({ queryKey: ["admin-inquiries"] });
      qc.removeQueries({ queryKey: ["admin-articles"] });
      qc.invalidateQueries({ queryKey: ["admin-session"] });
    },
    onError: () => setNotice(A("Logout failed. Please refresh and try again.", "退出登录失败，请刷新后重试。")),
  });
  const inquiries = useQuery({
    queryKey: ["admin-inquiries"], queryFn: () => api.listInquiries({ limit: 200 }), enabled: authenticated,
  });
  const articles = useQuery({
    queryKey: ["admin-articles"], queryFn: () => api.listAllArticles({ limit: 200 }), enabled: authenticated,
  });
  const invalidate = () => {
    qc.invalidateQueries({ queryKey: ["admin-inquiries"] });
    qc.invalidateQueries({ queryKey: ["admin-articles"] });
    qc.invalidateQueries({ queryKey: ["articles"] });
  };
  const setStatus = useMutation({
    mutationFn: (v: { id: number; status: Inquiry["status"] }) => api.updateInquiryStatus(v),
    onSuccess: () => { invalidate(); setNotice(A("Inquiry status updated.", "询价状态已更新。")); },
    onError: () => setNotice(A("Status update failed. Please refresh and try again.", "状态更新失败，请刷新后重试。")),
  });
  const delInquiry = useMutation({
    mutationFn: (id: number) => api.deleteInquiry({ id }),
    onSuccess: () => { invalidate(); setNotice(A("Inquiry deleted.", "询价已删除。")); },
    onError: () => setNotice(A("Failed to delete the inquiry. Please refresh and try again.", "删除询价失败，请刷新后重试。")),
  });
  const delArticle = useMutation({
    mutationFn: (id: number) => api.deleteArticle({ id }),
    onSuccess: () => { invalidate(); setNotice(A("Article deleted.", "文章已删除。")); },
    onError: () => setNotice(A("Failed to delete the article. Please refresh and try again.", "删除文章失败，请刷新后重试。")),
  });
  const saveArticle = useMutation({
    mutationFn: (v: Parameters<typeof api.saveArticle>[0]) => api.saveArticle(v),
    onSuccess: () => { invalidate(); setEditing(null); setNotice(A("Article saved. The public News page is updated.", "文章已保存，前台新闻页已更新。")); },
    onError: () => setNotice(A("Save failed. Check required fields such as the title and try again.", "保存失败，请检查标题等必填项后重试。")),
  });

  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [openId, setOpenId] = useState<number | null>(null);
  const [confirmDel, setConfirmDel] = useState<string>("");
  const [notice, setNotice] = useState("");
  type Draft = { id?: number; title: string; excerpt: string; body: string; language: LangCode; category: string; published: boolean };
  const blank: Draft = { title: "", excerpt: "", body: "", language: "en", category: "Company News", published: true };
  const [editing, setEditing] = useState<Draft | null>(null);

  const rows = inquiries.data?.inquiries ?? [];
  const searchTerm = inquiryQuery.trim().toLocaleLowerCase();
  const filteredRows = statusFilter === "all" ? rows : rows.filter((r) => r.status === statusFilter);
  const shownRows = searchTerm ? filteredRows.filter((r) =>
    [r.name, r.email, r.company, r.country, r.application, r.voltageCapacity, r.quantity, r.message]
      .some((value) => value.toLocaleLowerCase().includes(searchTerm))) : filteredRows;
  const newCount = rows.filter((r) => r.status === "new").length;
  const fmt = (iso: string) => new Intl.DateTimeFormat(lang, { dateStyle: "medium", timeStyle: "short" }).format(new Date(iso));
  const input = "w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-base text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20";
  const publishedCount = (articles.data?.articles ?? []).filter((a) => a.published).length;
  const draftCount = (articles.data?.articles.length ?? 0) - publishedCount;
  const sectionTitle =
    tab === "overview" ? A("Overview", "概览")
    : tab === "inquiries" ? A("Inquiries", "询价留言")
    : tab === "articles" ? A("Article management", "文章管理")
    : A("Site content", "全站内容");
  const sectionSub =
    tab === "overview" ? A("Inquiries, articles and site content at a glance.", "询价、文章与全站内容一览。")
    : tab === "inquiries" ? A("Quote requests and messages submitted from the public site.", "前台访客提交的询价与留言。")
    : tab === "articles" ? A("Publish articles to the public News page, in any of the 25 site languages.", "发布文章到前台「新闻」，语言可选 25 种。")
    : A("Edit every module's copy, images and lists; saving publishes immediately.", "编辑各模块文案、图片与列表，保存后前台立即生效。");
  const goTab = (next: typeof tab) => { setTab(next); setNavOpen(false); setNotice(""); };
  const navItem = (active: boolean) =>
    `flex w-full items-center gap-3 rounded-lg px-3.5 py-2 text-start text-[15px] font-semibold transition ${active ? "bg-blue-600 text-white shadow-sm" : "text-slate-300 hover:bg-white/10 hover:text-white"}`;

  /* --- signed-out states: standalone login screen, no site chrome --- */
  if (session.isPending || session.isError || !authenticated) {
    return (
      <main className="admin-shell flex min-h-dvh flex-col bg-slate-100 text-slate-800" lang={lang} dir={langMeta(lang).dir}>
        <div className="flex items-center justify-between gap-3 px-4 py-4 pt-safe sm:px-8">
          <span className="flex items-center gap-3">
            <img src={cmsImg(logoImg)} alt="" aria-hidden="true" className="h-9 w-auto" />
            <span className="hidden whitespace-nowrap text-base font-bold tracking-tight text-slate-900 sm:block">
              {BRAND_CN} · {A("Website admin", "网站后台")}
            </span>
          </span>
          <LanguagePicker lang={lang} setLang={setLang} t={t} />
        </div>
        <div className="flex flex-1 items-center justify-center px-4 pb-16">
          {session.isPending ? (
            <p className="text-slate-500">{A("Checking sign-in status…", "正在确认登录状态…")}</p>
          ) : session.isError ? (
            <p role="alert" className="w-full max-w-md rounded-xl border border-red-200 bg-white px-6 py-8 text-sm text-red-700 shadow-sm">
              {A("Could not confirm sign-in status. Please refresh the page and try again.", "无法确认登录状态，请刷新页面重试。")}
            </p>
          ) : session.data?.passwordLoginConfigured ? (
            <form
              className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-7 shadow-sm sm:p-9"
              onSubmit={(e) => {
                e.preventDefault();
                if (!loginForm.username.trim() || !loginForm.password) {
                  setLoginError(A("Please enter the administrator username and password.", "请输入管理员账号和密码。"));
                  return;
                }
                login.mutate();
              }}
            >
              <h1 className="text-xl font-bold tracking-tight text-slate-900">{A("Administrator sign-in", "管理员登录")}</h1>
              <p className="mt-1.5 text-sm text-slate-500">
                {A("Inquiries, articles and site content.", "询价留言、文章管理与全站内容。")}
              </p>
              <div className="mt-6 space-y-5">
                <div>
                  <label className="mb-1.5 block text-sm font-bold text-slate-700" htmlFor="admin-username">{A("Username", "账号")}</label>
                  <input id="admin-username" {...FIELDS.adminLogin.username} className={input}
                    autoComplete="username" value={loginForm.username}
                    onChange={(e) => setLoginForm({ ...loginForm, username: e.target.value })} />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-bold text-slate-700" htmlFor="admin-password">{A("Password", "密码")}</label>
                  <input id="admin-password" {...FIELDS.adminLogin.password} type="password" className={input}
                    autoComplete="current-password" value={loginForm.password}
                    onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })} />
                </div>
              </div>
              {loginError && <p role="alert" className="mt-5 text-sm font-semibold text-red-600">{loginError}</p>}
              <button type="submit" disabled={login.isPending}
                className="mt-7 w-full rounded-lg bg-blue-700 px-7 py-3 text-sm font-bold text-white transition hover:bg-blue-800 disabled:opacity-50">
                {login.isPending ? A("Signing in…", "登录中…") : A("Sign in to admin", "登录后台")}
              </button>
              <button type="button" onClick={back}
                className="mt-4 w-full text-center text-sm font-semibold text-slate-500 transition hover:text-slate-800">
                {A("Back to website", "返回前台网站")}
              </button>
            </form>
          ) : (
            <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white px-6 py-8 shadow-sm">
              <p role="alert" className="text-sm leading-relaxed text-slate-600">
                {IS_STANDALONE
                  ? A("Admin login is not configured yet: set ADMIN_USERNAME and ADMIN_PASSWORD in the server environment, restart the service, then open /admin to sign in.", "后台登录尚未配置：请在服务器环境变量中设置 ADMIN_USERNAME 与 ADMIN_PASSWORD 后重启服务，再访问 /admin 登录。")
                  : A("This account does not have admin access. The admin area is for the site owner only; please open this page with the owner account.", "当前账号没有后台权限。后台仅对站长开放，请使用站长账号打开本页。")}
              </p>
              <button type="button" onClick={back}
                className="mt-5 text-sm font-bold text-blue-700 transition hover:text-blue-900">
                {A("Back to website", "返回前台网站")}
              </button>
            </div>
          )}
        </div>
      </main>
    );
  }

  /* --- signed in: sidebar + work area --- */
  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-3 px-5 pb-4 pt-5">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-white p-1">
          <img src={cmsImg(logoImg)} alt="" aria-hidden="true" className="max-h-full w-auto" />
        </span>
        <span className="min-w-0">
          <span className="block truncate text-[15px] font-bold leading-tight text-white">
            {A("Website admin", "网站后台")}
          </span>
          <span className="block truncate text-xs text-slate-400">{BRAND_CN} · {BRAND}</span>
        </span>
      </div>
      <nav className="flex-1 overflow-y-auto px-3 pb-4" aria-label={A("Admin modules", "后台模块")}>
        <p className="px-3.5 pb-2 pt-1 text-xs font-bold uppercase tracking-wider text-slate-500">
          {A("Manage", "管理")}
        </p>
        <div className="space-y-1">
          <button type="button" className={navItem(tab === "overview")} aria-current={tab === "overview" ? "page" : undefined}
            onClick={() => goTab("overview")}>
            {AI.grid}<span className="flex-1">{A("Overview", "概览")}</span>
          </button>
          <button type="button" className={navItem(tab === "inquiries")} aria-current={tab === "inquiries" ? "page" : undefined}
            onClick={() => goTab("inquiries")}>
            {AI.inbox}<span className="flex-1">{A("Inquiries", "询价留言")}</span>
            {newCount > 0 && (
              <span className="rounded-full bg-amber-400 px-2 py-0.5 text-xs font-bold text-slate-900">{newCount}</span>
            )}
          </button>
          <button type="button" className={navItem(tab === "articles")} aria-current={tab === "articles" ? "page" : undefined}
            onClick={() => goTab("articles")}>
            {AI.article}<span className="flex-1">{A("Article management", "文章管理")}</span>
            <span className="text-xs font-semibold text-slate-400">{articles.data?.articles.length ?? 0}</span>
          </button>
        </div>
        <p className="px-3.5 pb-1.5 pt-4 text-xs font-bold uppercase tracking-wider text-slate-500">
          {A("Site content", "全站内容")}
        </p>
        <div className="space-y-0.5">
          {ADMIN_CONTENT_MODULES.map((m) => {
            const active = tab === "content" && contentModule === m.key;
            return (
              <button key={m.key} type="button" aria-current={active ? "page" : undefined}
                className={`flex w-full items-center gap-2.5 rounded-lg px-3.5 py-1.5 text-start text-sm font-medium transition ${active ? "bg-blue-600 font-semibold text-white shadow-sm" : "text-slate-300 hover:bg-white/10 hover:text-white"}`}
                onClick={() => { setContentModule(m.key); goTab("content"); }}>
                <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${active ? "bg-white" : "bg-slate-600"}`} aria-hidden="true" />
                <span className="flex-1">{zhUi ? m.zh : m.en}</span>
              </button>
            );
          })}
        </div>
      </nav>
      <div className="space-y-1 border-t border-white/10 px-3 py-4">
        <button type="button" onClick={back}
          className="flex w-full items-center gap-3 rounded-lg px-3.5 py-2.5 text-start text-sm font-semibold text-slate-300 transition hover:bg-white/10 hover:text-white">
          {AI.external}<span className="flex-1">{A("Back to website", "返回前台网站")}</span>
        </button>
        {session.data?.mode === "password" && (
          <button type="button" onClick={() => logout.mutate()} disabled={logout.isPending}
            className="flex w-full items-center gap-3 rounded-lg px-3.5 py-2.5 text-start text-sm font-semibold text-slate-300 transition hover:bg-white/10 hover:text-white disabled:opacity-50">
            {AI.logout}<span className="flex-1">{logout.isPending ? A("Signing out…", "退出中…") : A("Sign out", "退出登录")}</span>
          </button>
        )}
      </div>
    </div>
  );

  return (
    <main className="admin-shell min-h-dvh bg-slate-100 text-slate-800 lg:flex" lang={lang} dir={langMeta(lang).dir}>
      {/* desktop sidebar */}
      <aside className="sticky top-0 hidden h-dvh w-68 shrink-0 bg-slate-900 lg:block">
        {sidebar}
      </aside>
      {/* phone drawer */}
      {navOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button type="button" aria-label={t.close} className="absolute inset-0 bg-slate-950/60"
            onClick={() => setNavOpen(false)} />
          <aside className="absolute inset-y-0 start-0 w-72 max-w-[85vw] bg-slate-900 shadow-2xl">
            {sidebar}
          </aside>
        </div>
      )}

      <div className="min-w-0 flex-1">
        {/* top bar */}
        <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 pt-safe backdrop-blur">
          <div className="flex items-center gap-3 px-4 py-3 sm:px-6 lg:px-8">
            <button type="button" aria-label={t.menu} aria-expanded={navOpen}
              onClick={() => setNavOpen(true)}
              className="grid h-10 w-10 shrink-0 place-items-center rounded-lg border border-slate-300 bg-white text-slate-700 lg:hidden">
              {I.menu}
            </button>
            <div className="min-w-0 flex-1">
              <h1 className="overflow-hidden text-ellipsis whitespace-nowrap text-base font-bold tracking-tight text-slate-900 sm:text-xl">
                {sectionTitle}
                {tab === "content" && (
                  <span className="font-semibold text-slate-400">
                    {" · "}{zhUi
                      ? ADMIN_CONTENT_MODULES.find((m) => m.key === contentModule)?.zh
                      : ADMIN_CONTENT_MODULES.find((m) => m.key === contentModule)?.en}
                  </span>
                )}
              </h1>
              <p className="hidden truncate text-sm text-slate-500 sm:block">{sectionSub}</p>
            </div>
            {newCount > 0 && tab !== "inquiries" && (
              <button type="button" onClick={() => goTab("inquiries")}
                className="shrink-0 rounded-full bg-amber-100 px-3 py-1.5 text-xs font-bold text-amber-800 transition hover:bg-amber-200">
                {A("{n} new inquiries", "{n} 条新询价").replace("{n}", String(newCount))}
              </button>
            )}
            <LanguagePicker lang={lang} setLang={setLang} t={t} />
          </div>
        </header>

        <div className="mx-auto max-w-6xl px-4 py-6 pb-16 sm:px-6 lg:px-8">
          {notice && tab !== "content" && (
            <p role="status" className="mb-5 rounded-xl border border-blue-100 bg-blue-50 px-4 py-3 text-sm font-semibold text-blue-800">{notice}</p>
          )}

          {tab === "overview" && (
            <section>
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {([
                  { label: A("New inquiries", "新询价"), value: newCount, hint: A("Waiting to be read", "等待查看"), go: () => goTab("inquiries") },
                  { label: A("Total inquiries", "询价总数"), value: rows.length, hint: A("All submissions", "全部提交记录"), go: () => goTab("inquiries") },
                  { label: A("Published articles", "已发布文章"), value: publishedCount, hint: A("{n} drafts", "{n} 篇草稿").replace("{n}", String(draftCount)), go: () => goTab("articles") },
                  { label: A("Content modules", "内容模块"), value: ADMIN_CONTENT_MODULES.length, hint: A("Copy, images and lists", "文案、图片与列表"), go: () => goTab("content") },
                ]).map((card) => (
                  <button key={card.label} type="button" onClick={card.go}
                    className="rounded-xl border border-slate-200 bg-white p-5 text-start shadow-sm transition hover:border-blue-300 hover:shadow">
                    <span className="block text-sm font-bold text-slate-500">{card.label}</span>
                    <span className="tnum mt-2 block text-3xl font-bold tracking-tight text-slate-900">{card.value}</span>
                    <span className="mt-1 block text-sm text-slate-400">{card.hint}</span>
                  </button>
                ))}
              </div>

              <div className="mt-6 grid gap-4 lg:grid-cols-2">
                <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                  <div className="flex items-center justify-between gap-3">
                    <h2 className="text-base font-bold text-slate-900">{A("Latest inquiries", "最新询价")}</h2>
                    <button type="button" onClick={() => goTab("inquiries")}
                      className="text-sm font-bold text-blue-700 transition hover:text-blue-900">
                      {A("View all", "查看全部")}
                    </button>
                  </div>
                  {rows.length === 0 ? (
                    <p className="mt-4 text-sm leading-relaxed text-slate-500">
                      {A("No inquiries yet. When a visitor submits the Get a Quote form, it will appear here.", "暂无询价留言。访客在前台提交「Get a Quote」表单后，会出现在这里。")}
                    </p>
                  ) : (
                    <ul className="mt-3 divide-y divide-slate-100">
                      {rows.slice(0, 5).map((r) => (
                        <li key={r.id}>
                          <button type="button" onClick={() => { setOpenId(r.id); goTab("inquiries"); }}
                            className="flex w-full items-center gap-3 py-3 text-start">
                            <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-bold ${STATUS_STYLE[r.status]}`}>{statusLabel(lang, r.status)}</span>
                            <span className="min-w-0 flex-1">
                              <span className="block truncate text-sm font-bold text-slate-800">{r.name}{r.company ? ` · ${r.company}` : ""}</span>
                              <span className="block truncate text-sm text-slate-500">
                                {[r.application, r.voltageCapacity, r.country].filter(Boolean).join(" · ") || r.email}
                              </span>
                            </span>
                            <time className="shrink-0 text-xs text-slate-400" dateTime={r.createdAt}>{fmt(r.createdAt)}</time>
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                  <h2 className="text-base font-bold text-slate-900">{A("Edit site content", "编辑全站内容")}</h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-500">
                    {A("Pick a module; copy is editable in all 25 languages, images can be replaced, and lists can be shown, hidden, reordered or extended.",
                      "选择模块即可编辑：文案支持 25 种语言，图片可替换，列表可显隐、排序、新增。")}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {ADMIN_CONTENT_MODULES.map((m) => (
                      <button key={m.key} type="button"
                        onClick={() => { setContentModule(m.key); goTab("content"); }}
                        className="rounded-full border border-slate-300 bg-white px-3.5 py-1.5 text-sm font-semibold text-slate-700 transition hover:border-blue-400 hover:text-blue-800">
                        {zhUi ? m.zh : m.en}
                      </button>
                    ))}
                  </div>
                  <div className="mt-5 border-t border-slate-100 pt-4">
                    <button type="button" onClick={() => { setEditing({ ...blank }); goTab("articles"); }}
                      className="rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-blue-800">
                      + {A("Publish new article", "发布新文章")}
                    </button>
                  </div>
                </div>
              </div>
            </section>
          )}

          {tab === "content" && (
            <AdminContent lang={lang} module={contentModule} onModuleChange={setContentModule} />
          )}

      {tab === "inquiries" && (
        <section>
          <div className="mb-4 flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <label className="min-w-56 flex-1">
              <span className="sr-only">{A("Search inquiries", "搜索询价")}</span>
              <input type="search" value={inquiryQuery} onChange={(e) => setInquiryQuery(e.target.value)}
                placeholder={A("Search name, email, company, country or message", "搜索姓名、邮箱、公司、国家或留言")} className={input} />
            </label>
            <button type="button" onClick={() => downloadInquiryCsv(shownRows, lang)} disabled={shownRows.length === 0}
              className="rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm font-bold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40">
              {A("Export current results as CSV ({n})", "导出当前结果 CSV（{n}）").replace("{n}", String(shownRows.length))}
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {([["all", A("All", "全部")], ...(["new", "read", "replied", "archived"] as const).map((st) => [st, statusLabel(lang, st)] as [string, string])] as [string, string][]).map(([v, label]) => (
              <button key={v} type="button" onClick={() => setStatusFilter(v)}
                className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${statusFilter === v ? "border-slate-900 bg-slate-900 text-white" : "border-slate-300 bg-white text-slate-700 hover:border-slate-400"}`}>
                {label}
              </button>
            ))}
          </div>
          {inquiries.isPending ? <p className="mt-8 text-slate-500">{A("Loading…", "加载中…")}</p>
            : inquiries.isError ? (
              <p role="alert" className="mt-8 rounded-xl border border-red-200 bg-red-50 px-6 py-8 text-sm text-red-700">
                {A("Could not load inquiry data. Make sure this account has site-owner access, then refresh and try again.", "无法读取询价数据。请确认当前账号具有站长权限，然后刷新页面重试。")}
              </p>
            ) : shownRows.length === 0 ? (
              <p className="mt-8 rounded-xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center text-slate-500">
                {A("No inquiries yet. When a visitor submits the Get a Quote form, it will appear here.", "暂无询价留言。访客在前台提交「Get a Quote」表单后，会出现在这里。")}
              </p>
            ) : (
              <ul className="mt-6 space-y-3">
                {shownRows.map((r) => (
                  <li key={r.id} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                      <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${STATUS_STYLE[r.status]}`}>{statusLabel(lang, r.status)}</span>
                      <strong className="font-display">{r.name}</strong>
                      <span className="text-sm text-slate-500">{r.company || "—"} · {r.country || "—"}</span>
                      <time className="ms-auto text-xs text-slate-400" dateTime={r.createdAt}>{fmt(r.createdAt)}</time>
                    </div>
                    <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-slate-500">
                      {[r.application, r.voltageCapacity, r.quantity, r.message].filter(Boolean).join(" · ") || A("(No details)", "（无详细内容）")}
                    </p>
                    <div className="mt-4 flex flex-wrap gap-2">
                      <button type="button" onClick={() => { setOpenId(openId === r.id ? null : r.id); if (r.status === "new") setStatus.mutate({ id: r.id, status: "read" }); }}
                        className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50">
                        {openId === r.id ? A("Hide details", "收起详情") : A("View details", "查看详情")}
                      </button>
                      <a href={`mailto:${r.email}`} className="rounded-lg bg-blue-700 px-4 py-2 text-sm font-bold text-white transition hover:bg-blue-800">{A("Reply by email", "邮件回复")}</a>
                      {(["replied", "archived"] as const).map((s) => (
                        <button key={s} type="button" onClick={() => setStatus.mutate({ id: r.id, status: s })}
                          className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50">
                          {A("Mark as {status}", "标记{status}").replace("{status}", statusLabel(lang, s))}
                        </button>
                      ))}
                      {confirmDel === `inq-${r.id}` ? (
                        <button type="button" onClick={() => { delInquiry.mutate(r.id); setConfirmDel(""); }}
                          className="rounded-lg bg-red-600 px-4 py-2 text-sm font-bold text-white">{A("Confirm delete", "确认删除")}</button>
                      ) : (
                        <button type="button" onClick={() => setConfirmDel(`inq-${r.id}`)}
                          className="rounded-lg border border-red-200 px-4 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-50">{A("Delete", "删除")}</button>
                      )}
                    </div>
                    {openId === r.id && (
                      <dl className="mt-5 grid gap-x-8 gap-y-2.5 border-t border-slate-100 pt-4 text-sm sm:grid-cols-2">
                        {[
                          [A("Email", "邮箱"), r.email], [A("Company", "公司"), r.company], [A("Country / Region", "国家/地区"), r.country],
                          [A("Application", "应用"), r.application], [A("Voltage & capacity", "电压与容量"), r.voltageCapacity], [A("Estimated quantity", "预估数量"), r.quantity],
                          [A("Submitted language", "提交语言"), r.locale], [A("Message", "留言"), r.message],
                        ].map(([k, v]) => (
                          <div key={k} className="flex gap-3"><dt className="w-24 shrink-0 font-bold text-slate-500">{k}</dt><dd className="whitespace-pre-wrap break-words">{v || "—"}</dd></div>
                        ))}
                      </dl>
                    )}
                  </li>
                ))}
              </ul>
            )}
        </section>
      )}

      {tab === "articles" && (
        <section>
          {!editing && (
            <button type="button" onClick={() => { setEditing({ ...blank }); setNotice(""); }}
              className="rounded-lg bg-blue-700 px-6 py-3 text-sm font-bold text-white transition hover:bg-blue-800">
              + {A("Publish new article", "发布新文章")}
            </button>
          )}
          {editing && (
            <form className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
              onSubmit={(e) => { e.preventDefault(); if (editing.title.trim()) saveArticle.mutate(editing); }}>
              <h2 className="text-xl font-bold tracking-tight text-slate-900">{editing.id ? A("Edit article", "编辑文章") : A("Publish new article", "发布新文章")}</h2>
              <div className="mt-6 grid gap-5 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-sm font-bold text-slate-700" htmlFor="a-title">{A("Title *", "标题 *")}</label>
                  <input id="a-title" {...FIELDS.saveArticle.title} className={input} value={editing.title}
                    onChange={(e) => setEditing({ ...editing, title: e.target.value })} />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-bold text-slate-700" htmlFor="a-lang">{A("Article language", "文章语言")}</label>
                  <select id="a-lang" className={input} value={editing.language}
                    onChange={(e) => setEditing({ ...editing, language: e.target.value as LangCode })}>
                    {LANGS.map((l) => <option key={l.code} value={l.code}>{l.native}（{l.english}）</option>)}
                  </select>
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-bold text-slate-700" htmlFor="a-cat">{A("Category", "分类")}</label>
                  <select id="a-cat" className={input} value={editing.category}
                    onChange={(e) => setEditing({ ...editing, category: e.target.value })}>
                    {ARTICLE_CATEGORIES.map((c) => (
                      <option key={c} value={c}>{categoryLabel(lang, t, c)}</option>
                    ))}
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-sm font-bold text-slate-700" htmlFor="a-excerpt">{A("Excerpt (shown in the list)", "摘要（列表页显示）")}</label>
                  <textarea id="a-excerpt" {...FIELDS.saveArticle.excerpt} rows={2} className={input} value={editing.excerpt}
                    onChange={(e) => setEditing({ ...editing, excerpt: e.target.value })} />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-sm font-bold text-slate-700" htmlFor="a-body">{A("Body (blank line between paragraphs)", "正文（空行分段）")}</label>
                  <textarea id="a-body" {...FIELDS.saveArticle.body} rows={10} className={input} value={editing.body}
                    onChange={(e) => setEditing({ ...editing, body: e.target.value })} />
                </div>
              </div>
              <label className="mt-5 flex cursor-pointer items-center gap-3 text-sm font-semibold">
                <input type="checkbox" className="h-5 w-5 accent-blue-700" checked={editing.published}
                  onChange={(e) => setEditing({ ...editing, published: e.target.checked })} />
                {A("Publish to the front end now (uncheck to save as draft)", "立即发布到前台（取消勾选则存为草稿）")}
              </label>
              <div className="mt-7 flex flex-wrap gap-3">
                <button type="submit" disabled={saveArticle.isPending || !editing.title.trim()}
                  className="rounded-lg bg-blue-700 px-7 py-3 text-sm font-bold text-white transition hover:bg-blue-800 disabled:opacity-50">
                  {saveArticle.isPending ? A("Saving…", "保存中…") : A("Save article", "保存文章")}
                </button>
                <button type="button" onClick={() => setEditing(null)}
                  className="rounded-lg border border-slate-300 bg-white px-7 py-3 text-sm font-bold text-slate-700 transition hover:bg-slate-50">{A("Cancel", "取消")}</button>
              </div>
            </form>
          )}
          {articles.isPending ? <p className="mt-8 text-slate-500">{A("Loading…", "加载中…")}</p>
            : articles.isError ? (
              <p role="alert" className="mt-8 rounded-xl border border-red-200 bg-red-50 px-6 py-8 text-sm text-red-700">
                {A("Could not load the article list. Please refresh and try again.", "无法读取文章列表。请刷新页面重试。")}
              </p>
            ) : (articles.data?.articles.length ?? 0) === 0 ? (
              <p className="mt-8 rounded-xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center text-slate-500">
                {A("No articles yet. Choose “Publish new article” and it will appear on the public News page.", "暂无文章。点击「发布新文章」，文章会出现在前台新闻页。")}
              </p>
            ) : (
              <ul className="mt-6 space-y-3">
                {articles.data?.articles.map((a) => (
                  <li key={a.id} className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                    <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${a.published ? "bg-blue-50 text-blue-800" : "bg-slate-100 text-slate-500"}`}>
                      {a.published ? A("Published", "已发布") : A("Draft", "草稿")}
                    </span>
                    <strong className="text-slate-900">{a.title}</strong>
                    <span className="text-sm text-slate-500">
                      {langMeta(isLangCode(a.language) ? a.language : "en").native} · {categoryLabel(lang, t, a.category)} · {fmt(a.createdAt)}
                    </span>
                    <span className="ms-auto flex gap-2">
                      <button type="button"
                        onClick={() => setEditing({
                          id: a.id, title: a.title, excerpt: a.excerpt, body: a.body,
                          language: isLangCode(a.language) ? a.language : "en",
                          category: a.category, published: a.published,
                        })}
                        className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50">{A("Edit", "编辑")}</button>
                      {confirmDel === `art-${a.id}` ? (
                        <button type="button" onClick={() => { delArticle.mutate(a.id); setConfirmDel(""); }}
                          className="rounded-lg bg-red-600 px-4 py-2 text-sm font-bold text-white">{A("Confirm delete", "确认删除")}</button>
                      ) : (
                        <button type="button" onClick={() => setConfirmDel(`art-${a.id}`)}
                          className="rounded-lg border border-red-200 px-4 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-50">{A("Delete", "删除")}</button>
                      )}
                    </span>
                  </li>
                ))}
              </ul>
            )}
        </section>
      )}
        </div>
      </div>
    </main>
  );
}

/* ---------- root: multi-page shell ---------- */
export function App() {
  const { lang, setLang, country } = useLanguage();
  // Admin-customized content overrides; empty doc = built-in site unchanged.
  const siteContent = useQuery({
    queryKey: ["site-content"], queryFn: () => api.getSiteContent({}),
    staleTime: 30_000,
  });
  const appliedDocRef = useRef<string | null>(null);
  if (siteContent.data && appliedDocRef.current !== siteContent.data.doc) {
    appliedDocRef.current = siteContent.data.doc;
    setCmsDoc(parseCmsDoc(siteContent.data.doc));
  }
  const t = applyStringOverrides(lang);
  const copy = pageCopy(lang);
  const [view, setView] = useState<View>(() => viewFromUrl());
  const [productCategory, setProductCategory] = useState<CatKey | "all">("all");
  const [prefill, setPrefill] = useState("");
  const [showStickyCta, setShowStickyCta] = useState(false);
  const viewFromUrlRef = useRef(false);
  useEffect(() => {
    const syncViewFromUrl = () => { viewFromUrlRef.current = true; setView(viewFromUrl()); };
    window.addEventListener("popstate", syncViewFromUrl);
    window.addEventListener("hashchange", syncViewFromUrl);
    return () => {
      window.removeEventListener("popstate", syncViewFromUrl);
      window.removeEventListener("hashchange", syncViewFromUrl);
    };
  }, []);
  useEffect(() => {
    if (viewFromUrlRef.current) { viewFromUrlRef.current = false; return; }
    if (view.kind === "admin") {
      // Standalone: the admin address is the real /admin path. Muse-hosted:
      // keep the #/admin hash route inside the hosted page.
      if (IS_STANDALONE) {
        if (!isAdminPath() || window.location.hash) window.history.pushState(null, "", "/admin");
      } else if (window.location.hash !== "#/admin") {
        window.history.pushState(null, "", "#/admin");
      }
      return;
    }
    if (IS_STANDALONE) {
      // Real crawlable path; non-English versions carry ?lang=<code> so
      // the URL, canonical and hreflang alternates all agree. A legacy
      // hash link is replaced (not pushed) with its real path.
      const next = hrefForView(view);
      const current = `${window.location.pathname}${window.location.search}`;
      if (current === next && !window.location.hash) return;
      if (window.location.hash || isAdminPath()) window.history.replaceState(null, "", next);
      else window.history.pushState(null, "", next);
      return;
    }
    const nextHash = hashFromView(view);
    if (isAdminPath()) {
      // Leaving /admin for a front-end page: back to the site root + hash.
      window.history.pushState(null, "", `/${nextHash}`);
      return;
    }
    if (window.location.hash === nextHash) return;
    if (!window.location.hash) window.history.replaceState(null, "", nextHash);
    else window.history.pushState(null, "", nextHash);
  }, [view, lang]);
  useEffect(() => {
    const onScroll = () => setShowStickyCta(window.scrollY > 700);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  const go = (p: Page) => setView({ kind: p });
  const openScenario = (key: ScenarioKey) => setView({ kind: "scenario", id: key });
  const goProducts = (c: CatKey) => { setProductCategory(c); setView({ kind: "products" }); };
  const openProduct = (id: string) => setView({ kind: "product", id });
  const quote = (text: string) => { setPrefill(text); setView({ kind: "contact" }); };
  const rootRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    // The shell may scroll an inner container rather than the window, so
    // scroll the root element into view as well as resetting window scroll.
    rootRef.current?.scrollIntoView({ block: "start", behavior: "instant" as ScrollBehavior });
    window.scrollTo(0, 0);
  }, [view]);
  const page: Page | "other" =
    view.kind === "product" || view.kind === "scenario" ? "products"
    : view.kind === "article" ? "resources"
    : view.kind === "admin" ? "other"
    : view.kind;
  const pageLabel: Record<Page, string> = {
    home: t.home, about: t.about, products: t.products, solutions: t.solutions,
    manufacturing: t.manufacturing, empowerment: copy.empowerment.navLabel,
    cases: t.cases, resources: t.resources, contact: t.contact,
  };
  useEffect(() => {
    if (view.kind === "article") return; // ArticleView syncs its own title/meta
    const activeProduct = view.kind === "product" ? productsList().find((p) => p.id === view.id) : undefined;
    const activeSlide = view.kind === "scenario" ? HOME_HERO_SLIDES.find((s) => s.scenario === view.id) : undefined;
    /* Keyword-led titles for the two authored languages; the other 23
       keep their localized page label (their body copy is translated in
       translations.ts, but a new English title string would not be). */
    const seoTitles: Record<Page, string> = {
      home: tr(lang, "Lithium Battery Pack Manufacturer | Universal Aerial Power", "万航益电｜锂电池 PACK 制造商"),
      about: tr(lang, "Lithium Battery Manufacturer in China | Universal Aerial Power", "关于万航益电｜中国锂电池制造商"),
      products: tr(lang, "Custom Lithium Battery Pack Manufacturer | Universal Aerial Power", "定制锂电池 PACK｜磷酸铁锂电池制造商｜万航益电"),
      solutions: tr(lang, "Solar PV Energy Storage Solution Design | Universal Aerial Power", "光伏储能方案设计｜锂电池储能解决方案｜万航益电"),
      manufacturing: tr(lang, "OEM Lithium Battery Pack Manufacturer | Universal Aerial Power", "OEM 锂电池 PACK 制造商｜制造能力｜万航益电"),
      empowerment: tr(lang, "Turnkey Lithium Battery Pack Factory | Universal Aerial Power", "技术赋能｜锂电池 PACK 工厂整厂交付｜万航益电"),
      cases: tr(lang, "Energy Storage Project Case Studies | Universal Aerial Power", "储能项目案例｜万航益电"),
      resources: tr(lang, "Battery News & Technical Resources | Universal Aerial Power", "锂电池新闻与技术资源｜万航益电"),
      contact: tr(lang, "Lithium Battery Pack Supplier – Get a Quote | Universal Aerial Power", "联系我们｜锂电池 PACK 供应商询价｜万航益电"),
    };
    const authored = lang === "en" || lang === "zh-Hans" || lang === "zh-Hant";
    const productSeo = activeProduct && authored ? PRODUCT_SEO_META[activeProduct.id] : undefined;
    const scenarioSeo = view.kind === "scenario" && authored ? SCENARIO_SEO_META[view.id] : undefined;
    const title = productSeo
      ? bi(productSeo.title, lang)
      : scenarioSeo
        ? bi(scenarioSeo.title, lang)
        : activeProduct
      ? `${bi(activeProduct.name, lang)} | ${BRAND}`
      : activeSlide
        ? `${bi(activeSlide.title, lang)} | ${BRAND}`
        : view.kind === "admin"
          ? `${tr(lang, "Admin", "后台")} · ${BRAND}`
          : lang === "en" || lang === "zh-Hans" || lang === "zh-Hant"
            ? seoTitles[page === "other" ? "home" : page]
            : `${pageLabel[page === "other" ? "home" : page]} | ${BRAND}`;
    const descriptions: Record<Page, string> = {
      home: tr(lang, "Universal Aerial Power is a lithium battery pack manufacturer in China — custom lithium battery packs and energy storage systems, IATF 16949 certified, 400 packs/day. Request a quote.", "万航益电是锂电池 PACK 制造商，提供定制锂电池与储能系统，IATF 16949 认证、标准产能 400 套/天。欢迎询价。"),
      about: tr(lang, "Meet Universal Aerial Power, a lithium battery manufacturer in China with in-house PACK design, simulation, manufacturing and testing. Partner with our factory — contact us.", "万航益电是中国锂电池制造商，PACK 设计、仿真、制造与测试全流程自研。欢迎合作洽谈。"),
      products: tr(lang, "Browse custom lithium battery pack options from a LiFePO4 battery pack manufacturer: vehicle packs, C&I and home storage, portable power. OEM/ODM welcome — request a quote.", "定制锂电池 PACK 产品中心：车用 PACK、工商业与家庭储能、便携式储能，磷酸铁锂电池制造商直供，支持 OEM/ODM，欢迎询价。"),
      solutions: tr(lang, "Solar PV energy storage solution design and lithium battery energy storage solutions for C&I storage, PV-storage-charging, vehicles and off-grid sites. Talk to our engineers.", "光伏储能方案设计与锂电池储能解决方案，覆盖工商业储能、光储充、车辆动力与离网供电。欢迎与工程师沟通。"),
      manufacturing: tr(lang, "OEM lithium battery pack manufacturer with a self-developed PACK line, 400 packs/day, full-process testing and an IATF 16949 quality system. Start your OEM/ODM project.", "OEM 锂电池 PACK 制造商：自主开发产线、标准产能 400 套/天、全流程测试与 IATF 16949 质量体系。欢迎 OEM/ODM 合作。"),
      empowerment: tr(lang, "Build a turnkey lithium battery pack factory and your own local brand: PACK line EPC delivery, localized R&D and supply-chain support. Book a consultation.", "技术赋能：锂电池 PACK 工厂整厂交付，打造本土品牌——产线 EPC、本地化研发与供应链支持。欢迎预约咨询。"),
      cases: tr(lang, "Energy storage project case study collection: deployed C&I storage, PV-storage-charging and backup systems from a lithium battery manufacturer. See what we can build for you.", "储能项目案例：已落地的工商业储能、光储充与应急备电项目。看看万航益电能为您的项目做什么。"),
      resources: tr(lang, "Lithium battery news, engineering notes and product updates from a lithium battery pack manufacturer. Read the latest from Universal Aerial Power.", "锂电池行业新闻、工程笔记与产品动态，来自万航益电锂电池 PACK 制造商。"),
      contact: tr(lang, "Contact a lithium battery pack supplier for custom pack engineering, energy storage solutions and project quotations. Request a quote — engineers reply within 1 business day.", "联系锂电池 PACK 供应商，获取定制电池工程、储能方案与项目报价。提交询价，工程师 1 个工作日内回复。"),
    };
    const descriptionText = productSeo
      ? bi(productSeo.description, lang)
      : scenarioSeo
        ? bi(scenarioSeo.description, lang)
        : activeProduct
      ? `${bi(activeProduct.tagline, lang)} ${cmsPlain(lang, activeProduct.headline)}`
      : activeSlide
        ? bi(activeSlide.subtitle, lang)
        : descriptions[page === "other" ? "home" : page];
    const path = pathFromView(view);
    const crumbs = activeProduct
      ? [{ name: t.home, path: "/" }, { name: t.products, path: "/products" }, { name: bi(activeProduct.name, lang), path }]
      : activeSlide
        ? [{ name: t.home, path: "/" }, { name: bi(activeSlide.tab, lang), path }]
        : page === "home" || page === "other"
          ? [{ name: t.home, path: "/" }]
          : [{ name: t.home, path: "/" }, { name: pageLabel[page], path }];
    const jsonLd: Record<string, unknown>[] = [
      webPageLd(title, descriptionText, path, lang),
      breadcrumbLd(crumbs, lang),
    ];
    if (activeProduct) {
      const geo = PRODUCT_GEO[activeProduct.id];
      if (geo) {
        jsonLd.push(faqLd(geo.faq.map((f) => ({ q: bi(f.q, lang), a: bi(f.a, lang) }))));
      }
    }
    if (view.kind === "products") {
      jsonLd.push(itemListLd(t.products,
        productsList().map((p) => ({ name: bi(p.name, lang), path: `/product/${p.id}` })), lang));
    }
    if (view.kind === "contact" || view.kind === "home") {
      jsonLd.push(faqLd(view.kind === "home" ? copy.faq.slice(0, 4) : copy.faq));
    }
    applySeo({
      title,
      description: descriptionText,
      path,
      lang,
      ogType: activeProduct ? "product" : "website",
      noindex: view.kind === "admin",
      jsonLd: view.kind === "admin" ? [] : jsonLd,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, lang, view, copy]);
  const dir = langMeta(lang).dir;

  if (view.kind === "admin") {
    return (
      <div ref={rootRef} dir={dir} lang={lang}>
        <Admin back={() => go("home")} lang={lang} setLang={setLang} t={t} />
      </div>
    );
  }
  return (
    <div ref={rootRef} dir={dir} lang={lang} className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
      <Header t={t} lang={lang} setLang={setLang} page={page} go={go} />
      {view.kind === "article" ? (
        <ArticleView t={t} lang={lang} id={view.id} back={() => go("resources")} go={go} goContact={() => go("contact")} />
      ) : view.kind === "product" ? (
        <ProductDetailPage key={view.id} t={t} lang={lang} copy={copy} id={view.id}
          back={() => go("products")} go={go} openProduct={openProduct} quote={quote} />
      ) : view.kind === "scenario" ? (
        <ScenarioPage key={view.id} t={t} lang={lang} copy={copy} scenarioKey={view.id}
          go={go} openScenario={openScenario} openProduct={openProduct} />
      ) : view.kind === "about" ? (
        <AboutPage t={t} lang={lang} copy={copy} go={go} goProducts={goProducts} />
      ) : view.kind === "products" ? (
        <ProductsPage key={productCategory} t={t} lang={lang} initialCategory={productCategory} openProduct={openProduct} />
      ) : view.kind === "solutions" ? (
        <SolutionsPage t={t} lang={lang} copy={copy} />
      ) : view.kind === "manufacturing" ? (
        <ManufacturingPage t={t} lang={lang} copy={copy} />
      ) : view.kind === "empowerment" ? (
        <EmpowermentPage t={t} lang={lang} copy={copy} go={go} />
      ) : view.kind === "cases" ? (
        <CasesPage t={t} lang={lang} copy={copy} />
      ) : view.kind === "resources" ? (
        <ResourcesPage t={t} lang={lang} openArticle={(id) => setView({ kind: "article", id })} />
      ) : view.kind === "contact" ? (
        <ContactPage t={t} lang={lang} copy={copy} prefill={prefill} clearPrefill={() => setPrefill("")} />
      ) : (
        <HomePage t={t} lang={lang} copy={copy} go={go} openProduct={openProduct} openScenario={openScenario} country={country} />
      )}
      <Footer t={t} lang={lang} go={go} goAdmin={() => setView({ kind: "admin" })} openScenario={openScenario} />
      {(view.kind === "home" || view.kind === "products" || view.kind === "product" || view.kind === "scenario") && showStickyCta && (
        <div className="fixed inset-x-0 bottom-0 z-40 px-4 pb-safe sm:hidden">
          <a href={pageHref("contact")} onClick={(e) => spaNav(e, () => go("contact"))} 
            className="mb-3 flex w-full items-center justify-center gap-2 rounded-[6px] bg-[var(--ink)] py-3.5 text-base font-bold text-white">
            {t.getQuote}
          </a>
        </div>
      )}
    </div>
  );
}
