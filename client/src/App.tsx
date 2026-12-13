import { useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, type ApiResponse } from "./api";
import { actionFields } from "@hatch/space-sdk/fields" with { type: "macro" };
import type { Actions } from "../../server/src/actions";
import {
  COUNTRY_LANG, LANGS, STRINGS, isLangCode, langFromBrowserTag, langMeta,
  type LangCode, type Strings,
} from "./i18n";
import {
  ADDRESS_CN, ADDRESS_EN, AREAS, BRAND, BRAND_CN, CASES, CATEGORIES, COMPANY_CN, COMPANY_EN,
  CONTACT_EMAIL, CONTACT_PHONE, PRODUCTS, SLOGAN, bi, pageCopy,
  type BiText, type CatKey, type PageCopy, type Product, type SpecTable,
} from "./content";
import bmsEnclosureImg from "./assets/bms-enclosure.jpg";
import testingLabImg from "./assets/testing-lab.jpg";
import logoImg from "./assets/logo.png";
import logoWhiteImg from "./assets/logo-white.png";
import factoryBuildingImg from "./assets/about/factory-building-new.jpg";
import processCellTestImg from "./assets/about/process-cell-test.jpg";
import processStackingImg from "./assets/about/process-stacking.jpg";
import processScanningImg from "./assets/about/process-scanning.jpg";
import processCleaningImg from "./assets/about/process-cleaning.jpg";
import processLiftingImg from "./assets/about/process-lifting.jpg";
import processLaserImg from "./assets/about/process-laser-welding.jpg";
import processInsulationImg from "./assets/about/process-insulation.jpg";
import processChargeImg from "./assets/about/process-charge-test.jpg";
import certIatfImg from "./assets/about/certificate-iatf.png";
import certIso9001Img from "./assets/about/certificate-1.png";
import certIso14001Img from "./assets/about/certificate-2.png";
import certIso45001Img from "./assets/about/certificate-3.png";

const FIELDS = actionFields<typeof Actions>();

type Article = ApiResponse<typeof api, "listArticles">["articles"][number];
type Inquiry = ApiResponse<typeof api, "listInquiries">["inquiries"][number];
type Page = "home" | "about" | "products" | "oem-odm" | "solutions" | "manufacturing" | "cases" | "resources" | "contact";
type View = { kind: Page } | { kind: "product"; id: string } | { kind: "article"; id: number } | { kind: "admin" };

const PAGE_ROUTES: Page[] = ["home", "about", "products", "oem-odm", "solutions", "manufacturing", "cases", "resources", "contact"];
function viewFromHash(): View {
  let route = window.location.hash.replace(/^#\/?/, "");
  try { route = decodeURIComponent(route); } catch { return { kind: "home" }; }
  if (!route || route === "home") return { kind: "home" };
  if (route === "admin") return { kind: "admin" };
  const [kind, rawId] = route.split("/");
  if (kind === "product" && rawId) return { kind: "product", id: rawId };
  if (kind === "article" && rawId && /^\d+$/.test(rawId)) return { kind: "article", id: Number(rawId) };
  if (PAGE_ROUTES.includes(route as Page)) return { kind: route as Page };
  return { kind: "home" };
}
function hashFromView(view: View): string {
  if (view.kind === "home") return "#/";
  if (view.kind === "product") return `#/product/${encodeURIComponent(view.id)}`;
  if (view.kind === "article") return `#/article/${view.id}`;
  return `#/${view.kind}`;
}

const LANG_STORAGE_KEY = "uap-lang";
const LEGACY_LANG_STORAGE_KEY = "voltpack-lang"; // pre-brand-rename key, read once for migration

/* ---------- language detection: manual > IP country > browser > English ---------- */
function useLanguage() {
  const [lang, setLangState] = useState<LangCode>(() => {
    try {
      const saved = localStorage.getItem(LANG_STORAGE_KEY) ?? localStorage.getItem(LEGACY_LANG_STORAGE_KEY);
      if (isLangCode(saved)) return saved;
    } catch { /* storage unavailable */ }
    return "en";
  });
  const manualRef = useRef(false);
  useEffect(() => {
    try {
      if (isLangCode(localStorage.getItem(LANG_STORAGE_KEY)) || isLangCode(localStorage.getItem(LEGACY_LANG_STORAGE_KEY))) { manualRef.current = true; return; }
    } catch { /* ignore */ }
    let cancelled = false;
    const applyBrowser = () => {
      for (const tag of navigator.languages ?? [navigator.language]) {
        const hit = langFromBrowserTag(tag);
        if (hit) { if (!cancelled && !manualRef.current) setLangState(hit); return; }
      }
    };
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 2500);
    // Country-level lookup only: the IP itself is never stored or displayed.
    fetch("https://api.country.is/", { signal: ctrl.signal })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error("geo"))))
      .then((data: { country?: string }) => {
        clearTimeout(timer);
        const mapped = data.country ? COUNTRY_LANG[data.country.toUpperCase()] : undefined;
        if (!cancelled && !manualRef.current) {
          if (mapped) setLangState(mapped);
          else applyBrowser();
        }
      })
      .catch(() => { clearTimeout(timer); if (!cancelled) applyBrowser(); });
    return () => { cancelled = true; ctrl.abort(); clearTimeout(timer); };
  }, []);
  const setLang = (code: LangCode) => {
    manualRef.current = true;
    setLangState(code);
    try { localStorage.setItem(LANG_STORAGE_KEY, code); } catch { /* ignore */ }
  };
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = langMeta(lang).dir;
  }, [lang]);
  return { lang, setLang, t: STRINGS[lang] };
}

/* ---------- small building blocks ---------- */
function Reveal({ children, className = "", delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) { el.classList.add("is-in"); io.disconnect(); } }),
      { threshold: 0.12 },
    );
    io.observe(el);
    const fallback = setTimeout(() => el.classList.add("is-in"), 1400);
    return () => { io.disconnect(); clearTimeout(fallback); };
  }, []);
  return <div ref={ref} className={`reveal ${className}`} style={{ transitionDelay: `${delay}ms` }}>{children}</div>;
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

function SectionHead({ title, sub, dark = false }: { index?: string; kicker?: string; title: string; sub?: string; dark?: boolean }) {
  return (
    <Reveal>
      <h2 className={`font-display max-w-3xl text-3xl font-bold leading-[1.12] tracking-tight sm:text-[40px] ${dark ? "text-white" : "text-[var(--text)]"}`}>{title}</h2>
      {sub && <p className={`mt-4 max-w-2xl text-base leading-relaxed ${dark ? "text-white/70" : "text-[var(--dim)]"}`}>{sub}</p>}
    </Reveal>
  );
}

function PageHead({ title, sub }: { kicker?: string; title: string; sub?: string }) {
  return (
    <section className="bg-white">
      <div className="mx-auto grid max-w-7xl items-end gap-6 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-[1.5fr_1fr] lg:gap-16">
        <h1 className="font-display text-4xl font-bold leading-[1.08] tracking-tight sm:text-[52px]">{title}</h1>
        {sub && <p className="max-w-xl text-base leading-relaxed text-[var(--dim)] lg:pb-2 lg:text-lg">{sub}</p>}
      </div>
    </section>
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
    [t.about, "about"], [t.products, "products"], [lang.startsWith("zh") ? "OEM / ODM 定制" : "OEM / ODM", "oem-odm"], [t.solutions, "solutions"],
    [t.manufacturing, "manufacturing"], [t.cases, "cases"], [t.resources, "resources"], [t.contact, "contact"],
  ];
  const goPage = (p: Page) => { setMenuOpen(false); go(p); };
  return (
    <header className={`sticky top-0 z-40 border-b bg-white pt-safe transition ${scrolled ? "border-[var(--border)]" : "border-transparent"}`}>
      <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3 sm:px-6">
        <button type="button" onClick={() => goPage("home")} aria-label={`${BRAND} ${BRAND_CN} — ${t.home}`} className="shrink-0">
          <img src={logoImg} alt="" aria-hidden="true" className="h-10 w-auto sm:h-11" />
        </button>
        <nav className="ms-6 hidden flex-1 items-center gap-5 xl:flex" aria-label="Primary">
          {nav.map(([label, p]) => (
            <button key={p} type="button" onClick={() => goPage(p)} aria-current={page === p ? "page" : undefined}
              className={`relative py-1 text-sm font-semibold transition hover:text-[#1b4b96] ${page === p ? "text-[#1b4b96]" : "text-[var(--text)]/80"}`}>
              {label}
              {page === p && <span className="absolute inset-x-0 -bottom-0.5 h-0.5 rounded-[6px] bg-[var(--volt)]" aria-hidden="true" />}
            </button>
          ))}
        </nav>
        <div className="ms-auto flex items-center gap-2 xl:ms-0">
          <LanguagePicker lang={lang} setLang={setLang} t={t} />
          <button type="button" onClick={() => goPage("contact")}
            className="hidden rounded-[6px] bg-[var(--ink)] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#1b4b96] sm:block">
            {t.getQuote}
          </button>
          <button type="button" aria-label={menuOpen ? t.close : t.menu} aria-expanded={menuOpen}
            onClick={() => setMenuOpen((v) => !v)}
            className="grid h-10 w-10 place-items-center rounded-[6px] border border-[var(--border)] bg-white xl:hidden">
            {menuOpen ? I.x : I.menu}
          </button>
        </div>
      </div>
      {menuOpen && (
        <nav className="bg-white px-4 pb-5 pt-2 xl:hidden" aria-label="Mobile">
          {([[t.home, "home"], ...nav] as [string, Page][]).map(([label, p]) => (
            <button key={p} type="button" onClick={() => goPage(p)} aria-current={page === p ? "page" : undefined}
              className={`flex w-full items-center justify-between py-3.5 text-start text-base font-semibold ${page === p ? "text-[#1b4b96]" : ""}`}>
              {label}
            </button>
          ))}
          <button type="button" onClick={() => goPage("contact")}
            className="mt-4 w-full rounded-[6px] bg-[var(--ink)] py-3.5 text-base font-bold text-white">
            {t.getQuote}
          </button>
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
    <button type="button" onClick={() => open(product.id)} aria-label={name}
      className="group block h-full w-full text-start">
      <span className={`relative block overflow-hidden rounded-[6px] bg-[#edf1f6] ${compact ? "aspect-[4/3]" : "aspect-[4/3]"}`}>
        <img src={product.image.src} alt={bi(product.image.alt, lang)} loading="lazy"
          className="absolute inset-0 h-full w-full object-contain p-6" />
      </span>
      <span className="block px-1 pt-5">
        <span className={`font-display block font-bold leading-snug tracking-tight transition group-hover:text-[#1b4b96] ${compact ? "text-xl" : "text-xl"}`}>{name}</span>
        <span className="tnum font-display mt-2 block text-base font-bold text-[#1b4b96]">{product.headline}</span>
        {!compact && <span className="mt-2.5 block text-sm leading-relaxed text-[var(--dim)]">{bi(product.tagline, lang)}</span>}
      </span>
    </button>
  );
}

/* ---------- specification table: V / Ah / kWh in separate columns or rows ---------- */
function SpecTableView({ table, lang }: { table: SpecTable; lang: LangCode }) {
  const cell = (c: string | BiText) => (typeof c === "string" ? c : bi(c, lang));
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
                  className={`px-5 py-3.5 font-bold ${!wide && i === 0 ? "w-2/5" : ""}`}>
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

/* ---------- quote CTA band (home + about): title + button only.
   Light band so it reads as its own module above the dark footer.
   Email / phone / address appear once, in the footer (and in full on Contact). ---------- */
function QuoteCta({ t, copy, go }: { t: Strings; copy: PageCopy; go: (p: Page) => void }) {
  return (
    <section className="bg-[#e8eef6] py-14 text-[var(--ink)] sm:py-16">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-10 gap-y-7 px-4 sm:px-6">
        <h2 className="font-display max-w-2xl text-3xl font-bold tracking-tight sm:text-4xl">{copy.homeCtaTitle}</h2>
        <button type="button" onClick={() => go("contact")}
          className="inline-flex shrink-0 items-center gap-2 rounded-[6px] bg-[var(--ink)] px-8 py-4 text-base font-bold text-white transition hover:bg-[#1b4b96]">
          {t.getQuote}
        </button>
      </div>
    </section>
  );
}

/* ---------- home hero slideshow: add or remove slides here ---------- */
const HOME_HERO_SLIDES: { productId: string; kicker: BiText; title: BiText; subtitle: BiText }[] = [
  { productId: "vehicle-lfp-pack", kicker: { en: "POWER BATTERY PACK", zh: "动力电池 PACK" }, title: { en: "Battery systems engineered for mobility", zh: "面向移动设备的电池系统" }, subtitle: { en: "Vehicle LFP battery packs designed around your platform, operating conditions and integration requirements.", zh: "围绕整车平台、运行工况与集成要求，提供车用磷酸铁锂电池 PACK 方案。" } },
  { productId: "residential-storage", kicker: { en: "RESIDENTIAL ENERGY STORAGE", zh: "户用储能电池" }, title: { en: "Reliable energy storage for the home", zh: "为家庭能源提供可靠储备" }, subtitle: { en: "Wall-mounted and floor-standing 5 / 10 / 16 kWh battery systems for residential solar and backup power.", zh: "覆盖 5 / 10 / 16 kWh 壁挂与落地产品，适配户用光伏与家庭备电场景。" } },
  { productId: "ess-261-liquid-cooled", kicker: { en: "COMMERCIAL & INDUSTRIAL STORAGE", zh: "工商业储能系统" }, title: { en: "Storage solutions built for demanding sites", zh: "面向复杂工商业场景的储能方案" }, subtitle: { en: "Explore the 261 kWh liquid-cooled system and integrated battery solutions for commercial and industrial projects.", zh: "了解 261 kWh 液冷储能系统及面向工商业项目的电池系统方案。" } },
];

function HomeHero({ t, lang, go, openProduct }: { t: Strings; lang: LangCode; go: (p: Page) => void; openProduct: (id: string) => void }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const zh = lang.startsWith("zh");
  const slide = HOME_HERO_SLIDES[index];
  const product = PRODUCTS.find((p) => p.id === slide.productId);
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(media.matches);
    const onChange = (event: MediaQueryListEvent) => setReducedMotion(event.matches);
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);
  useEffect(() => {
    if (paused || reducedMotion) return;
    const timer = window.setInterval(() => setIndex((current) => (current + 1) % HOME_HERO_SLIDES.length), 6500);
    return () => window.clearInterval(timer);
  }, [paused, reducedMotion]);
  if (!product) return null;
  return (
    <section className="relative isolate overflow-hidden bg-[var(--ink)] text-white" role="region"
      aria-roledescription="carousel" aria-label={zh ? "万航益电核心电池产品" : "Universal Aerial Power battery solutions"}
      onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setPaused(false); }}>
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_78%_48%,rgba(18,165,189,0.24),transparent_42%),linear-gradient(115deg,#07172e_0%,#102b50_62%,#163e67_100%)]" />
      <div className="relative mx-auto grid min-h-[620px] max-w-7xl items-center gap-8 px-4 pb-20 pt-16 sm:px-6 sm:pb-24 lg:min-h-[650px] lg:grid-cols-[1.02fr_0.98fr] lg:gap-12 lg:pt-20">
        <div className="relative z-10 max-w-2xl">
          <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#6bd3e2]"><span className="h-px w-8 bg-[#6bd3e2]" />{bi(slide.kicker, lang)}</p>
          <p className="mt-7 text-sm font-semibold tracking-wide text-white/65">UNIVERSAL AERIAL POWER</p>
          <h1 className="mt-4 max-w-[13ch] font-display text-4xl font-bold leading-[1.08] tracking-tight sm:text-5xl lg:text-[3.65rem]">{bi(slide.title, lang)}</h1>
          <p className="mt-6 max-w-xl text-base leading-8 text-white/75 sm:text-lg">{bi(slide.subtitle, lang)}</p>
          <div className="mt-9 flex flex-wrap gap-3">
            <button type="button" onClick={() => openProduct(product.id)} className="rounded-md bg-white px-6 py-3.5 text-sm font-bold text-[var(--ink)] transition hover:bg-[#b8edf2]">{zh ? "查看产品规格" : "Explore this product"}</button>
            <button type="button" onClick={() => go("contact")} className="rounded-md border border-white/35 px-6 py-3.5 text-sm font-bold text-white transition hover:border-white hover:bg-white/10">{t.getQuote}</button>
          </div>
          <p className="mt-8 text-sm font-semibold text-white/65"><span className="text-white">{product.headline}</span><span className="mx-2 text-white/30">·</span>{zh ? "查看技术参数与定制选项" : "Technical specifications and customization"}</p>
        </div>
        <div className="relative flex min-h-[300px] items-center justify-center sm:min-h-[390px] lg:min-h-[470px]">
          <div className="absolute inset-4 rounded-full bg-[#38b8d0]/10 blur-3xl" />
          <div className="relative flex h-[300px] w-full items-center justify-center rounded-2xl border border-white/10 bg-white/[0.06] p-5 shadow-2xl shadow-black/20 backdrop-blur-sm sm:h-[390px] lg:h-[450px]">
            <img key={product.id} src={product.image.src} alt={bi(product.image.alt, lang)} fetchPriority="high" className="max-h-full w-full object-contain drop-shadow-[0_24px_32px_rgba(0,0,0,0.32)]" />
            <div className="absolute bottom-4 left-4 rounded-md border border-white/15 bg-[#07172e]/75 px-4 py-2 text-xs font-semibold tracking-wide text-white/85 backdrop-blur">{bi(product.name, lang)}</div>
          </div>
        </div>
      </div>
      <div className="absolute inset-x-0 bottom-5 z-20">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-2" role="group" aria-label={zh ? "选择首页主视觉" : "Choose featured product"}>
            {HOME_HERO_SLIDES.map((item, i) => (
              <button key={item.productId} type="button" onClick={() => setIndex(i)} aria-label={(zh ? "第" : "Slide ") + (i + 1) + (zh ? "张" : "")} aria-current={i === index} className="flex h-8 items-center">
                <span className={"block h-[3px] rounded-full transition-all " + (i === index ? "w-10 bg-white" : "w-6 bg-white/35 hover:bg-white/70")} />
              </button>
            ))}
          </div>
          <span className="text-xs font-semibold tracking-[0.16em] text-white/55">0{index + 1} <span className="mx-1">/</span> 0{HOME_HERO_SLIDES.length}</span>
        </div>
      </div>
    </section>
  );
}

function HomePage({ t, lang, copy, go, openProduct }: { t: Strings; lang: LangCode; copy: PageCopy; go: (p: Page) => void; openProduct: (id: string) => void }) {
  const zh = lang.startsWith("zh");
  const featuredIds = ["vehicle-lfp-pack", "autonomous-tractor-battery", "residential-storage", "ess-261-liquid-cooled"];
  const featured = featuredIds.map((id) => PRODUCTS.find((p) => p.id === id)).filter((p): p is Product => Boolean(p));
  const powerLead = PRODUCTS.find((p) => p.id === "vehicle-lfp-pack");
  const storageLead = PRODUCTS.find((p) => p.id === "residential-storage");
  const homeCases = [CASES[1], CASES[3]].filter(Boolean) as typeof CASES;
  const homeAreaLinks = [
    { areaIndex: 0, productId: "autonomous-tractor-battery" },
    { areaIndex: 2, productId: "vehicle-lfp-pack" },
    { areaIndex: 9, productId: "residential-storage" },
    { areaIndex: 8, productId: "pv-storage-charging-unit" },
    { areaIndex: 1, productId: "laser-mower-battery" },
    { areaIndex: 5, productId: "parking-start-battery" },
  ];
  const sectionLink = (label: string, onClick: () => void) => (
    <button type="button" onClick={onClick} className="shrink-0 text-sm font-bold text-[#1b4b96] transition hover:text-[var(--ink)]">{label} <span aria-hidden="true">↗</span></button>
  );
  return (
    <main>
      <HomeHero t={t} lang={lang} go={go} openProduct={openProduct} />
      <section className="border-b border-[var(--border)] bg-white">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
          <dl className="grid grid-cols-2 gap-y-6 lg:grid-cols-4 lg:gap-y-0">
            {copy.homeFigures.map(([value, label]) => <div key={label} className="border-s-[3px] border-[#12a5bd] ps-4 sm:ps-6"><dd className="tnum font-display text-2xl font-bold text-[var(--ink)] sm:text-[30px]">{value}</dd><dt className="mt-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-[var(--dim)]">{label}</dt></div>)}
          </dl>
          <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-[var(--border)] pt-4 text-xs font-semibold text-[var(--dim)]">
            <span>{copy.aboutCerts.map((c) => c.name).join("  ·  ")}</span>
            <button type="button" onClick={() => go("manufacturing")} className="font-bold text-[#1b4b96] hover:underline">{copy.viewManufacturing} ↗</button>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20">
        <div className="max-w-2xl">
          <SectionHead index="01" kicker={zh ? "业务方向" : "WHAT WE BUILD"} title={zh ? "两大产品方向，一套工程交付能力" : "Two product lines. One engineering partner."} />
          <p className="mt-4 text-sm leading-7 text-[var(--dim)]">{zh ? "从车用动力电池 PACK 到户用、工商业储能系统，围绕实际设备与项目需求提供电池系统设计、集成和制造。" : "From vehicle power battery PACKs to residential and commercial energy storage, we engineer and manufacture battery systems around real equipment and project requirements."}</p>
        </div>
        <div className="mt-9 grid gap-5 lg:grid-cols-2">
          {[
            { product: powerLead, number: "01", title: zh ? "动力电池 PACK" : "Power Battery PACK", desc: zh ? "车用、农机、物流车、低速车与特种设备动力系统。" : "Power systems for vehicles, agricultural machinery, logistics fleets, low-speed vehicles and special equipment.", tags: zh ? ["车用 LFP PACK", "农机电池", "工业设备电池"] : ["Vehicle LFP PACK", "Agricultural", "Industrial equipment"] },
            { product: storageLead, number: "02", title: zh ? "储能电池系统" : "Energy Storage Systems", desc: zh ? "户用储能、工商业液冷储能、光储充及移动应急电源。" : "Residential storage, C&I liquid-cooled systems, PV-storage-charging and mobile backup power.", tags: zh ? ["户用储能", "工商业储能", "移动储能"] : ["Residential", "Commercial & industrial", "Mobile storage"] },
          ].map((line) => line.product && (
            <button key={line.number} type="button" onClick={() => go("products")} className="group grid min-h-[260px] overflow-hidden rounded-xl border border-[var(--border)] bg-white text-start transition hover:-translate-y-1 hover:shadow-xl sm:grid-cols-[0.9fr_1.1fr]">
              <span className="relative flex min-h-[210px] items-center justify-center bg-[#edf2f8] p-5"><img src={line.product.image.src} alt={bi(line.product.image.alt, lang)} loading="lazy" className="max-h-[220px] w-full object-contain transition duration-500 group-hover:scale-[1.04]" /></span>
              <span className="flex flex-col justify-center p-6 sm:p-7">
                <span className="text-xs font-bold tracking-[0.18em] text-[#1b4b96]">{line.number} / {zh ? "核心业务" : "CORE BUSINESS"}</span>
                <span className="mt-3 font-display text-2xl font-bold tracking-tight text-[var(--ink)]">{line.title}</span>
                <span className="mt-3 text-sm leading-7 text-[var(--dim)]">{line.desc}</span>
                <span className="mt-5 flex flex-wrap gap-2">{line.tags.map((tag) => <span key={tag} className="rounded-full bg-[#edf2f8] px-3 py-1.5 text-xs font-semibold text-[#28466e]">{tag}</span>)}</span>
                <span className="mt-5 text-sm font-bold text-[#1b4b96]">{zh ? "浏览产品" : "Explore products"} ↗</span>
              </span>
            </button>
          ))}
        </div>
      </section>

      <section className="bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-5"><div className="min-w-64 flex-1"><SectionHead index="02" kicker={zh ? "产品中心" : "PRODUCT PORTFOLIO"} title={zh ? "主推电池 PACK 与储能产品" : "Featured Battery PACKs & Storage"} /><p className="mt-3 max-w-2xl text-sm leading-7 text-[var(--dim)]">{copy.homeFeaturedSub}</p></div>{sectionLink(copy.viewAllProducts, () => go("products"))}</div>
          <div className="mt-10 grid gap-x-6 gap-y-10 sm:grid-cols-2 xl:grid-cols-4">{featured.map((product, i) => <Reveal key={product.id} delay={i * 60}><ProductCard t={t} lang={lang} product={product} open={openProduct} compact /></Reveal>)}</div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20">
        <div className="flex flex-wrap items-end justify-between gap-5"><div className="min-w-64 flex-1"><SectionHead index="03" kicker={t.applications} title={zh ? "从设备应用，找到对应电池方案" : "Start with your application"} /><p className="mt-3 max-w-2xl text-sm leading-7 text-[var(--dim)]">{zh ? "按车辆、农机和储能场景进入对应产品，查看规格与定制选项。" : "Choose the equipment or energy application first, then open a relevant battery product to review specifications and customization options."}</p></div>{sectionLink(copy.viewAllApplications, () => go("solutions"))}</div>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {homeAreaLinks.map(({ areaIndex, productId }, i) => {
            const area = AREAS[areaIndex]; const product = PRODUCTS.find((p) => p.id === productId);
            if (!area || !product) return null;
            return <Reveal key={productId} delay={(i % 3) * 60}><button type="button" onClick={() => openProduct(product.id)} className="group flex h-full w-full flex-col overflow-hidden rounded-xl border border-[var(--border)] bg-white text-start transition hover:-translate-y-1 hover:shadow-lg">
              <span className="relative block aspect-[16/10] w-full overflow-hidden bg-[#edf2f8]"><img src={area.image.src} alt={bi(area.image.alt, lang)} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]" /></span>
              <span className="flex flex-1 flex-col p-5"><span className="font-display text-lg font-bold text-[var(--ink)]">{bi(area.title, lang)}</span><span className="mt-2 text-sm leading-6 text-[var(--dim)]">{bi(area.text, lang)}</span><span className="mt-auto pt-5 text-xs font-bold text-[#1b4b96]">{(zh ? "查看匹配产品：" : "Matched product: ") + bi(product.name, lang)} ↗</span></span>
            </button></Reveal>;
          })}
        </div>
      </section>

      <section className="bg-[var(--ink)] py-16 text-white sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6"><div className="grid gap-10 lg:grid-cols-[0.82fr_1.18fr] lg:items-start">
          <div><SectionHead index="04" dark kicker="OEM / ODM" title={zh ? "按设备需求定制电池 PACK" : "Custom battery PACKs, built around your equipment"} />
            <p className="mt-5 text-sm leading-7 text-white/70">{zh ? "提供从需求梳理、电芯与 BMS 选型、结构设计到样机验证和批量制造的工程协作。" : "Work with one engineering team from requirements and cell / BMS selection through mechanical design, prototype validation and production."}</p>
            <button type="button" onClick={() => go("contact")} className="mt-7 rounded-md bg-white px-6 py-3.5 text-sm font-bold text-[var(--ink)] transition hover:bg-[#b8edf2]">{zh ? "提交定制需求" : "Submit your requirements"} ↗</button>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">{copy.homeProcess.map((step, i) => <Reveal key={step.title} delay={i * 50}><div className="h-full rounded-lg border border-white/15 bg-white/[0.05] p-5"><span className="font-display text-sm font-bold tracking-[0.16em] text-[#70d8e6]">0{i + 1}</span><h3 className="mt-3 font-display text-lg font-bold">{step.title}</h3><p className="mt-2 text-sm leading-6 text-white/65">{step.text}</p></div></Reveal>)}</div>
        </div></div>
      </section>

      <section className="bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6"><div className="flex flex-wrap items-end justify-between gap-5"><div className="max-w-2xl"><SectionHead index="05" kicker={zh ? "制造与质量" : "ENGINEERING & QUALITY"} title={zh ? "从设计、仿真到生产测试" : "Engineering through manufacturing and testing"} /><p className="mt-3 text-sm leading-7 text-[var(--dim)]">{copy.aboutMfgSub}</p></div>{sectionLink(copy.viewManufacturing, () => go("manufacturing"))}</div>
          <div className="mt-9 grid gap-5 lg:grid-cols-[1.1fr_0.9fr]"><div className="grid grid-cols-2 gap-3">
            {[{ src: processCellTestImg, label: zh ? "电芯检测" : "Cell testing" }, { src: processStackingImg, label: zh ? "模组堆叠" : "Module stacking" }, { src: processLaserImg, label: zh ? "激光焊接" : "Laser welding" }, { src: processChargeImg, label: zh ? "充放电测试" : "Charge / discharge testing" }].map((item) => <div key={item.label} className="overflow-hidden rounded-lg bg-[#edf2f8]"><img src={item.src} alt={item.label} loading="lazy" className="aspect-[4/3] w-full object-cover" /><p className="px-3 py-2.5 text-xs font-semibold text-[var(--dim)]">{item.label}</p></div>)}
          </div><div className="flex flex-col justify-center rounded-xl bg-[#f2f5f9] p-6 sm:p-8"><p className="text-xs font-bold uppercase tracking-[0.16em] text-[#1b4b96]">{zh ? "制造能力" : "MANUFACTURING CAPABILITY"}</p><div className="mt-5 space-y-5">{copy.aboutMfgPoints.map((point) => <div key={point.title} className="border-b border-[var(--border)] pb-4 last:border-0 last:pb-0"><h3 className="font-display text-base font-bold text-[var(--ink)]">{point.title}</h3><p className="mt-1.5 text-sm leading-6 text-[var(--dim)]">{point.text}</p></div>)}</div></div></div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20">
        <div className="flex flex-wrap items-end justify-between gap-5"><div className="min-w-64 flex-1"><SectionHead index="06" kicker={t.cases} title={copy.homeCasesTitle} /><p className="mt-3 text-sm leading-7 text-[var(--dim)]">{zh ? "了解储能项目的系统构成与应用场景。" : "Explore selected deployments and the system configurations behind them."}</p></div>{sectionLink(copy.viewAllCases, () => go("cases"))}</div>
        <div className="mt-9 grid gap-5 md:grid-cols-2">{homeCases.map((item, i) => <Reveal key={item.title.en} delay={i * 70}><button type="button" onClick={() => go("cases")} className="group block w-full overflow-hidden rounded-xl border border-[var(--border)] bg-white text-start transition hover:shadow-lg">
          <span className="block aspect-[16/9] overflow-hidden bg-[#edf2f8]"><img src={item.image.src} alt={bi(item.image.alt, lang)} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]" /></span>
          <span className="block p-5"><span className="block font-display text-xl font-bold text-[var(--ink)]">{bi(item.title, lang)}</span><span className="mt-2 block font-display text-lg font-bold text-[#1b4b96]">{item.scale}</span><span className="mt-2 block text-sm leading-6 text-[var(--dim)]">{bi(item.config, lang)}</span></span>
        </button></Reveal>)}</div>
      </section>

      <section className="bg-[#f2f5f9] py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6"><div className="flex flex-wrap items-end justify-between gap-5"><div><SectionHead index="07" kicker={t.resources} title={zh ? "采购与工程评估常见问题" : "Questions from battery buyers and engineers"} /><p className="mt-3 text-sm leading-7 text-[var(--dim)]">{zh ? "先了解项目需求需要哪些参数，再与工程团队沟通。" : "Understand the information that helps scope a battery project before speaking with our engineering team."}</p></div>{sectionLink(zh ? "更多技术资料" : "More resources", () => go("resources"))}</div>
          <div className="mt-8 grid gap-3 md:grid-cols-2">{copy.faq.slice(0, 4).map((item) => <details key={item.q} className="rounded-lg border border-[var(--border)] bg-white p-5"><summary className="cursor-pointer font-semibold text-[var(--ink)]">{item.q}</summary><p className="mt-3 text-sm leading-7 text-[var(--dim)]">{item.a}</p></details>)}</div>
        </div>
      </section>
      <QuoteCta t={t} copy={copy} go={go} />
    </main>
  );
}

/* ---------- about: redesigned as a manufacturer profile — page head,
   factory photo with the company lead and mission, key figures, the two
   business lines with product imagery, manufacturing strength with selected
   process photos, the certificate wall, partnerships & customers, quote CTA.
   Full capacity / process / equipment detail stays on Manufacturing. ---------- */
const ABOUT_CERT_IMGS = [certIatfImg, certIso9001Img, certIso14001Img, certIso45001Img];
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
  const lead = copy.aboutIntro[0] ?? "";
  const body = copy.aboutIntro[1] ?? "";
  const zh = lang.startsWith("zh");
  /* one representative product image per business line, plus a short index
     of that line's systems (full cards and spec tables live on Products) */
  const lineCategories: CatKey[][] = [["catPower", "catSmall"], ["catCommercial", "catResidential", "catMobile"]];
  const lineHeroIds = ["vehicle-lfp-pack", "ess-261-liquid-cooled"];
  return (
    <main>
      {/* page head: title and positioning, slogan & values alongside */}
      <section className="bg-white">
        <div className="mx-auto max-w-7xl px-4 pt-14 sm:px-6 sm:pt-20">
          <div className="grid items-end gap-8 lg:grid-cols-12 lg:gap-14">
            <Reveal className="lg:col-span-8">
              <h1 className="font-display text-[40px] font-bold leading-[1.1] tracking-tight sm:text-[56px]">
                {copy.aboutTitle}
              </h1>
              <p className="mt-5 max-w-2xl text-lg leading-relaxed text-[var(--dim)] sm:text-xl sm:leading-relaxed">
                {copy.aboutPositioning}
              </p>
            </Reveal>
            <Reveal delay={80} className="lg:col-span-4">
              <div className="lg:pb-1.5">
                <p className="font-display text-base font-semibold leading-snug tracking-tight">{SLOGAN}</p>
                <p className="mt-2.5 text-xs font-bold uppercase tracking-[0.22em] text-[#2456a6]">{copy.valuesLine}</p>
              </div>
            </Reveal>
          </div>

          {/* first screen: factory photo beside the company lead + mission */}
          <div className="mt-12 grid gap-10 sm:mt-16 lg:grid-cols-12 lg:gap-14">
            <Reveal className="lg:col-span-7">
              <figure>
                <div className="overflow-hidden rounded-[6px]">
                  <img src={factoryBuildingImg} alt={copy.aboutFactoryCaption}
                    className="aspect-[16/10] w-full object-cover" loading="eager" />
                </div>
                <figcaption className="mt-3.5 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
                  <span className="text-sm font-semibold">{copy.aboutFactoryCaption}</span>
                  <span className="text-sm text-[var(--dim)]">{zh ? ADDRESS_CN : ADDRESS_EN}</span>
                </figcaption>
              </figure>
            </Reveal>
            <Reveal delay={80} className="lg:col-span-5">
              <p className="font-display text-[22px] font-semibold leading-[1.5] tracking-tight sm:text-2xl sm:leading-[1.45]">
                {lead}
              </p>
              <p className="mt-6 leading-[1.85] text-[var(--dim)]">{body}</p>
              <div className="mt-9 rounded-[6px] bg-[#eef3f9] p-6 sm:p-7">
                <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#2456a6]">{copy.missionTitle}</p>
                <p className="font-display mt-3 text-lg font-semibold leading-[1.55] tracking-tight sm:text-xl sm:leading-[1.5]">
                  {copy.mission}
                </p>
              </div>
            </Reveal>
          </div>

          {/* key figures: one row of large numbers, separated by whitespace */}
          <Reveal>
            <dl className="grid grid-cols-2 gap-x-6 gap-y-9 py-14 sm:grid-cols-3 sm:py-16 lg:grid-cols-6 lg:gap-y-0">
              {copy.aboutFigures.map(([value, label]) => (
                <div key={label}>
                  <dd className="tnum font-display whitespace-nowrap text-[26px] font-bold leading-none tracking-tight text-[var(--ink)] xl:text-[30px]">{value}</dd>
                  <dt className="mt-2.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--dim)]">{label}</dt>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>
      </section>

      {/* two business lines: one large product image each, short text,
          a compact system index and the entry into Products */}
      <section className="py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <SectionHead title={copy.homeBusinessTitle} />
          <div className="mt-12 grid gap-14 md:grid-cols-2 md:gap-10 lg:gap-14">
            {copy.homeBusiness.map((b, i) => {
              const hero = PRODUCTS.find((p) => p.id === lineHeroIds[i]);
              const systems = PRODUCTS.filter((p) => (lineCategories[i] ?? []).includes(p.category)).slice(0, 4);
              return (
                <Reveal key={b.title} delay={i * 80}>
                  <article className="flex h-full flex-col">
                    {hero && (
                      <div className="overflow-hidden rounded-[6px] bg-[#f8fafc]">
                        <img src={hero.image.src} alt={bi(hero.image.alt, lang)} loading="lazy"
                          className="aspect-[4/3] w-full object-contain p-8 sm:p-10" />
                      </div>
                    )}
                    <h3 className="font-display mt-8 text-[28px] font-bold leading-tight tracking-tight">{b.title}</h3>
                    <p className="mt-3 max-w-md leading-[1.8] text-[var(--dim)]">{b.text}</p>
                    <ul className="mt-7 flex-1 space-y-3">
                      {systems.map((p) => (
                        <li key={p.id} className="flex flex-wrap items-baseline justify-between gap-x-5 gap-y-0.5">
                          <span className="text-sm font-semibold">{bi(p.name, lang)}</span>
                          <span className="tnum text-sm font-bold text-[#1b4b96]">{p.headline}</span>
                        </li>
                      ))}
                    </ul>
                    <button type="button" onClick={() => goProducts(b.category)}
                      className="mt-9 self-start rounded-[6px] bg-[var(--ink)] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#1b4b96]">
                      {t.exploreProducts}
                    </button>
                  </article>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* manufacturing strength: capacity & equipment points beside selected
          process photos; the full detail is one click away */}
      <section className="bg-white py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div className="min-w-64 flex-1">
              <SectionHead title={copy.aboutMfgTitle} sub={copy.aboutMfgSub} />
            </div>
            <Reveal delay={80}>
              <button type="button" onClick={() => go("manufacturing")}
                className="shrink-0 text-sm font-bold text-[#1b4b96] transition hover:text-[var(--ink)]">
                {copy.viewManufacturing}
              </button>
            </Reveal>
          </div>
          <div className="mt-12 grid gap-12 lg:grid-cols-12 lg:gap-14">
            <Reveal className="lg:col-span-5">
              <div className="space-y-8">
                {copy.aboutMfgPoints.map((point) => (
                  <div key={point.title}>
                    <h3 className="font-display text-lg font-bold tracking-tight">{point.title}</h3>
                    <p className="mt-1.5 max-w-md leading-[1.75] text-[var(--dim)]">{point.text}</p>
                  </div>
                ))}
              </div>
              <p className="mt-10 max-w-md text-sm leading-[1.8] text-[var(--dim)]">
                <span className="font-bold text-[var(--text)]">{copy.equipmentTitle}</span>
                {" — "}{copy.equipment.join(" · ")}
              </p>
            </Reveal>
            <Reveal delay={80} className="lg:col-span-7">
              <div className="grid grid-cols-2 gap-5">
                {ABOUT_PROCESS.map(([src, captionIndex], i) => {
                  const caption = copy.processCaptions[captionIndex] ?? "";
                  return (
                    <figure key={caption} className={i === 0 ? "col-span-2" : ""}>
                      <div className="overflow-hidden rounded-[6px]">
                        <img src={src} alt={caption} loading="lazy"
                          className={`w-full object-cover ${i === 0 ? "aspect-[16/9]" : "aspect-[4/3]"}`} />
                      </div>
                      <figcaption className="mt-2.5 text-sm font-semibold leading-snug">{caption}</figcaption>
                    </figure>
                  );
                })}
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* certifications: four certificates in a row, tap to enlarge */}
      <section className="py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <SectionHead title={copy.certTitle} sub={copy.aboutCertSub} />
          <div className="mt-12 grid grid-cols-2 gap-x-6 gap-y-12 lg:grid-cols-4">
            {copy.aboutCerts.map((cert, i) => (
              <Reveal key={cert.name} delay={(i % 4) * 60}>
                <button type="button" onClick={() => setLightbox(i)}
                  aria-label={`${copy.aboutEnlarge}: ${cert.name}`}
                  className="group block w-full text-start">
                  <span className="block rounded-[6px] bg-white px-4 py-6">
                    <img src={ABOUT_CERT_IMGS[i]} alt={`${cert.name} — ${cert.detail}`} loading="lazy"
                      className="mx-auto h-40 w-auto object-contain sm:h-48" />
                  </span>
                  <span className="font-display mt-5 block text-lg font-bold leading-snug tracking-tight transition group-hover:text-[#1b4b96]">
                    {cert.name}
                  </span>
                  <span className="mt-1 block text-sm leading-snug text-[var(--dim)]">{cert.detail}</span>
                  <span className="mt-2.5 block text-sm font-bold text-[#1b4b96]">{copy.aboutEnlarge}</span>
                </button>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* partnerships & customers */}
      <section className="bg-white py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <SectionHead title={copy.aboutCoopTitle} />
          <div className="mt-12 grid gap-x-14 gap-y-10 sm:grid-cols-2">
            {copy.aboutCoop.map((item, i) => (
              <Reveal key={item.title} delay={(i % 2) * 70}>
                <h3 className="font-display text-xl font-bold tracking-tight">{item.title}</h3>
                <p className="mt-2 max-w-lg leading-[1.8] text-[var(--dim)]">{item.text}</p>
              </Reveal>
            ))}
          </div>
          <Reveal>
            <div className="mt-16">
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-[var(--dim)]">{copy.partnersTitle}</p>
              <ul className="mt-5 flex flex-wrap gap-x-12 gap-y-4">
                {copy.partners.map((name) => (
                  <li key={name} className="font-display text-2xl font-bold tracking-tight">{name}</li>
                ))}
              </ul>
              <p className="mt-4 text-sm leading-relaxed text-[var(--dim)]">{copy.partnersNote}</p>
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
            <img src={ABOUT_CERT_IMGS[lightbox]}
              alt={`${copy.aboutCerts[lightbox].name} — ${copy.aboutCerts[lightbox].detail}`}
              className="mx-auto max-h-[78vh] w-[min(88vw,380px)] rounded-[6px] bg-white object-contain" />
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

/* ---------- OEM / ODM engineering page ---------- */
function OemOdmPage({ t, lang, go, openProduct }: {
  t: Strings; lang: LangCode; go: (p: Page) => void; openProduct: (id: string) => void;
}) {
  const zh = lang.startsWith("zh");
  const products = ["vehicle-lfp-pack", "autonomous-tractor-battery", "residential-storage", "ess-261-liquid-cooled"]
    .map((id) => PRODUCTS.find((product) => product.id === id))
    .filter((product): product is Product => Boolean(product));
  const capabilities = [
    { n: "01", title: zh ? "电气方案" : "Electrical architecture", text: zh ? "围绕目标电压、容量、持续与峰值电流、电芯组合及充放电需求进行方案评估。" : "Scope the target voltage, capacity, continuous and peak current, cell configuration and charge / discharge requirements." },
    { n: "02", title: zh ? "结构与安装" : "Mechanical design", text: zh ? "结合设备空间、安装方式、外壳结构、接口位置与线束走向讨论集成方案。" : "Review available space, mounting, enclosure layout, connector locations and cable routing around the host equipment." },
    { n: "03", title: zh ? "BMS 与通讯" : "BMS & communication", text: zh ? "根据设备控制逻辑评估保护策略、状态监测、通讯接口与协议适配需求。" : "Evaluate protection logic, monitoring, interfaces and protocol requirements against the host equipment controls." },
    { n: "04", title: zh ? "验证与交付" : "Validation & delivery", text: zh ? "在项目定义的测试计划下推进样品评估、问题闭环、试产确认与批量交付。" : "Work through sample evaluation, issue resolution, pilot confirmation and production handover against an agreed validation plan." },
  ];
  const stages = [
    { title: zh ? "需求沟通" : "Requirements", text: zh ? "确认应用设备、工况、目标市场、关键参数与项目计划。" : "Align on equipment, operating conditions, target market, key parameters and project timing." },
    { title: zh ? "方案评估" : "Engineering review", text: zh ? "评估电气、结构、BMS 和系统接口，识别待确认事项。" : "Review electrical, mechanical, BMS and system interfaces; identify open questions." },
    { title: zh ? "样品开发" : "Prototype", text: zh ? "依据确认的技术要求推进样品制作与功能验证。" : "Build samples against the agreed technical requirements and verify key functions." },
    { title: zh ? "测试与试产" : "Validation & pilot", text: zh ? "按项目测试计划验证，完成问题整改和试产确认。" : "Validate to the project test plan, close issues and confirm the pilot build." },
    { title: zh ? "批量交付" : "Production", text: zh ? "确认量产配置、检验要求、包装与交付安排。" : "Confirm production configuration, inspection criteria, packaging and delivery arrangements." },
  ];
  const inputs = zh
    ? ["应用设备与使用场景", "目标电压、容量、持续 / 峰值电流", "外形尺寸、安装空间或 2D / 3D 图纸", "工作温度、振动、防护等环境要求", "预计样品数量、年需求量与项目节点", "目标销售市场及需要满足的认证要求"]
    : ["Equipment and application", "Target voltage, capacity, continuous / peak current", "Dimensions, installation space or 2D / 3D drawings", "Operating temperature, vibration and ingress requirements", "Prototype quantity, annual demand and project milestones", "Target markets and required certification scope"];
  const faqs = zh ? [
    ["OEM 和 ODM 有什么区别？", "OEM 通常基于客户提供的设计或明确规格进行制造；ODM 则在共同确认需求后，由工程团队参与方案设计。实际合作边界以项目评估和双方确认的技术文件为准。"],
    ["没有完整图纸，可以开始沟通吗？", "可以。先提供设备照片、安装空间、目标电压 / 容量和使用工况，工程团队可据此梳理需要补充的信息。"],
    ["可以先做样品再决定量产吗？", "可以将样品评估和试产作为项目阶段，但样品数量、验证项目、费用和周期需要根据具体配置确认。"],
    ["能否满足目标市场的认证要求？", "请在询价时说明销售国家 / 地区及目标认证。认证适用性取决于最终产品配置和目标市场，需逐项评估，不能仅凭电芯或单个部件证书判断整包合规。"],
  ] : [
    ["What is the difference between OEM and ODM?", "OEM typically manufactures to a customer-provided design or defined specification. ODM involves collaborative product definition and engineering. The actual scope is agreed in the project specification."],
    ["Can we start without complete drawings?", "Yes. Share equipment photos, available installation space, target voltage / capacity and operating conditions. The engineering team can help identify the information still needed."],
    ["Can we evaluate samples before mass production?", "Sample evaluation and a pilot build can be planned as project stages. Sample quantity, validation scope, cost and timing are confirmed for each configuration."],
    ["Can the battery meet certification requirements in our market?", "Tell us the destination market and required standards at the inquiry stage. Applicability depends on the final product configuration and market rules; a cell or component certificate alone does not establish pack-level compliance."],
  ];
  return (
    <main>
      <section className="relative isolate overflow-hidden bg-[var(--ink)] text-white">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_80%_35%,rgba(18,165,189,0.22),transparent_42%),linear-gradient(115deg,#07172e_0%,#102b50_70%,#163e67_100%)]" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-[1.05fr_0.95fr] lg:py-24">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#6bd3e2]">OEM / ODM BATTERY ENGINEERING</p>
            <h1 className="mt-5 font-display text-4xl font-bold leading-[1.08] tracking-tight sm:text-5xl lg:text-[3.6rem]">{zh ? "从设备需求出发，定制适配的电池 PACK" : "Custom battery PACKs, engineered around your equipment"}</h1>
            <p className="mt-6 max-w-xl text-base leading-8 text-white/75 sm:text-lg">{zh ? "面向车辆、农机、工业设备与储能项目，围绕电气参数、结构空间、BMS 和系统接口开展定制评估。" : "For mobility, agricultural machinery, industrial equipment and energy storage projects. Align electrical specifications, mechanical constraints, BMS and system interfaces in one engineering workflow."}</p>
            <div className="mt-9 flex flex-wrap gap-3">
              <button type="button" onClick={() => go("contact")} className="rounded-md bg-white px-6 py-3.5 text-sm font-bold text-[var(--ink)] transition hover:bg-[#b8edf2]">{zh ? "提交定制需求" : "Discuss your project"} ↗</button>
              <button type="button" onClick={() => go("products")} className="rounded-md border border-white/35 px-6 py-3.5 text-sm font-bold text-white transition hover:border-white hover:bg-white/10">{zh ? "浏览现有产品" : "Explore products"}</button>
            </div>
            <p className="mt-7 text-xs leading-6 text-white/55">{zh ? "具体技术方案、认证范围、交期与量产能力以项目评估及正式确认文件为准。" : "Technical scope, certification applicability, lead time and production feasibility are confirmed during project review."}</p>
          </div>
          <div className="relative flex min-h-[300px] items-center justify-center rounded-2xl border border-white/10 bg-white/[0.06] p-6 sm:min-h-[420px]">
            <div className="absolute inset-8 rounded-full bg-[#38b8d0]/10 blur-3xl" />
            {products[0] && <img src={products[0].image.src} alt={bi(products[0].image.alt, lang)} className="relative max-h-[360px] w-full object-contain drop-shadow-2xl" />}
            <div className="absolute bottom-5 start-5 rounded-md border border-white/15 bg-[#07172e]/75 px-4 py-2 text-xs font-semibold text-white/85 backdrop-blur">{zh ? "按应用场景定义电池系统" : "Battery systems shaped by the application"}</div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20">
        <SectionHead kicker="OEM / ODM" title={zh ? "两种合作模式，围绕项目边界展开" : "Two collaboration models, one clearly defined scope"} sub={zh ? "无论客户已有设计，还是需要共同开发方案，先把需求、责任边界和验收标准说清楚。" : "Whether you bring an established design or need a development partner, start by defining requirements, responsibilities and acceptance criteria."} />
        <div className="mt-9 grid gap-5 md:grid-cols-2">
          <article className="rounded-xl border border-[var(--border)] bg-white p-7 sm:p-9">
            <p className="text-xs font-bold tracking-[0.18em] text-[#1b4b96]">01 / OEM</p>
            <h2 className="mt-3 font-display text-2xl font-bold">{zh ? "按客户规格制造" : "Manufacture to your specification"}</h2>
            <p className="mt-3 text-sm leading-7 text-[var(--dim)]">{zh ? "客户提供已定义的产品方案、图纸或技术要求，双方确认可制造性、检验标准与交付边界后推进生产。" : "You provide a defined product design, drawings or technical specification. Manufacturing feasibility, inspection criteria and delivery scope are reviewed before production."}</p>
            <ul className="mt-6 space-y-3 text-sm text-[var(--text)]">{(zh ? ["客户主导产品定义与关键规格", "共同评审制造可行性和质量要求", "按确认版本组织生产与检验"] : ["Customer-led product definition and key specifications", "Joint manufacturing feasibility and quality review", "Production and inspection against the approved revision"]).map((v) => <li key={v} className="flex gap-3"><span className="text-[#12a5bd]">✓</span>{v}</li>)}</ul>
          </article>
          <article className="rounded-xl border border-[var(--border)] bg-white p-7 sm:p-9">
            <p className="text-xs font-bold tracking-[0.18em] text-[#1b4b96]">02 / ODM</p>
            <h2 className="mt-3 font-display text-2xl font-bold">{zh ? "共同定义与开发方案" : "Co-develop the battery solution"}</h2>
            <p className="mt-3 text-sm leading-7 text-[var(--dim)]">{zh ? "客户提供设备与应用需求，双方共同梳理技术约束、评估方案并逐步确认设计输入和验证要求。" : "You bring the equipment and application requirements. Both teams clarify constraints, evaluate concepts and agree design inputs and validation requirements."}</p>
            <ul className="mt-6 space-y-3 text-sm text-[var(--text)]">{(zh ? ["从工况和安装约束开始梳理", "共同评估电气、结构与控制接口", "按阶段评审样品与设计变更"] : ["Start from operating conditions and installation constraints", "Review electrical, mechanical and control interfaces together", "Review samples and design changes by project stage"]).map((v) => <li key={v} className="flex gap-3"><span className="text-[#12a5bd]">✓</span>{v}</li>)}</ul>
          </article>
        </div>
      </section>

      <section className="bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <SectionHead kicker={zh ? "定制评估范围" : "ENGINEERING SCOPE"} title={zh ? "把关键接口与技术约束提前确认" : "Resolve the critical interfaces early"} sub={zh ? "以下是项目评估维度，不代表所有配置均可直接实现；最终方案以技术评审结果为准。" : "These are project review dimensions, not a promise that every configuration is feasible. Final scope follows engineering review."} />
          <div className="mt-10 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {capabilities.map((item) => <article key={item.n} className="rounded-lg border border-[var(--border)] bg-[#f7f9fc] p-6"><p className="font-display text-sm font-bold tracking-[0.16em] text-[#1b4b96]">{item.n}</p><h3 className="mt-4 font-display text-lg font-bold">{item.title}</h3><p className="mt-3 text-sm leading-7 text-[var(--dim)]">{item.text}</p></article>)}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20">
        <SectionHead kicker={zh ? "项目流程" : "PROJECT WORKFLOW"} title={zh ? "从需求输入到量产交付，分阶段确认" : "A staged path from requirements to production"} />
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {stages.map((stage, i) => <article key={stage.title} className="relative rounded-lg border border-[var(--border)] bg-white p-5"><p className="font-display text-3xl font-bold text-[#1b4b96]/25">0{i + 1}</p><h3 className="mt-4 font-display text-base font-bold">{stage.title}</h3><p className="mt-2 text-sm leading-6 text-[var(--dim)]">{stage.text}</p></article>)}
        </div>
      </section>

      <section className="bg-[var(--ink)] py-16 text-white sm:py-20">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-[0.9fr_1.1fr]">
          <div><SectionHead dark kicker={zh ? "准备项目资料" : "PREPARE YOUR PROJECT BRIEF"} title={zh ? "提供这些信息，能让第一次技术沟通更高效" : "Bring the right inputs to your first engineering discussion"} sub={zh ? "不需要一次准备齐全。先提供已有资料，我们会一起识别缺失信息。" : "You do not need every item ready. Share what you have and use the first discussion to identify gaps."} /></div>
          <div className="grid gap-3 sm:grid-cols-2">{inputs.map((item, i) => <div key={item} className="flex gap-3 rounded-lg border border-white/15 bg-white/[0.05] p-4"><span className="font-display text-sm font-bold text-[#70d8e6]">0{i + 1}</span><p className="text-sm leading-6 text-white/80">{item}</p></div>)}</div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20">
        <div className="flex flex-wrap items-end justify-between gap-5"><div><SectionHead kicker={zh ? "相关产品" : "RELATED PRODUCTS"} title={zh ? "从现有产品了解我们的系统方向" : "Explore existing battery platforms"} /></div><button type="button" onClick={() => go("products")} className="text-sm font-bold text-[#1b4b96] hover:underline">{zh ? "查看全部产品" : "View all products"} ↗</button></div>
        <div className="mt-9 grid gap-x-6 gap-y-10 sm:grid-cols-2 xl:grid-cols-4">{products.map((product) => <ProductCard key={product.id} t={t} lang={lang} product={product} open={openProduct} compact />)}</div>
      </section>

      <section className="bg-[#f2f5f9] py-16 sm:py-20">
        <div className="mx-auto max-w-5xl px-4 sm:px-6"><SectionHead kicker="FAQ" title={zh ? "OEM / ODM 合作常见问题" : "OEM / ODM project FAQs"} /><div className="mt-8 grid gap-3 md:grid-cols-2">{faqs.map(([q, a]) => <details key={q} className="rounded-lg border border-[var(--border)] bg-white p-5"><summary className="cursor-pointer font-semibold">{q}</summary><p className="mt-3 text-sm leading-7 text-[var(--dim)]">{a}</p></details>)}</div></div>
      </section>
      <QuoteCta t={t} copy={pageCopy(lang)} go={go} />
    </main>
  );
}

/* ---------- products ---------- */
function ProductsPage({ t, lang, initialCategory, openProduct }: {
  t: Strings; lang: LangCode; initialCategory: CatKey | "all"; openProduct: (id: string) => void;
}) {
  const [cat, setCat] = useState<CatKey | "all">(initialCategory);
  const [query, setQuery] = useState("");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [compareOpen, setCompareOpen] = useState(false);
  const zh = lang.startsWith("zh");
  const q = query.trim().toLowerCase();
  const shown = PRODUCTS.filter((p) => {
    if (cat !== "all" && p.category !== cat) return false;
    if (!q) return true;
    const specifications = p.specTables.flatMap((table) => [
      table.title?.en ?? "", table.title?.zh ?? "",
      ...table.columns.flatMap((column) => [column.en, column.zh]),
      ...table.rows.flatMap((row) => row.map((cell) =>
        typeof cell === "string" ? cell : cell.en + " " + cell.zh)),
    ]);
    const features = (p.features ?? []).flatMap((f) => [f.en, f.zh]);
    return [
      p.name.en, p.name.zh, p.tagline.en, p.tagline.zh, p.headline, t[p.category],
      ...features, ...specifications,
    ].some((value) => value.toLowerCase().includes(q));
  });
  const selectedProducts = PRODUCTS.filter((p) => selectedIds.includes(p.id));
  const toggleCompare = (id: string) => {
    setSelectedIds((current) => current.includes(id)
      ? current.filter((value) => value !== id)
      : current.length < 3 ? [...current, id] : current);
    setCompareOpen(false);
  };
  const chip = (active: boolean) =>
    "rounded-[6px] border px-4 py-2 text-sm font-semibold transition " +
    (active
      ? "border-[var(--ink)] bg-[var(--ink)] text-white"
      : "border-[var(--border)] bg-white text-[var(--text)] hover:border-[var(--ink)]/40");
  const compareSpecs = (product: Product) => product.specTables
    .flatMap((table) => table.rows.map((row) => row.map((cell) =>
      typeof cell === "string" ? cell : bi(cell, lang)).join(" / ")))
    .filter(Boolean)
    .slice(0, 8);
  return (
    <main>
      <PageHead kicker={t.products} title={t.productsTitle} sub={t.productsSub} />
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
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-[var(--dim)]" role="status">{shown.length} {t.products}</p>
          <p className="text-xs font-semibold text-[var(--dim)]">{zh ? "最多选择 3 款产品进行参数对比" : "Select up to 3 products to compare"}</p>
        </div>
        {shown.length === 0 ? (
          <p className="mt-10 rounded-[6px] border border-dashed border-[var(--border)] bg-white px-6 py-10 text-center text-[var(--dim)]">{t.noProducts}</p>
        ) : (
          <div className="mt-9 grid gap-x-6 gap-y-10 sm:grid-cols-2 xl:grid-cols-3">
            {shown.map((p, i) => {
              const checked = selectedIds.includes(p.id);
              const limitReached = selectedIds.length >= 3 && !checked;
              return (
                <Reveal key={p.id} delay={(i % 3) * 70}>
                  <div className="h-full">
                    <ProductCard t={t} lang={lang} product={p} open={openProduct} />
                    <button type="button" aria-pressed={checked} disabled={limitReached}
                      onClick={() => toggleCompare(p.id)}
                      className={"mt-4 inline-flex items-center gap-2 rounded-[6px] border px-3.5 py-2 text-xs font-bold transition disabled:cursor-not-allowed disabled:opacity-40 " + (checked ? "border-[#1b4b96] bg-[#eaf0f8] text-[#1b4b96]" : "border-[var(--border)] bg-white text-[var(--dim)] hover:border-[#1b4b96] hover:text-[#1b4b96]")}>
                      <span className={"grid h-4 w-4 place-items-center rounded border text-[10px] " + (checked ? "border-[#1b4b96] bg-[#1b4b96] text-white" : "border-current")}>{checked ? "✓" : ""}</span>
                      {checked ? (zh ? "已加入对比" : "Added to compare") : (zh ? "加入参数对比" : "Add to compare")}
                    </button>
                  </div>
                </Reveal>
              );
            })}
          </div>
        )}

        {selectedProducts.length > 0 && (
          <section className="mt-12 overflow-hidden rounded-xl border border-[var(--border)] bg-white" aria-label={zh ? "产品对比" : "Product comparison"}>
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border)] bg-[#f5f7fa] px-5 py-4 sm:px-6">
              <div>
                <h2 className="font-display text-lg font-bold">{zh ? "产品对比清单" : "Comparison list"} <span className="text-sm font-semibold text-[var(--dim)]">({selectedProducts.length}/3)</span></h2>
                <p className="mt-1 text-xs text-[var(--dim)]">{zh ? "可跨分类选择，最多对比三款产品。" : "Choose across categories; compare up to three products."}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button type="button" disabled={selectedProducts.length < 2} onClick={() => setCompareOpen((value) => !value)}
                  className="rounded-[6px] bg-[var(--ink)] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#1b4b96] disabled:cursor-not-allowed disabled:opacity-40">
                  {compareOpen ? (zh ? "收起对比" : "Hide comparison") : (zh ? "开始对比" : "Compare selected")}
                </button>
                <button type="button" onClick={() => { setSelectedIds([]); setCompareOpen(false); }}
                  className="rounded-[6px] border border-[var(--border)] px-4 py-2.5 text-sm font-bold text-[var(--dim)] hover:border-[var(--ink)]/40">
                  {zh ? "清空" : "Clear"}
                </button>
              </div>
            </div>
            {compareOpen && selectedProducts.length >= 2 && (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[720px] border-collapse text-start text-sm">
                  <thead><tr className="bg-[var(--ink)] text-white"><th scope="col" className="w-40 px-5 py-4 text-start">{zh ? "对比项目" : "Compare"}</th>{selectedProducts.map((p) => <th key={p.id} scope="col" className="min-w-52 px-5 py-4 text-start">{bi(p.name, lang)}</th>)}</tr></thead>
                  <tbody>
                    <tr className="bg-white"><th scope="row" className="border-t border-[var(--border)] px-5 py-4 text-start">{zh ? "产品类别" : "Category"}</th>{selectedProducts.map((p) => <td key={p.id} className="border-t border-[var(--border)] px-5 py-4">{t[p.category]}</td>)}</tr>
                    <tr className="bg-[#f7f9fc]"><th scope="row" className="border-t border-[var(--border)] px-5 py-4 text-start">{zh ? "主要规格" : "Headline"}</th>{selectedProducts.map((p) => <td key={p.id} className="border-t border-[var(--border)] px-5 py-4 font-bold text-[#1b4b96]">{p.headline}</td>)}</tr>
                    <tr className="bg-white"><th scope="row" className="border-t border-[var(--border)] px-5 py-4 text-start align-top">{zh ? "关键特性" : "Key features"}</th>{selectedProducts.map((p) => <td key={p.id} className="border-t border-[var(--border)] px-5 py-4 align-top"><ul className="space-y-2">{(p.features ?? []).slice(0, 5).map((feature, i) => <li key={i}>{bi(feature, lang)}</li>)}</ul></td>)}</tr>
                    <tr className="bg-[#f7f9fc]"><th scope="row" className="border-t border-[var(--border)] px-5 py-4 text-start align-top">{zh ? "规格参数" : "Specifications"}</th>{selectedProducts.map((p) => <td key={p.id} className="border-t border-[var(--border)] px-5 py-4 align-top"><ul className="space-y-2">{compareSpecs(p).map((spec, i) => <li key={i}>{spec}</li>)}</ul><button type="button" onClick={() => openProduct(p.id)} className="mt-4 text-xs font-bold text-[#1b4b96] hover:underline">{zh ? "查看完整参数" : "View full specifications"} ↗</button></td>)}</tr>
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}
      </section>
    </main>
  );
}

function ProductDetailPage({ t, lang, copy, id, back, openProduct, quote }: {
  t: Strings; lang: LangCode; copy: PageCopy; id: string;
  back: () => void; openProduct: (id: string) => void; quote: (prefill: string) => void;
}) {
  const product = PRODUCTS.find((p) => p.id === id);
  const [imgIdx, setImgIdx] = useState(0);
  if (!product) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <button type="button" onClick={back} className="inline-flex items-center gap-2 text-sm font-bold text-[#1b4b96]">
          <span className="rotate-180 rtl:rotate-0">{I.arrow}</span>{t.backToProducts}
        </button>
        <p className="mt-10 text-[var(--dim)]">{t.noProducts}</p>
      </main>
    );
  }
  const name = bi(product.name, lang);
  const related = PRODUCTS.filter((p) => p.category === product.category && p.id !== product.id);
  const images = [product.image, ...(product.gallery ?? [])];
  const current = images[Math.min(imgIdx, images.length - 1)] ?? product.image;
  return (
    <main>
      <section className="bg-white">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14">
          <button type="button" onClick={back} className="inline-flex items-center gap-2 text-sm font-bold text-[#1b4b96]">
            <span className="rotate-180 rtl:rotate-0">{I.arrow}</span>{t.backToProducts}
          </button>
          <div className="mt-7 grid items-center gap-10 lg:grid-cols-2">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[var(--dim)]">{t[product.category]}</p>
              <h1 className="font-display mt-3 max-w-3xl text-4xl font-bold leading-tight tracking-tight sm:text-5xl">{name}</h1>
              <span className="tnum font-display mt-5 block text-2xl font-bold text-[#1b4b96]">{product.headline}</span>
              <p className="mt-5 max-w-2xl text-lg leading-relaxed text-[var(--dim)]">{bi(product.tagline, lang)}</p>
              <button type="button" onClick={() => quote(`${name} · ${product.headline}`)}
                className="mt-8 inline-flex items-center gap-2 rounded-[6px] bg-[var(--ink)] px-7 py-3.5 font-bold text-white transition hover:bg-[#1b4b96]">
                {t.requestQuote}
              </button>
            </div>
            <div>
              <div className="relative aspect-[4/3] overflow-hidden rounded-[6px] border border-[var(--border)] bg-[#edf1f6]">
                <img src={current.src} alt={bi(current.alt, lang)}
                  className="absolute inset-0 h-full w-full object-contain p-6 sm:p-8" />
              </div>
              {images.length > 1 && (
                <div className="mt-3 flex flex-wrap gap-3">
                  {images.map((im, i) => (
                    <button key={im.src} type="button" onClick={() => setImgIdx(i)}
                      aria-label={`${name} ${i + 1}`} aria-pressed={i === imgIdx}
                      className={`relative h-16 w-20 overflow-hidden rounded-[6px] border bg-[#edf1f6] transition ${i === imgIdx ? "border-[#2456a6] ring-2 ring-[#2456a6]/30" : "border-[var(--border)] hover:border-[var(--ink)]/40"}`}>
                      <img src={im.src} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-contain p-1.5" />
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
        <p className="mt-4 text-xs text-[var(--dim)]">{copy.productNote}</p>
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
    <main>
      <PageHead kicker={t.solutions} title={t.solutionsTitle} sub={t.solutionsSub} />
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20">
        <SectionHead index="01" kicker={t.applications} title={t.applicationsTitle} sub={t.applicationsSub} />
        <div className="mt-12 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {AREAS.map((a, i) => (
            <Reveal key={a.title.en} delay={(i % 4) * 60}>
              <article className="group flex h-full flex-col overflow-hidden rounded-[6px] bg-white">
                <div className="relative aspect-[4/3] shrink-0 bg-[#edf1f6]">
                  <img src={a.image.src} alt={bi(a.image.alt, lang)} loading="lazy"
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
      <section className="bg-[var(--ink)] py-20 text-white sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <SectionHead index="02" dark kicker={t.solutions} title={copy.solutionBlocksTitle} />
          <div className="mt-12 grid gap-x-8 gap-y-12 sm:grid-cols-2 xl:grid-cols-4">
            {copy.solutionBlocks.map((b, i) => (
              <Reveal key={b.title} delay={(i % 4) * 70}>
                <div className="h-full">
                  <h3 className="font-display mt-2 text-lg font-bold leading-snug">{b.title}</h3>
                  <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-white/70">
                    {b.points.map((p) => (
                      <li key={p} className="flex gap-2.5">
                        <span className="mt-[9px] h-px w-3 shrink-0 bg-[var(--volt)]" aria-hidden="true" />{p}
                      </li>
                    ))}
                  </ul>
                </div>
              </Reveal>
            ))}
          </div>
          <Reveal delay={100}>
            <img src={bmsEnclosureImg} alt="Battery management system board mounted inside an open pack enclosure"
              className="mt-14 aspect-[16/7] w-full rounded-[6px] object-cover" loading="lazy" />
          </Reveal>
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

function ManufacturingPage({ t, copy, go }: { t: Strings; copy: PageCopy; go: (p: Page) => void }) {
  return (
    <main>
      <PageHead kicker={t.manufacturing} title={t.manufacturingTitle} sub={t.manufacturingSub} />

      {/* 01 production capacity */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-5">
            <SectionHead index="01" kicker={t.manufacturing} title={copy.capacityTitle} sub={copy.capacityText} />
          </div>
          <Reveal delay={80} className="lg:col-span-7">
            <dl className="grid grid-cols-2">
              {copy.capacityStats.map(([value, label], i) => (
                <div key={label} className={`py-6 pe-4 ${i % 2 ? "border-s ps-6" : ""}`}>
                  <dd className="tnum font-display text-[28px] font-bold leading-none sm:text-[32px]">{value}</dd>
                  <dt className="mt-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--dim)]">{label}</dt>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>
      </section>

      {/* 02 inside the PACK line: all eight process steps */}
      <section className="bg-white py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <SectionHead index="02" kicker={t.manufacturing} title={copy.lineGalleryTitle} sub={copy.lineGallerySub} />
          <div className="mt-12 grid grid-cols-2 gap-x-5 gap-y-10 lg:grid-cols-4">
            {PROCESS_PHOTOS.map(([src, captionIndex], i) => {
              const caption = copy.processCaptions[captionIndex] ?? "";
              return (
                <Reveal key={caption} delay={(i % 4) * 60}>
                  <figure>
                    <div className="overflow-hidden rounded-[6px]">
                      <img src={src} alt={caption} loading="lazy"
                        className="aspect-[4/3] w-full object-cover" />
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

      {/* 03 core technology, test equipment, certification entry */}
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

        <div className="mt-16 grid items-start gap-12 lg:grid-cols-2">
          <Reveal>
            <img src={testingLabImg} alt="Technician testing battery modules at an electronics bench with oscilloscopes"
              className="aspect-[16/11] w-full rounded-[6px] object-cover" loading="lazy" />
          </Reveal>
          <Reveal delay={80}>
            <h3 className="font-display text-2xl font-bold tracking-tight">{copy.equipmentTitle}</h3>
            <ul className="mt-5 grid gap-x-8 sm:grid-cols-2">
              {copy.equipment.map((e) => (
                <li key={e} className="py-3 text-sm font-semibold">
                  {e}
                </li>
              ))}
            </ul>
            {/* certification names only here; the certificate wall lives on About */}
            <div className="mt-9 flex flex-wrap items-center justify-between gap-x-8 gap-y-4">
              <p className="tnum text-sm font-bold text-[#1b4b96]">
                {copy.aboutCerts.map((c) => c.name).join("  ·  ")}
              </p>
              <button type="button" onClick={() => go("about")}
                className="shrink-0 text-sm font-bold text-[#1b4b96] transition hover:text-[var(--ink)]">
                {copy.viewCertificates}
              </button>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 04 delivery process in detail */}
      <section className="bg-[var(--ink)] py-20 text-white sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <SectionHead index="04" dark kicker={t.solutions} title={t.processTitle} />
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

/* ---------- cases: every project with its site photo from the profile;
   partner / group projects keep their label above the title ---------- */
function CasesPage({ t, lang, copy }: { t: Strings; lang: LangCode; copy: PageCopy }) {
  return (
    <main>
      <PageHead kicker={t.cases} title={t.cases} sub={copy.casesIntro} />
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20">
        <div className="grid gap-x-6 gap-y-12 md:grid-cols-2 xl:grid-cols-3">
          {CASES.map((c, i) => (
            <Reveal key={c.title.en} delay={(i % 3) * 70}>
              <article className="group flex h-full flex-col overflow-hidden rounded-[6px] bg-white">
                <div className="relative aspect-[16/10] shrink-0 overflow-hidden bg-[#edf1f6]">
                  <img src={c.image.src} alt={bi(c.image.alt, lang)} loading="lazy"
                    className="absolute inset-0 h-full w-full object-cover" />
                </div>
                <div className="flex flex-1 flex-col p-7 pt-6">
                  {c.partner && (
                    <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#1b4b96]">
                      {copy.casePartnerLabel}
                    </p>
                  )}
                  <h2 className="font-display mt-1.5 text-xl font-bold leading-snug tracking-tight">{bi(c.title, lang)}</h2>
                  <p className="tnum font-display mt-2 text-2xl font-bold tracking-tight text-[#1b4b96]">{c.scale}</p>
                  <dl className="mt-5 flex-1 space-y-4 text-sm leading-relaxed">
                    <div>
                      <dt className="text-xs font-bold uppercase tracking-wider text-[var(--dim)]">{copy.caseConfigLabel}</dt>
                      <dd className="tnum mt-1 font-semibold">{bi(c.config, lang)}</dd>
                    </div>
                    <div>
                      <dt className="text-xs font-bold uppercase tracking-wider text-[var(--dim)]">{copy.caseLogicLabel}</dt>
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
    <main>
      <PageHead kicker={t.resources} title={t.resourcesTitle} sub={t.resourcesSub} />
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
                  <div className="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-wider text-[var(--dim)]">
                    <span className="text-[#2456a6]">{a.category}</span>
                    <span aria-hidden="true">·</span><time dateTime={a.createdAt}>{fmt(a.createdAt)}</time>
                    {a.language !== lang && (
                      <span className="border border-[var(--border)] px-2 py-0.5 normal-case tracking-normal text-[#1b4b96]">
                        {a.language === "en" ? t.englishVersion : langMeta(isLangCode(a.language) ? a.language : "en").native}
                      </span>
                    )}
                  </div>
                  <h2 className="font-display mt-3 text-xl font-bold leading-snug">{a.title}</h2>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-[var(--dim)]">{a.excerpt}</p>
                  <button type="button" onClick={() => openArticle(a.id)}
                    className="mt-5 inline-flex items-center gap-2 self-start text-sm font-bold text-[#1b4b96] transition hover:text-[var(--ink)]">
                    {t.readMore}
                  </button>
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
    onError: () => setErrors({ form: "Something went wrong. Please try again." }),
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
  const zh = lang.startsWith("zh");

  return (
    <section className="bg-[var(--ink-2)] py-20 text-white sm:py-24">
      <div className="mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-[1fr_1.25fr]">
        <div>
          <SectionHead dark kicker={t.contact} title={t.quoteTitle} sub={t.quoteSub} />
          <Reveal delay={100}>
            <ul className="mt-9 space-y-4 text-sm text-white/75">
              <li className="flex items-center gap-3"><span className="h-px w-4 shrink-0 bg-[var(--volt)]" aria-hidden="true" />{t.heroResponse}</li>
              <li className="flex items-center gap-3"><span className="h-px w-4 shrink-0 bg-[var(--volt)]" aria-hidden="true" />NDA available on request</li>
              <li className="flex items-center gap-3"><span className="h-px w-4 shrink-0 bg-[var(--volt)]" aria-hidden="true" />Drawings, BOM or a sample photo help us quote faster</li>
            </ul>
            <div className="mt-10 space-y-5">
              <h3 className="font-display text-lg font-bold">{copy.contactInfoTitle}</h3>
              <p className="font-semibold">{zh ? COMPANY_CN : COMPANY_EN}</p>
              <dl className="space-y-4 text-sm">
                <div>
                  <dt className="text-xs font-bold uppercase tracking-wider text-white/50">{copy.emailLabel}</dt>
                  <dd className="mt-1"><a className="font-bold text-white underline decoration-[var(--volt)] underline-offset-4 hover:text-[var(--volt)]" href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a></dd>
                </div>
                <div>
                  <dt className="text-xs font-bold uppercase tracking-wider text-white/50">{copy.phoneLabel}</dt>
                  <dd className="tnum mt-1"><a className="font-semibold text-white/85 hover:text-[var(--volt)]" href="tel:+865527158818">{CONTACT_PHONE}</a></dd>
                </div>
                <div>
                  <dt className="text-xs font-bold uppercase tracking-wider text-white/50">{copy.addressLabel}</dt>
                  <dd className="mt-1 max-w-md leading-relaxed text-white/75">{zh ? ADDRESS_CN : ADDRESS_EN}</dd>
                </div>
              </dl>
            </div>
          </Reveal>
        </div>
        <Reveal delay={120}>
          <div className="rounded-[6px] bg-[var(--bg)] p-6 text-[var(--text)] sm:p-9">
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
                    <label htmlFor="q-website">Leave this field empty</label>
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
                    <input id="q-qty" {...FIELDS.submitInquiry.quantity} className={field} placeholder="e.g. 500 pcs / year" value={form.quantity} onChange={set("quantity")} /></div>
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
      <PageHead kicker={t.contact} title={t.contact} />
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
function Footer({ t, lang, go, goAdmin }: {
  t: Strings; lang: LangCode; go: (p: Page) => void; goAdmin: () => void;
}) {
  const [legal, setLegal] = useState<"privacy" | "terms" | null>(null);
  const zh = lang.startsWith("zh");
  return (
    <footer className="border-t border-white/10 bg-[var(--ink)] pb-28 pt-14 text-white sm:pb-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="grid gap-10 pt-12 md:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <p>
              <img src={logoWhiteImg} alt={`${BRAND} ${BRAND_CN}`} className="h-14 w-auto sm:h-16" />
            </p>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/65">{t.footerTag}</p>
            <p className="mt-3 text-sm text-white/50">{SLOGAN}</p>
          </div>
          <nav aria-label="Footer" className="space-y-2.5 text-sm font-semibold">
            {([[t.home, "home"], [t.about, "about"], [t.products, "products"], [lang.startsWith("zh") ? "OEM / ODM 定制" : "OEM / ODM", "oem-odm"], [t.solutions, "solutions"],
               [t.manufacturing, "manufacturing"], [t.cases, "cases"], [t.resources, "resources"], [t.contact, "contact"]] as [string, Page][]).map(([label, p]) => (
              <p key={p}><button type="button" onClick={() => go(p)} className="text-white/75 transition hover:text-white">{label}</button></p>
            ))}
          </nav>
          <div className="space-y-2.5 text-sm">
            <p className="font-semibold text-white/85">{zh ? COMPANY_CN : COMPANY_EN}</p>
            <p><a href={`mailto:${CONTACT_EMAIL}`} className="font-semibold text-white/75 hover:text-white">{CONTACT_EMAIL}</a></p>
            <p className="tnum"><a href="tel:+865527158818" className="text-white/75 hover:text-white">{CONTACT_PHONE}</a></p>
            <p className="max-w-xs leading-relaxed text-white/50">{zh ? ADDRESS_CN : ADDRESS_EN}</p>
          </div>
        </div>
        {legal && (
          <div className="mt-10 rounded-[6px] border border-white/15 bg-white/5 p-6 text-sm leading-relaxed text-white/75" role="region" aria-label={legal === "privacy" ? t.privacy : t.terms}>
            <div className="flex items-start justify-between gap-4">
              <h3 className="font-display text-base font-bold text-white">{legal === "privacy" ? t.privacy : t.terms}</h3>
              <button type="button" aria-label={t.close} onClick={() => setLegal(null)} className="text-white/60 hover:text-white">{I.x}</button>
            </div>
            <p className="mt-3">
              {legal === "privacy"
                ? "We use the details you submit through the inquiry form only to respond to your request and prepare a quotation. We do not sell personal data. Language preference is stored on your device; country-level lookup is used only to suggest a display language and is not stored. Contact us to access or delete your data."
                : "Product specifications on this site are published from the company profile and may change without notice. Final specifications, pricing, lead time and warranty terms are confirmed in a written quotation and order confirmation. Certification scope depends on the final product configuration and target market."}
            </p>
          </div>
        )}
        <div className="mt-12 flex flex-wrap items-center gap-x-6 gap-y-3 pt-6 text-xs text-white/50">
          <span>© {new Date().getFullYear()} {zh ? COMPANY_CN : COMPANY_EN} {t.rights}</span>
          <button type="button" onClick={() => setLegal("privacy")} className="font-semibold hover:text-white">{t.privacy}</button>
          <button type="button" onClick={() => setLegal("terms")} className="font-semibold hover:text-white">{t.terms}</button>
          <button type="button" onClick={goAdmin} className="ms-auto font-semibold hover:text-white">Admin · 后台</button>
        </div>
      </div>
    </footer>
  );
}

function ArticleView({ t, lang, id, back, goContact }: {
  t: Strings; lang: LangCode; id: number; back: () => void; goContact: () => void;
}) {
  const articles = useQuery({ queryKey: ["articles"], queryFn: () => api.listArticles({ limit: 60 }) });
  const article = articles.data?.articles.find((a) => a.id === id);
  useEffect(() => {
    if (!article) return;
    const title = `${article.title} · ${BRAND}`;
    const descriptionText = article.excerpt || article.title;
    document.title = title;
    const description = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    if (description) description.content = descriptionText;
    const ogTitle = document.querySelector<HTMLMetaElement>('meta[property="og:title"]');
    if (ogTitle) ogTitle.content = title;
    const ogDescription = document.querySelector<HTMLMetaElement>('meta[property="og:description"]');
    if (ogDescription) ogDescription.content = descriptionText;
  }, [article]);
  const fmt = (iso: string) =>
    new Intl.DateTimeFormat(lang, { year: "numeric", month: "long", day: "numeric" }).format(new Date(iso));
  return (
    <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
      <button type="button" onClick={back} className="inline-flex items-center gap-2 text-sm font-bold text-[#1b4b96]">
        <span className="rotate-180 rtl:rotate-0">{I.arrow}</span>{t.backResources}
      </button>
      {articles.isPending ? <p className="mt-10 text-[var(--dim)]">…</p> : !article ? (
        <p className="mt-10 text-[var(--dim)]">{t.noArticles}</p>
      ) : (
        <article className="mt-8">
          <p className="text-xs font-bold uppercase tracking-wider text-[var(--dim)]">
            <span className="text-[#2456a6]">{article.category}</span> · <time dateTime={article.createdAt}>{fmt(article.createdAt)}</time>
          </p>
          <h1 className="font-display mt-3 text-3xl font-bold leading-tight tracking-tight sm:text-4xl">{article.title}</h1>
          {article.excerpt && <p className="mt-4 text-lg leading-relaxed text-[var(--dim)]">{article.excerpt}</p>}
          <div className="mt-8 space-y-5 text-base leading-[1.85]">
            {article.body.split(/\n{2,}/).filter(Boolean).map((para, i) => <p key={i}>{para}</p>)}
          </div>
          <button type="button" onClick={goContact}
            className="mt-12 inline-flex items-center gap-2 rounded-[6px] bg-[var(--ink)] px-7 py-3.5 font-bold text-white transition hover:bg-[#1b4b96]">
            {t.getQuote}
          </button>
        </article>
      )}
    </main>
  );
}

/* ---------- admin (Chinese UI for the site owner) ---------- */
const STATUS_LABEL: Record<Inquiry["status"], string> = {
  new: "新询价", read: "已查看", replied: "已回复", archived: "已归档",
};
const STATUS_STYLE: Record<Inquiry["status"], string> = {
  new: "bg-[#e9f1fb] text-[#1b4b96]", read: "bg-slate-100 text-slate-600",
  replied: "bg-sky-50 text-sky-700", archived: "bg-zinc-100 text-zinc-500",
};

function downloadInquiryCsv(rows: Inquiry[]) {
  const columns: [string, keyof Inquiry][] = [
    ["编号", "id"], ["姓名", "name"], ["邮箱", "email"], ["公司", "company"],
    ["国家/地区", "country"], ["应用", "application"], ["电压与容量", "voltageCapacity"],
    ["预估数量", "quantity"], ["留言", "message"], ["语言", "locale"],
    ["状态", "status"], ["提交时间", "createdAt"],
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

function Admin({ back }: { back: () => void }) {
  const qc = useQueryClient();
  const [tab, setTab] = useState<"inquiries" | "articles">("inquiries");
  const [inquiryQuery, setInquiryQuery] = useState("");
  const inquiries = useQuery({ queryKey: ["admin-inquiries"], queryFn: () => api.listInquiries({ limit: 200 }) });
  const articles = useQuery({ queryKey: ["admin-articles"], queryFn: () => api.listAllArticles({ limit: 200 }) });
  const invalidate = () => {
    qc.invalidateQueries({ queryKey: ["admin-inquiries"] });
    qc.invalidateQueries({ queryKey: ["admin-articles"] });
    qc.invalidateQueries({ queryKey: ["articles"] });
  };
  const setStatus = useMutation({
    mutationFn: (v: { id: number; status: Inquiry["status"] }) => api.updateInquiryStatus(v),
    onSuccess: () => { invalidate(); setNotice("询价状态已更新。"); },
    onError: () => setNotice("状态更新失败，请刷新后重试。"),
  });
  const delInquiry = useMutation({
    mutationFn: (id: number) => api.deleteInquiry({ id }),
    onSuccess: () => { invalidate(); setNotice("询价已删除。"); },
    onError: () => setNotice("删除询价失败，请刷新后重试。"),
  });
  const delArticle = useMutation({
    mutationFn: (id: number) => api.deleteArticle({ id }),
    onSuccess: () => { invalidate(); setNotice("文章已删除。"); },
    onError: () => setNotice("删除文章失败，请刷新后重试。"),
  });
  const saveArticle = useMutation({
    mutationFn: (v: Parameters<typeof api.saveArticle>[0]) => api.saveArticle(v),
    onSuccess: () => { invalidate(); setEditing(null); setNotice("文章已保存，前台资源中心已更新。"); },
    onError: () => setNotice("保存失败，请检查标题等必填项后重试。"),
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
  const fmt = (iso: string) => new Intl.DateTimeFormat("zh-CN", { dateStyle: "medium", timeStyle: "short" }).format(new Date(iso));
  const input = "w-full rounded-[6px] border border-[var(--border)] bg-white px-4 py-3 text-base outline-none focus:border-[#2456a6] focus:ring-2 focus:ring-[#2456a6]/20";
  const tabBtn = (active: boolean) =>
    `rounded-[6px] px-5 py-2.5 text-sm font-bold transition ${active ? "bg-[var(--ink)] text-white" : "border border-[var(--border)] bg-white"}`;

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6" lang="zh-CN" dir="ltr">
      <button type="button" onClick={back} className="inline-flex items-center gap-2 text-sm font-bold text-[#1b4b96]">
        <span className="rotate-180">{I.arrow}</span>返回前台网站
      </button>
      <div className="mt-6 flex flex-wrap items-center gap-4">
        <img src={logoImg} alt={`${BRAND_CN} ${BRAND}`} className="h-12 w-auto sm:h-14" />
        <h1 className="font-display text-3xl font-bold tracking-tight">{BRAND_CN} · 网站后台</h1>
      </div>
      <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[var(--dim)]">
        查看前台访客提交的询价/留言，发布文章到前台「资源中心」。前台品牌、联系方式、产品规格与案例已按企业简介（A06.pdf）上站；
        简介中明显笔误的案例节约金额未上站，规格按原文呈现（如 206 / 209 kWh）。文章语言可选 25 种，
        前台按访客语言优先展示、无对应语言时显示英文版。
      </p>
      <div className="mt-7 flex flex-wrap gap-2">
        <button type="button" className={tabBtn(tab === "inquiries")} onClick={() => setTab("inquiries")}>
          询价留言{newCount > 0 ? `（${newCount} 条新）` : ""}
        </button>
        <button type="button" className={tabBtn(tab === "articles")} onClick={() => setTab("articles")}>
          文章管理（{articles.data?.articles.length ?? 0}）
        </button>
      </div>
      {notice && <p role="status" className="mt-5 rounded-[6px] bg-[#e9f1fb] px-4 py-3 text-sm font-semibold text-[#1b4b96]">{notice}</p>}

      {tab === "inquiries" && (
        <section className="mt-7">
          <div className="mb-4 flex flex-wrap items-center gap-3">
            <label className="min-w-56 flex-1">
              <span className="sr-only">搜索询价</span>
              <input type="search" value={inquiryQuery} onChange={(e) => setInquiryQuery(e.target.value)}
                placeholder="搜索姓名、邮箱、公司、国家或留言" className={input} />
            </label>
            <button type="button" onClick={() => downloadInquiryCsv(shownRows)} disabled={shownRows.length === 0}
              className="rounded-[6px] border border-[var(--border)] bg-white px-4 py-3 text-sm font-bold disabled:cursor-not-allowed disabled:opacity-40">
              导出当前结果 CSV（{shownRows.length}）
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {([["all", "全部"], ...Object.entries(STATUS_LABEL)] as [string, string][]).map(([v, label]) => (
              <button key={v} type="button" onClick={() => setStatusFilter(v)}
                className={`rounded-[6px] border px-4 py-2 text-sm font-semibold transition ${statusFilter === v ? "border-[var(--ink)] bg-[var(--ink)] text-white" : "border-[var(--border)] bg-white"}`}>
                {label}
              </button>
            ))}
          </div>
          {inquiries.isPending ? <p className="mt-8 text-[var(--dim)]">加载中…</p>
            : inquiries.isError ? (
              <p role="alert" className="mt-8 rounded-[6px] border border-red-200 bg-red-50 px-6 py-8 text-sm text-red-700">
                无法读取询价数据。请确认当前账号具有站长权限，然后刷新页面重试。
              </p>
            ) : shownRows.length === 0 ? (
              <p className="mt-8 rounded-[6px] border border-dashed border-[var(--border)] bg-white px-6 py-12 text-center text-[var(--dim)]">
                暂无询价留言。访客在前台提交「Get a Quote」表单后，会出现在这里。
              </p>
            ) : (
              <ul className="mt-6 space-y-3">
                {shownRows.map((r) => (
                  <li key={r.id} className="rounded-[6px] border border-[var(--border)] bg-white p-5">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                      <span className={`rounded-[6px] px-2.5 py-1 text-xs font-bold ${STATUS_STYLE[r.status]}`}>{STATUS_LABEL[r.status]}</span>
                      <strong className="font-display">{r.name}</strong>
                      <span className="text-sm text-[var(--dim)]">{r.company || "—"} · {r.country || "—"}</span>
                      <time className="ms-auto text-xs text-[var(--dim)]" dateTime={r.createdAt}>{fmt(r.createdAt)}</time>
                    </div>
                    <p className="mt-2 line-clamp-2 text-sm text-[var(--dim)]">
                      {[r.application, r.voltageCapacity, r.quantity, r.message].filter(Boolean).join(" · ") || "（无详细内容）"}
                    </p>
                    <div className="mt-4 flex flex-wrap gap-2">
                      <button type="button" onClick={() => { setOpenId(openId === r.id ? null : r.id); if (r.status === "new") setStatus.mutate({ id: r.id, status: "read" }); }}
                        className="rounded-[6px] border border-[var(--border)] px-4 py-2 text-sm font-semibold">
                        {openId === r.id ? "收起详情" : "查看详情"}
                      </button>
                      <a href={`mailto:${r.email}`} className="rounded-[6px] bg-[var(--ink)] px-4 py-2 text-sm font-bold text-white">邮件回复</a>
                      {(["replied", "archived"] as const).map((s) => (
                        <button key={s} type="button" onClick={() => setStatus.mutate({ id: r.id, status: s })}
                          className="rounded-[6px] border border-[var(--border)] px-4 py-2 text-sm font-semibold">
                          标记{STATUS_LABEL[s]}
                        </button>
                      ))}
                      {confirmDel === `inq-${r.id}` ? (
                        <button type="button" onClick={() => { delInquiry.mutate(r.id); setConfirmDel(""); }}
                          className="rounded-[6px] bg-red-600 px-4 py-2 text-sm font-bold text-white">确认删除</button>
                      ) : (
                        <button type="button" onClick={() => setConfirmDel(`inq-${r.id}`)}
                          className="rounded-[6px] border border-red-200 px-4 py-2 text-sm font-semibold text-red-600">删除</button>
                      )}
                    </div>
                    {openId === r.id && (
                      <dl className="mt-5 grid gap-x-8 gap-y-2 pt-4 text-sm sm:grid-cols-2">
                        {[
                          ["邮箱", r.email], ["公司", r.company], ["国家/地区", r.country],
                          ["应用", r.application], ["电压与容量", r.voltageCapacity], ["预估数量", r.quantity],
                          ["提交语言", r.locale], ["留言", r.message],
                        ].map(([k, v]) => (
                          <div key={k} className="flex gap-3"><dt className="w-24 shrink-0 font-bold text-[var(--dim)]">{k}</dt><dd className="whitespace-pre-wrap break-words">{v || "—"}</dd></div>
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
        <section className="mt-7">
          {!editing && (
            <button type="button" onClick={() => { setEditing({ ...blank }); setNotice(""); }}
              className="rounded-[6px] bg-[var(--ink)] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#1b4b96]">
              + 发布新文章
            </button>
          )}
          {editing && (
            <form className="rounded-[6px] border border-[var(--border)] bg-white p-6 sm:p-8"
              onSubmit={(e) => { e.preventDefault(); if (editing.title.trim()) saveArticle.mutate(editing); }}>
              <h2 className="font-display text-xl font-bold">{editing.id ? "编辑文章" : "发布新文章"}</h2>
              <div className="mt-6 grid gap-5 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-sm font-bold" htmlFor="a-title">标题 *</label>
                  <input id="a-title" {...FIELDS.saveArticle.title} className={input} value={editing.title}
                    onChange={(e) => setEditing({ ...editing, title: e.target.value })} />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-bold" htmlFor="a-lang">文章语言</label>
                  <select id="a-lang" className={input} value={editing.language}
                    onChange={(e) => setEditing({ ...editing, language: e.target.value as LangCode })}>
                    {LANGS.map((l) => <option key={l.code} value={l.code}>{l.native}（{l.english}）</option>)}
                  </select>
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-bold" htmlFor="a-cat">分类</label>
                  <select id="a-cat" className={input} value={editing.category}
                    onChange={(e) => setEditing({ ...editing, category: e.target.value })}>
                    {["Company News", "Engineering", "Products", "Applications", "Quality"].map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-sm font-bold" htmlFor="a-excerpt">摘要（列表页显示）</label>
                  <textarea id="a-excerpt" {...FIELDS.saveArticle.excerpt} rows={2} className={input} value={editing.excerpt}
                    onChange={(e) => setEditing({ ...editing, excerpt: e.target.value })} />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-sm font-bold" htmlFor="a-body">正文（空行分段）</label>
                  <textarea id="a-body" {...FIELDS.saveArticle.body} rows={10} className={input} value={editing.body}
                    onChange={(e) => setEditing({ ...editing, body: e.target.value })} />
                </div>
              </div>
              <label className="mt-5 flex cursor-pointer items-center gap-3 text-sm font-semibold">
                <input type="checkbox" className="h-5 w-5 accent-[#2456a6]" checked={editing.published}
                  onChange={(e) => setEditing({ ...editing, published: e.target.checked })} />
                立即发布到前台（取消勾选则存为草稿）
              </label>
              <div className="mt-7 flex flex-wrap gap-3">
                <button type="submit" disabled={saveArticle.isPending || !editing.title.trim()}
                  className="rounded-[6px] bg-[var(--ink)] px-7 py-3 text-sm font-bold text-white transition hover:bg-[#1b4b96] disabled:opacity-50">
                  {saveArticle.isPending ? "保存中…" : "保存文章"}
                </button>
                <button type="button" onClick={() => setEditing(null)}
                  className="rounded-[6px] border border-[var(--border)] bg-white px-7 py-3 text-sm font-bold">取消</button>
              </div>
            </form>
          )}
          {articles.isPending ? <p className="mt-8 text-[var(--dim)]">加载中…</p>
            : articles.isError ? (
              <p role="alert" className="mt-8 rounded-[6px] border border-red-200 bg-red-50 px-6 py-8 text-sm text-red-700">
                无法读取文章列表。请刷新页面重试。
              </p>
            ) : (articles.data?.articles.length ?? 0) === 0 ? (
              <p className="mt-8 rounded-[6px] border border-dashed border-[var(--border)] bg-white px-6 py-12 text-center text-[var(--dim)]">
                暂无文章。点击「发布新文章」，文章会出现在前台资源中心。
              </p>
            ) : (
              <ul className="mt-6 space-y-3">
                {articles.data?.articles.map((a) => (
                  <li key={a.id} className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-[6px] border border-[var(--border)] bg-white p-5">
                    <span className={`rounded-[6px] px-2.5 py-1 text-xs font-bold ${a.published ? "bg-[#e9f1fb] text-[#1b4b96]" : "bg-zinc-100 text-zinc-500"}`}>
                      {a.published ? "已发布" : "草稿"}
                    </span>
                    <strong className="font-display">{a.title}</strong>
                    <span className="text-sm text-[var(--dim)]">
                      {langMeta(isLangCode(a.language) ? a.language : "en").native} · {a.category} · {fmt(a.createdAt)}
                    </span>
                    <span className="ms-auto flex gap-2">
                      <button type="button"
                        onClick={() => setEditing({
                          id: a.id, title: a.title, excerpt: a.excerpt, body: a.body,
                          language: isLangCode(a.language) ? a.language : "en",
                          category: a.category, published: a.published,
                        })}
                        className="rounded-[6px] border border-[var(--border)] px-4 py-2 text-sm font-semibold">编辑</button>
                      {confirmDel === `art-${a.id}` ? (
                        <button type="button" onClick={() => { delArticle.mutate(a.id); setConfirmDel(""); }}
                          className="rounded-[6px] bg-red-600 px-4 py-2 text-sm font-bold text-white">确认删除</button>
                      ) : (
                        <button type="button" onClick={() => setConfirmDel(`art-${a.id}`)}
                          className="rounded-[6px] border border-red-200 px-4 py-2 text-sm font-semibold text-red-600">删除</button>
                      )}
                    </span>
                  </li>
                ))}
              </ul>
            )}
        </section>
      )}
    </main>
  );
}

/* ---------- root: multi-page shell ---------- */
export function App() {
  const { lang, setLang, t } = useLanguage();
  const copy = pageCopy(lang);
  const [view, setView] = useState<View>(() => viewFromHash());
  const [productCategory, setProductCategory] = useState<CatKey | "all">("all");
  const [prefill, setPrefill] = useState("");
  const [showStickyCta, setShowStickyCta] = useState(false);
  const viewFromUrlRef = useRef(false);
  useEffect(() => {
    const syncViewFromUrl = () => { viewFromUrlRef.current = true; setView(viewFromHash()); };
    window.addEventListener("popstate", syncViewFromUrl);
    window.addEventListener("hashchange", syncViewFromUrl);
    return () => {
      window.removeEventListener("popstate", syncViewFromUrl);
      window.removeEventListener("hashchange", syncViewFromUrl);
    };
  }, []);
  useEffect(() => {
    if (viewFromUrlRef.current) { viewFromUrlRef.current = false; return; }
    const nextHash = hashFromView(view);
    if (window.location.hash === nextHash) return;
    if (!window.location.hash) window.history.replaceState(null, "", nextHash);
    else window.history.pushState(null, "", nextHash);
  }, [view]);
  useEffect(() => {
    const onScroll = () => setShowStickyCta(window.scrollY > 700);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  const go = (p: Page) => setView({ kind: p });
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
    view.kind === "product" ? "products"
    : view.kind === "article" ? "resources"
    : view.kind === "admin" ? "other"
    : view.kind;
  const pageLabel: Record<Page, string> = {
    home: t.home, about: t.about, products: t.products, "oem-odm": lang.startsWith("zh") ? "OEM / ODM 定制" : "OEM / ODM", solutions: t.solutions,
    manufacturing: t.manufacturing, cases: t.cases, resources: t.resources, contact: t.contact,
  };
  useEffect(() => {
    if (view.kind === "article") return; // ArticleView syncs its own title/meta
    const activeProduct = view.kind === "product" ? PRODUCTS.find((p) => p.id === view.id) : undefined;
    const title = activeProduct
      ? `${bi(activeProduct.name, lang)} · ${BRAND}`
      : page === "home" || page === "other"
        ? `${BRAND} ${BRAND_CN} — Power Batteries & Energy Storage`
        : `${pageLabel[page]} · ${BRAND}`;
    const descriptions: Record<Page, string> = {
      home: "Universal Aerial Power manufactures custom lithium battery packs and energy storage systems for industrial, mobility and renewable energy applications.",
      about: "Learn about Universal Aerial Power, our battery engineering capabilities, manufacturing facilities, quality systems and certifications.",
      products: "Explore custom lithium battery packs, energy storage cabinets and battery solutions from Universal Aerial Power.",
      "oem-odm": "Discuss OEM and ODM battery pack projects with Universal Aerial Power. Review electrical, mechanical, BMS and system integration requirements.",
      solutions: "Discover battery and energy storage solutions for commercial and industrial storage, solar charging, mobility and off-grid applications.",
      manufacturing: "Explore Universal Aerial Power manufacturing processes, testing capabilities, quality control and battery production facilities.",
      cases: "Review energy storage and battery application projects delivered by Universal Aerial Power.",
      resources: "Read company news, technical insights and battery energy storage resources from Universal Aerial Power.",
      contact: "Contact Universal Aerial Power for custom battery pack engineering, energy storage solutions and project quotations.",
    };
    const descriptionText = activeProduct
      ? bi(activeProduct.tagline, lang)
      : descriptions[page === "other" ? "home" : page];
    document.title = title;
    const description = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    if (description) description.content = descriptionText;
    const ogTitle = document.querySelector<HTMLMetaElement>('meta[property="og:title"]');
    if (ogTitle) ogTitle.content = title;
    const ogDescription = document.querySelector<HTMLMetaElement>('meta[property="og:description"]');
    if (ogDescription) ogDescription.content = descriptionText;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, lang, view]);
  const dir = langMeta(lang).dir;

  return (
    <div ref={rootRef} dir={dir} lang={lang} className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
      <Header t={t} lang={lang} setLang={setLang} page={page} go={go} />
      {view.kind === "admin" ? (
        <Admin back={() => go("home")} />
      ) : view.kind === "article" ? (
        <ArticleView t={t} lang={lang} id={view.id} back={() => go("resources")} goContact={() => go("contact")} />
      ) : view.kind === "product" ? (
        <ProductDetailPage key={view.id} t={t} lang={lang} copy={copy} id={view.id}
          back={() => go("products")} openProduct={openProduct} quote={quote} />
      ) : view.kind === "about" ? (
        <AboutPage t={t} lang={lang} copy={copy} go={go} goProducts={goProducts} />
      ) : view.kind === "products" ? (
        <ProductsPage key={productCategory} t={t} lang={lang} initialCategory={productCategory} openProduct={openProduct} />
       ) : view.kind === "oem-odm" ? (
        <OemOdmPage t={t} lang={lang} go={go} openProduct={openProduct} />
      ) : view.kind === "solutions" ? (
        <SolutionsPage t={t} lang={lang} copy={copy} />
      ) : view.kind === "manufacturing" ? (
        <ManufacturingPage t={t} copy={copy} go={go} />
      ) : view.kind === "cases" ? (
        <CasesPage t={t} lang={lang} copy={copy} />
      ) : view.kind === "resources" ? (
        <ResourcesPage t={t} lang={lang} openArticle={(id) => setView({ kind: "article", id })} />
      ) : view.kind === "contact" ? (
        <ContactPage t={t} lang={lang} copy={copy} prefill={prefill} clearPrefill={() => setPrefill("")} />
      ) : (
        <HomePage t={t} lang={lang} copy={copy} go={go} openProduct={openProduct} />
      )}
      <Footer t={t} lang={lang} go={go} goAdmin={() => setView({ kind: "admin" })} />
      {(view.kind === "home" || view.kind === "products" || view.kind === "oem-odm" || view.kind === "product") && showStickyCta && (
        <div className="fixed inset-x-0 bottom-0 z-40 px-4 pb-safe sm:hidden">
          <button type="button" onClick={() => go("contact")}
            className="mb-3 flex w-full items-center justify-center gap-2 rounded-[6px] bg-[var(--ink)] py-3.5 text-base font-bold text-white">
            {t.getQuote}
          </button>
        </div>
      )}
    </div>
  );
}
