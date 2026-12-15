import { useMemo, useRef, useState, type ChangeEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "./api";
import { LANGS, STRINGS, type LangCode } from "./i18n";
import {
  ADDRESS_CN, ADDRESS_EN, AREAS, CASES, CATEGORIES, COMPANY_CN, COMPANY_EN,
  COPY, PRODUCTS, bi, pageCopy, type BiText,
} from "./content";
import { IMAGE_SLOTS, INLINE_TEXTS } from "./cms-catalog";
import {
  cmsSourceKey, parseCmsDoc,
  type CmsCustomArea, type CmsCustomCase, type CmsCustomMarket,
  type CmsCustomProduct, type CmsDoc,
} from "./cms";

/* Admin "全站内容编辑": every public module's copy (25 languages), images,
 * collection visibility/order and custom items, saved as one override
 * document. Built-in content stays the default; clearing an override (or
 * resetting all) restores the original site exactly. */

export type AdminModuleKey =
  | "settings" | "strings" | "home" | "about" | "products" | "solutions"
  | "manufacturing" | "empowerment" | "cases" | "resources" | "contact"
  | "images" | "collections";
type ModuleKey =
  | "settings" | "strings" | "home" | "about" | "products" | "solutions"
  | "manufacturing" | "empowerment" | "cases" | "resources" | "contact"
  | "images" | "collections";

export const ADMIN_CONTENT_MODULES: { key: AdminModuleKey; zh: string; en: string }[] = [
  { key: "settings", zh: "站点设置", en: "Site settings" },
  { key: "strings", zh: "导航与界面文案", en: "Navigation & UI text" },
  { key: "home", zh: "首页", en: "Home" },
  { key: "about", zh: "关于我们", en: "About" },
  { key: "products", zh: "产品（含规格表）", en: "Products & specs" },
  { key: "solutions", zh: "解决方案与应用领域", en: "Solutions & applications" },
  { key: "manufacturing", zh: "制造能力", en: "Manufacturing" },
  { key: "empowerment", zh: "技术赋能（含重点市场）", en: "Technology empowerment & markets" },
  { key: "cases", zh: "案例", en: "Cases" },
  { key: "resources", zh: "资源中心", en: "Resources" },
  { key: "contact", zh: "联系我们与询价表单", en: "Contact & quote form" },
  { key: "images", zh: "图片（全站）", en: "Images (site-wide)" },
  { key: "collections", zh: "列表管理（显隐/排序/新增）", en: "Lists (show/hide, order, add)" },
];

export const ADMIN_MODULE_DESC: Record<AdminModuleKey, { zh: string; en: string }> = {
  settings: { zh: "公司名称、地址、联系邮箱/电话、页脚标语与业务联系人", en: "Company name, address, contact email/phone, footer slogan and business contacts" },
  strings: { zh: "导航、按钮、页眉页脚等全站界面文字", en: "Navigation, buttons, header/footer and other UI text" },
  home: { zh: "首页各板块标题、正文与常见问题", en: "Home page section titles, body copy and FAQ" },
  about: { zh: "关于我们、使命、数据与合作伙伴", en: "About, mission, figures and partners" },
  products: { zh: "产品名称、简介、特点与全部规格表", en: "Product names, taglines, features and every spec table" },
  solutions: { zh: "解决方案板块与应用领域卡片", en: "Solution blocks and application-area cards" },
  manufacturing: { zh: "产能数据、产线、质量与设备文案", en: "Capacity figures, production line, quality and equipment copy" },
  empowerment: { zh: "技术赋能页面与重点市场", en: "Technology empowerment page and priority markets" },
  cases: { zh: "案例标题、规模、配置与运行逻辑", en: "Case titles, scale, configuration and operating logic" },
  resources: { zh: "资源中心页面文案", en: "Resources page copy" },
  contact: { zh: "联系我们页面与询价表单文案", en: "Contact page and quote-form copy" },
  images: { zh: "全站图片槽位，上传替换或恢复原图", en: "Every image slot site-wide — upload a replacement or restore the original" },
  collections: { zh: "产品/案例/应用/重点市场的显隐、排序与新增", en: "Show/hide, reorder and add products, cases, areas and markets" },
};

interface Field {
  module: ModuleKey;
  label: string;
  en: string;
  zh: string;
  plain?: boolean;
  def: (lang: LangCode) => string;
}

function copyModule(path: string): ModuleKey {
  if (path.startsWith("empowerment")) return "empowerment";
  if (/^(home|viewAll|viewManufacturing|faq)/.test(path)) return "home";
  if (/^(about|mission|strategy|rd|figures|partners|lineGallery|processCaptions|viewCertificates|valuesLine)/.test(path)) return "about";
  if (/^(solutionBlocks)/.test(path)) return "solutions";
  if (/^(capacity|tech|equipment|cert|process)/.test(path)) return "manufacturing";
  if (/^(cases|case)/.test(path)) return "cases";
  if (/^(contact|address|email|phone|quoteApps)/.test(path)) return "contact";
  if (/^(related|features)/.test(path)) return "products";
  return "home";
}

function buildCatalog(): Field[] {
  const fields: Field[] = [];
  const seen = new Set<string>();
  const add = (f: Field) => {
    const key = `${f.en}\u0000${f.zh}\u0000${f.plain ? "p" : "b"}`;
    if (!f.en && !f.zh) return;
    if (seen.has(key)) return;
    seen.add(key);
    fields.push(f);
  };
  const biField = (module: ModuleKey, label: string, text: BiText) =>
    add({ module, label, en: text.en, zh: text.zh, def: (lang) => bi(text, lang) });

  // Site settings (company / address are bilingual text overrides;
  // email / phone / slogan are handled as settings values in the UI below).
  biField("settings", "公司名称 Company name", { en: COMPANY_EN, zh: COMPANY_CN });
  biField("settings", "公司地址 Address", { en: ADDRESS_EN, zh: ADDRESS_CN });

  // UI strings (nav, buttons, page titles, form labels, footer).
  (Object.keys(STRINGS.en) as (keyof typeof STRINGS.en)[]).forEach((key) => {
    add({
      module: "strings", label: key,
      en: STRINGS.en[key], zh: STRINGS["zh-Hans"][key],
      def: (lang) => STRINGS[lang][key],
    });
  });

  // Page copy: walk COPY.en / COPY.zh / pageCopy(lang) in parallel.
  const walk = (en: unknown, zh: unknown, path: string) => {
    if (typeof en === "string" && typeof zh === "string") {
      if (path.endsWith(".value") || path.endsWith(".category")) return;
      add({
        module: copyModule(path), label: path, en, zh,
        def: (lang) => {
          let node: unknown = pageCopy(lang);
          for (const part of path.split(".")) {
            const m = part.match(/^(\w+)(?:\[(\d+)\])?$/);
            if (!m || node === null || typeof node !== "object") return en;
            node = (node as Record<string, unknown>)[m[1] ?? ""];
            if (m[2] !== undefined && Array.isArray(node)) node = node[Number(m[2])];
          }
          return typeof node === "string" ? node : en;
        },
      });
      return;
    }
    if (Array.isArray(en) && Array.isArray(zh)) {
      en.forEach((item, i) => walk(item, zh[i], `${path}[${i}]`));
      return;
    }
    if (en && zh && typeof en === "object" && typeof zh === "object") {
      Object.keys(en as Record<string, unknown>).forEach((key) =>
        walk((en as Record<string, unknown>)[key], (zh as Record<string, unknown>)[key],
          path ? `${path}.${key}` : key));
    }
  };
  walk(COPY.en, COPY.zh, "");

  // Products incl. features and every spec-table cell.
  for (const p of PRODUCTS) {
    const name = p.name.zh;
    biField("products", `${name} · 名称`, p.name);
    biField("products", `${name} · 简介`, p.tagline);
    add({ module: "products", label: `${name} · 卡片参数`, en: p.headline, zh: p.headline, plain: true, def: () => p.headline });
    biField("products", `${name} · 图片说明`, p.image.alt);
    (p.gallery ?? []).forEach((g, i) => biField("products", `${name} · 图库${i + 1}说明`, g.alt));
    (p.features ?? []).forEach((f, i) => biField("products", `${name} · 特点${i + 1}`, f));
    p.specTables.forEach((table, ti) => {
      if (table.title) biField("products", `${name} · 规格表${ti + 1}标题`, table.title);
      table.columns.forEach((col) => biField("products", `${name} · 规格列`, col));
      table.rows.forEach((row) => row.forEach((cell) => {
        if (typeof cell === "string") {
          add({ module: "products", label: `${name} · 规格值`, en: cell, zh: cell, plain: true, def: () => cell });
        } else {
          biField("products", `${name} · 规格项`, cell);
        }
      }));
    });
  }
  for (const a of AREAS) {
    biField("solutions", `${a.title.zh} · 标题`, a.title);
    biField("solutions", `${a.title.zh} · 说明`, a.text);
    biField("solutions", `${a.title.zh} · 图片说明`, a.image.alt);
  }
  for (const c of CASES) {
    biField("cases", `${c.title.zh} · 标题`, c.title);
    add({ module: "cases", label: `${c.title.zh} · 规模`, en: c.scale, zh: c.scale, plain: true, def: () => c.scale });
    biField("cases", `${c.title.zh} · 配置`, c.config);
    biField("cases", `${c.title.zh} · 运行逻辑`, c.logic);
    biField("cases", `${c.title.zh} · 图片说明`, c.image.alt);
  }

  // Inline bilingual strings authored in App.tsx.
  const inlineModule: Record<string, ModuleKey> = {
    HomePage: "home", HomeHero: "home", AboutPage: "about",
    ProductsPage: "products", PortableShowcase: "products", SolutionsPage: "solutions",
    ManufacturingPage: "manufacturing", EmpowermentPage: "empowerment",
    CasesPage: "cases", ResourcesPage: "resources",
    ContactPage: "contact", QuoteForm: "contact",
    Header: "strings", Footer: "strings", categoryLabel: "strings",
  };
  for (const item of INLINE_TEXTS) {
    biField(inlineModule[item.module] ?? "home", item.zh.slice(0, 40), item);
  }
  return fields;
}

const inputCls =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm leading-relaxed text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20";
const btnCls =
  "rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 transition hover:border-slate-400 hover:bg-slate-50 disabled:opacity-40";
const primaryCls =
  "rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-blue-800 disabled:opacity-40";

/** Compress an uploaded image to a data URL (max 1600px, JPEG; small PNGs
 *  keep transparency for logos/certificates). */
function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      const scale = Math.min(1, 1600 / Math.max(img.naturalWidth, img.naturalHeight));
      if (file.type === "image/png" && scale === 1 && file.size < 400_000) {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(new Error("read failed"));
        reader.readAsDataURL(file);
        return;
      }
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
      const ctx = canvas.getContext("2d");
      if (!ctx) { reject(new Error("canvas unavailable")); return; }
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      resolve(canvas.toDataURL("image/jpeg", 0.82));
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("image load failed")); };
    img.src = url;
  });
}

export function AdminContent({ lang, module, onModuleChange }: {
  lang: LangCode; module: AdminModuleKey;
  onModuleChange: (module: AdminModuleKey) => void;
}) {
  const zh = lang === "zh-Hans" || lang === "zh-Hant";
  const A = (en: string, cn: string) => (zh ? cn : en);
  const qc = useQueryClient();
  const query = useQuery({ queryKey: ["site-content"], queryFn: () => api.getSiteContent({}) });
  const [doc, setDoc] = useState<CmsDoc | null>(null);
  const [dirty, setDirty] = useState(false);
  const [editLang, setEditLang] = useState<LangCode>("zh-Hans");
  const [search, setSearch] = useState("");
  const [shown, setShown] = useState(80);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [confirmReset, setConfirmReset] = useState(false);
  const importRef = useRef<HTMLInputElement>(null);

  const catalog = useMemo(buildCatalog, []);
  const [seenModule, setSeenModule] = useState(module);
  if (seenModule !== module) { setSeenModule(module); setShown(80); }
  if (doc === null && query.data) setDoc(parseCmsDoc(query.data.doc));

  const save = useMutation({
    mutationFn: (next: CmsDoc) => api.saveSiteContent({ doc: JSON.stringify(next) }),
    onSuccess: () => {
      setDirty(false);
      setError("");
      setNotice(A("Saved. The public site now shows the updated content.",
        "已保存，前台刷新即可看到最新内容。"));
      qc.invalidateQueries({ queryKey: ["site-content"] });
    },
    onError: (e) => setError(e instanceof Error ? e.message : A("Save failed.", "保存失败。")),
  });

  if (query.isPending || doc === null) {
    return <p className="rounded-xl border border-slate-200 bg-white px-6 py-10 text-slate-500 shadow-sm">{A("Loading content…", "正在加载内容…")}</p>;
  }
  if (query.isError) {
    return (
      <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-6 py-8 text-sm text-red-700">
        {A("Could not load site content. Refresh and try again.", "无法读取全站内容，请刷新后重试。")}
      </p>
    );
  }

  const update = (next: CmsDoc) => { setDoc(next); setDirty(true); setNotice(""); };
  const clone = (): CmsDoc => JSON.parse(JSON.stringify(doc)) as CmsDoc;

  const fieldValue = (f: Field): string => {
    const key = f.plain ? f.en : cmsSourceKey(editLang, f.en, f.zh);
    return doc.texts?.[editLang]?.[key] ?? f.def(editLang);
  };
  const isOverridden = (f: Field): boolean => {
    const key = f.plain ? f.en : cmsSourceKey(editLang, f.en, f.zh);
    return doc.texts?.[editLang]?.[key] !== undefined;
  };
  const setField = (f: Field, value: string) => {
    const next = clone();
    const key = f.plain ? f.en : cmsSourceKey(editLang, f.en, f.zh);
    next.texts = next.texts ?? {};
    next.texts[editLang] = next.texts[editLang] ?? {};
    if (value === f.def(editLang) || value.trim() === "") {
      delete next.texts[editLang][key];
    } else {
      next.texts[editLang][key] = value;
    }
    update(next);
  };

  const moduleFields = catalog.filter((f) => f.module === module);
  const q = search.trim().toLowerCase();
  const visibleFields = q
    ? moduleFields.filter((f) =>
        f.label.toLowerCase().includes(q) || f.en.toLowerCase().includes(q) ||
        f.zh.toLowerCase().includes(q) || fieldValue(f).toLowerCase().includes(q))
    : moduleFields;

  const exportJson = () => {
    const blob = new Blob([JSON.stringify(doc, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "site-content.json";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    setNotice(A("Exported site-content.json — put it in the repo's github-export folder to version it.",
      "已导出 site-content.json，可放入仓库 github-export 目录做版本管理。"));
  };
  const importJson = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text()) as unknown;
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error("bad");
      update(parsed as CmsDoc);
      setNotice(A("Imported. Review, then Save to publish.", "已导入，请检查后点保存发布。"));
    } catch {
      setError(A("Import failed: not a valid site-content JSON file.", "导入失败：不是有效的 site-content JSON 文件。"));
    }
  };

  const settingField = (key: string, label: string, fallback: string) => (
    <label key={key} className="block">
      <span className="mb-1.5 block text-sm font-bold text-slate-700">{label}</span>
      <input className={inputCls} value={doc.settings?.[key] ?? fallback}
        aria-label={label}
        onChange={(e) => {
          const next = clone();
          next.settings = next.settings ?? {};
          if (e.target.value === fallback || e.target.value.trim() === "") delete next.settings[key];
          else next.settings[key] = e.target.value;
          update(next);
        }} />
    </label>
  );

  const moduleMeta = ADMIN_CONTENT_MODULES.find((m) => m.key === module);
  const moduleDesc = ADMIN_MODULE_DESC[module];
  return (
    <section>
      {/* module header: what this section edits */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-slate-900">
            {zh ? moduleMeta?.zh : moduleMeta?.en}
          </h2>
          <p className="mt-1 text-sm text-slate-500">{zh ? moduleDesc.zh : moduleDesc.en}</p>
        </div>
        <p className="max-w-md text-sm leading-relaxed text-slate-500">
          {A("Saving publishes to the public site immediately; clearing a field restores the original text.",
            "保存后前台立即生效；把字段清空即恢复原文。")}
        </p>
      </div>

      {/* toolbar: editing language + search + import/export/reset */}
      <div className="mt-5 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-2 text-sm font-bold text-slate-700">
            {A("Editing language", "编辑语言")}
            <select className="rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm font-semibold text-slate-800 outline-none focus:border-blue-600"
              value={editLang} aria-label={A("Editing language", "编辑语言")}
              onChange={(e) => { setEditLang(e.target.value as LangCode); setShown(80); }}>
              {LANGS.map((l) => (
                <option key={l.code} value={l.code}>{l.native} ({l.english})</option>
              ))}
            </select>
          </label>
          <label className="min-w-52 flex-1">
            <span className="sr-only">{A("Search fields", "搜索字段")}</span>
            <input type="search" className={inputCls} value={search}
              placeholder={A("Search this module's text…", "搜索本模块文案…")}
              onChange={(e) => { setSearch(e.target.value); setShown(80); }} />
          </label>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">
          <span className="me-1 text-xs font-bold uppercase tracking-wide text-slate-400">
            {A("Backup", "备份")}
          </span>
          <button type="button" className={btnCls} onClick={exportJson}>
            {A("Export JSON (github-export)", "导出 JSON（github-export）")}
          </button>
          <button type="button" className={btnCls} onClick={() => importRef.current?.click()}>
            {A("Import JSON", "导入 JSON")}
          </button>
          <input ref={importRef} type="file" accept="application/json,.json" className="hidden"
            aria-label={A("Import site-content JSON", "导入 site-content JSON")} onChange={importJson} />
          <span className="mx-1 hidden h-5 w-px bg-slate-200 sm:block" aria-hidden="true" />
          {confirmReset ? (
            <button type="button" className="rounded-lg bg-red-600 px-3.5 py-2 text-sm font-bold text-white"
              onClick={() => { setConfirmReset(false); update({}); }}>
              {A("Confirm: clear all customizations", "确认清空全部自定义")}
            </button>
          ) : (
            <button type="button" className="rounded-lg border border-red-200 bg-white px-3.5 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-50" onClick={() => setConfirmReset(true)}>
              {A("Reset all to original", "全部恢复默认")}
            </button>
          )}
          {/* phone module picker (sidebar holds the full list on desktop) */}
          <label className="ms-auto flex items-center gap-2 text-sm font-bold text-slate-700 lg:hidden">
            {A("Module", "模块")}
            <select className="max-w-44 rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-sm font-semibold text-slate-800"
              value={module} aria-label={A("Content modules", "内容模块")}
              onChange={(e) => onModuleChange(e.target.value as AdminModuleKey)}>
              {ADMIN_CONTENT_MODULES.map((m) => (
                <option key={m.key} value={m.key}>{zh ? m.zh : m.en}</option>
              ))}
            </select>
          </label>
        </div>
      </div>

      {notice && <p role="status" className="mt-4 rounded-xl border border-blue-100 bg-blue-50 px-4 py-3 text-sm font-semibold text-blue-800">{notice}</p>}
      {error && <p role="alert" className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">{error}</p>}

      {module === "settings" && (
        <div className="mt-5 grid gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:grid-cols-2">
          {settingField("email", A("Contact email", "联系邮箱"), "lichunsong@universalah.com")}
          {settingField("phone", A("Contact phone", "联系电话"), "+86 552-7158818")}
          {settingField("slogan", A("Footer slogan", "页脚标语"), "Driving the energy revolution, Create a Better Life.")}
          {settingField("contact1Name", A("Business contact 1 · name", "业务联系人1 · 姓名"), "李经理")}
          {settingField("contact1Wechat", A("Business contact 1 · WeChat", "业务联系人1 · 微信"), "song_414")}
          {settingField("contact1Mobile", A("Business contact 1 · mobile", "业务联系人1 · 手机"), "18168798052")}
          {settingField("contact2Name", A("Business contact 2 · name", "业务联系人2 · 姓名"), "孙经理")}
          {settingField("contact2Wechat", A("Business contact 2 · WeChat", "业务联系人2 · 微信"), "Hanghang-S")}
          {settingField("contact2Mobile", A("Business contact 2 · mobile", "业务联系人2 · 手机"), "15055355327")}
        </div>
      )}

      {module === "images" ? (
        <ImageEditor doc={doc} search={q} zh={zh} onChange={update} clone={clone} />
      ) : module === "collections" ? (
        <CollectionEditor doc={doc} zh={zh} onChange={update} clone={clone} />
      ) : (
        <>
          <p className="mt-5 text-sm font-medium text-slate-500">
            {A(`${visibleFields.length} fields in this module`, `本模块共 ${visibleFields.length} 个字段`)}
            {visibleFields.some(isOverridden) &&
              A(" · highlighted fields are customized in this language", " · 高亮字段为当前语言已自定义")}
          </p>
          <div className="mt-4 grid gap-4 lg:grid-cols-2">
            {visibleFields.slice(0, shown).map((f, i) => {
              const value = fieldValue(f);
              const overridden = isOverridden(f);
              return (
                <label key={`${f.en}-${i}`} className={`block rounded-xl border p-4 shadow-sm ${overridden ? "border-blue-400 bg-blue-50/60" : "border-slate-200 bg-white"}`}>
                  <span className="mb-2 flex items-center justify-between gap-2 text-[13px] font-bold text-slate-600">
                    <span className="flex min-w-0 items-center gap-2">
                      <span className="truncate">{f.label}</span>
                      {overridden && (
                        <span className="shrink-0 rounded-full bg-blue-700 px-2 py-0.5 text-[11px] font-bold text-white">
                          {A("Customized", "已自定义")}
                        </span>
                      )}
                    </span>
                    {overridden && (
                      <button type="button" className="shrink-0 font-bold text-blue-700 underline"
                        onClick={(e) => { e.preventDefault(); setField(f, ""); }}>
                        {A("Restore original", "恢复原文")}
                      </button>
                    )}
                  </span>
                  {value.length > 70 || f.def(editLang).length > 70 ? (
                    <textarea className={inputCls} rows={Math.min(6, Math.max(2, Math.ceil(value.length / 55)))}
                      value={value} aria-label={f.label}
                      onChange={(e) => setField(f, e.target.value)} />
                  ) : (
                    <input className={inputCls} value={value} aria-label={f.label}
                      onChange={(e) => setField(f, e.target.value)} />
                  )}
                </label>
              );
            })}
          </div>
          {visibleFields.length > shown && (
            <button type="button" className={`${btnCls} mt-5`} onClick={() => setShown(shown + 120)}>
              {A(`Show more (${visibleFields.length - shown} remaining)`, `显示更多（还剩 ${visibleFields.length - shown} 个）`)}
            </button>
          )}
          {visibleFields.length === 0 && (
            <p className="mt-6 rounded-xl border border-dashed border-slate-300 bg-white px-6 py-10 text-center text-slate-500">
              {A("No fields match your search.", "没有匹配的字段。")}
            </p>
          )}
        </>
      )}

      <div className="sticky bottom-3 z-10 mt-8 flex flex-wrap items-center gap-3 rounded-xl bg-slate-900 px-4 py-3 shadow-lg">
        <button type="button" className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-blue-500 disabled:opacity-40" disabled={!dirty || save.isPending}
          onClick={() => save.mutate(doc)}>
          {save.isPending ? A("Saving…", "保存中…") : A("Save & publish", "保存并发布")}
        </button>
        <span className="text-sm text-slate-300" role="status">
          {dirty
            ? A("Unsaved changes — the public site still shows the previous version.",
                "有未保存的修改，前台仍是上一版。")
            : query.data?.updatedAt
              ? A(`Last saved ${new Date(query.data.updatedAt).toLocaleString()}`, `上次保存：${new Date(query.data.updatedAt).toLocaleString()}`)
              : A("No customizations yet — the site shows its original content.", "尚未自定义，前台为原始内容。")}
        </span>
      </div>
    </section>
  );
}

function ImageEditor({ doc, search, zh, onChange, clone }: {
  doc: CmsDoc; search: string; zh: boolean;
  onChange: (doc: CmsDoc) => void; clone: () => CmsDoc;
}) {
  const [error, setError] = useState("");
  const slots = IMAGE_SLOTS.filter((s) =>
    !search || s.slot.includes(search) || s.path.toLowerCase().includes(search));
  const upload = async (slot: string, file: File | undefined) => {
    if (!file) return;
    try {
      const dataUrl = await fileToDataUrl(file);
      const next = clone();
      next.images = next.images ?? {};
      next.images[slot] = dataUrl;
      onChange(next);
      setError("");
    } catch {
      setError(zh ? "图片读取失败，请换一张图片。" : "Could not read that image.");
    }
  };
  return (
    <>
      {error && <p role="alert" className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">{error}</p>}
      <p className="mt-5 text-sm font-medium text-slate-500">
        {zh
          ? `全站 ${slots.length} 张图片。上传新图即替换对应位置（自动压缩），恢复默认即用回原图。`
          : `${slots.length} images site-wide. Upload to replace a slot (auto-compressed); restore to use the original.`}
      </p>
      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {slots.map(({ slot, path }) => {
          const override = doc.images?.[slot];
          return (
            <div key={slot} className={`rounded-xl border p-4 shadow-sm ${override ? "border-blue-400 bg-blue-50/60" : "border-slate-200 bg-white"}`}>
              {override ? (
                <img src={override} alt={slot} className="h-36 w-full rounded-lg object-cover" />
              ) : (
                <div className="flex h-36 w-full items-center justify-center rounded-lg bg-slate-100 px-3 text-center text-xs font-semibold text-slate-500">
                  {zh ? "当前为原图" : "Original image"}<br />{path}
                </div>
              )}
              <p className="mt-3 truncate text-sm font-bold" title={path}>{slot}</p>
              <div className="mt-2.5 flex flex-wrap gap-2">
                <label className={`${btnCls} cursor-pointer`}>
                  {zh ? "上传替换" : "Upload replacement"}
                  <input type="file" accept="image/*" className="hidden" aria-label={`${slot} ${zh ? "上传替换" : "upload replacement"}`}
                    onChange={(e) => { void upload(slot, e.target.files?.[0]); e.target.value = ""; }} />
                </label>
                {override && (
                  <button type="button" className={btnCls} onClick={() => {
                    const next = clone();
                    if (next.images) delete next.images[slot];
                    onChange(next);
                  }}>
                    {zh ? "恢复原图" : "Restore original"}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}

interface CollectionItem { key: string; label: string }

function CollectionEditor({ doc, zh, onChange, clone }: {
  doc: CmsDoc; zh: boolean;
  onChange: (doc: CmsDoc) => void; clone: () => CmsDoc;
}) {
  const groups: { name: string; title: string; items: CollectionItem[] }[] = [
    { name: "products", title: zh ? "产品" : "Products",
      items: PRODUCTS.map((p) => ({ key: p.id, label: zh ? p.name.zh : p.name.en })) },
    { name: "cases", title: zh ? "案例" : "Cases",
      items: CASES.map((c) => ({ key: c.title.en, label: zh ? c.title.zh : c.title.en })) },
    { name: "areas", title: zh ? "应用领域" : "Application areas",
      items: AREAS.map((a) => ({ key: a.title.en, label: zh ? a.title.zh : a.title.en })) },
    { name: "markets", title: zh ? "重点市场" : "Priority markets",
      items: COPY.zh.empowerment.markets.map((m, i) => ({
        key: `market-${i}`,
        label: zh ? `${m.region} · ${m.name}` : `${COPY.en.empowerment.markets[i]?.region ?? ""} · ${COPY.en.empowerment.markets[i]?.name ?? ""}`,
      })) },
  ];

  const ordered = (name: string, items: CollectionItem[]): CollectionItem[] => {
    const order = doc.collections?.[name]?.order ?? [];
    if (order.length === 0) return items;
    const rank = new Map(order.map((k, i) => [k, i]));
    return [...items].sort((a, b) =>
      (rank.get(a.key) ?? Number.MAX_SAFE_INTEGER) - (rank.get(b.key) ?? Number.MAX_SAFE_INTEGER));
  };
  const move = (name: string, items: CollectionItem[], index: number, dir: -1 | 1) => {
    const list = ordered(name, items).map((i) => i.key);
    const target = index + dir;
    if (target < 0 || target >= list.length) return;
    const [moved] = list.splice(index, 1);
    if (moved === undefined) return;
    list.splice(target, 0, moved);
    const next = clone();
    next.collections = next.collections ?? {};
    next.collections[name] = { ...next.collections[name], order: list };
    onChange(next);
  };
  const toggleHidden = (name: string, key: string, hide: boolean) => {
    const next = clone();
    next.collections = next.collections ?? {};
    const hidden = new Set(next.collections[name]?.hidden ?? []);
    if (hide) hidden.add(key); else hidden.delete(key);
    next.collections[name] = { ...next.collections[name], hidden: [...hidden] };
    onChange(next);
  };

  return (
    <div className="mt-5 space-y-6">
      {groups.map((group) => (
        <div key={group.name}>
          <h3 className="text-base font-bold text-slate-800">{group.title}</h3>
          <ul className="mt-3 divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white shadow-sm">
            {ordered(group.name, group.items).map((item, i) => {
              const hidden = (doc.collections?.[group.name]?.hidden ?? []).includes(item.key);
              return (
                <li key={item.key} className="flex flex-wrap items-center gap-3 px-4 py-3">
                  <span className={`min-w-40 flex-1 text-sm font-semibold ${hidden ? "text-slate-400 line-through" : "text-slate-700"}`}>
                    {item.label}
                  </span>
                  <button type="button" className={btnCls} aria-label={`${item.label} ${zh ? "上移" : "move up"}`}
                    onClick={() => move(group.name, group.items, i, -1)}>↑</button>
                  <button type="button" className={btnCls} aria-label={`${item.label} ${zh ? "下移" : "move down"}`}
                    onClick={() => move(group.name, group.items, i, 1)}>↓</button>
                  <label className="flex items-center gap-2 text-sm font-semibold">
                    <input type="checkbox" checked={!hidden} className="h-4 w-4"
                      aria-label={`${item.label} ${zh ? "前台显示" : "visible on site"}`}
                      onChange={(e) => toggleHidden(group.name, item.key, !e.target.checked)} />
                    {zh ? "前台显示" : "Visible"}
                  </label>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
      <CustomItems doc={doc} zh={zh} onChange={onChange} clone={clone} />
    </div>
  );
}

function CustomItems({ doc, zh, onChange, clone }: {
  doc: CmsDoc; zh: boolean;
  onChange: (doc: CmsDoc) => void; clone: () => CmsDoc;
}) {
  const [kind, setKind] = useState<"products" | "cases" | "areas" | "markets">("products");
  const [form, setForm] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const custom = doc.custom ?? {};

  const fieldsFor: Record<typeof kind, { key: string; label: string }[]> = {
    products: [
      { key: "name", label: zh ? "产品名称" : "Product name" },
      { key: "tagline", label: zh ? "产品简介" : "Tagline" },
      { key: "headline", label: zh ? "卡片参数（如 51.2 V · 100 Ah · 5.12 kWh）" : "Headline specs" },
    ],
    cases: [
      { key: "title", label: zh ? "案例标题" : "Case title" },
      { key: "scale", label: zh ? "规模（如 261 kWh）" : "Scale" },
      { key: "config", label: zh ? "配置" : "Configuration" },
      { key: "logic", label: zh ? "运行逻辑" : "Operating logic" },
    ],
    areas: [
      { key: "title", label: zh ? "应用领域标题" : "Area title" },
      { key: "text", label: zh ? "说明" : "Description" },
    ],
    markets: [
      { key: "name", label: zh ? "国家/市场名称" : "Country / market" },
      { key: "region", label: zh ? "地区" : "Region" },
    ],
  };

  const add = () => {
    const name = (form.name ?? form.title ?? "").trim();
    if (!name) {
      setError(zh ? "请先填写名称/标题。" : "Please enter a name/title first.");
      return;
    }
    const next = clone();
    next.custom = next.custom ?? {};
    const image = form.image ?? "";
    if (kind === "products") {
      const item: CmsCustomProduct = {
        id: `custom-${Date.now().toString(36)}`, name,
        tagline: form.tagline ?? "", headline: form.headline ?? "",
        category: form.category ?? "catCommercial", image,
      };
      next.custom.products = [...(next.custom.products ?? []), item];
    } else if (kind === "cases") {
      const item: CmsCustomCase = {
        title: name, scale: form.scale ?? "", config: form.config ?? "",
        logic: form.logic ?? "", image,
      };
      next.custom.cases = [...(next.custom.cases ?? []), item];
    } else if (kind === "areas") {
      const item: CmsCustomArea = { title: name, text: form.text ?? "", image };
      next.custom.areas = [...(next.custom.areas ?? []), item];
    } else {
      const item: CmsCustomMarket = { name, region: form.region ?? "", image };
      next.custom.markets = [...(next.custom.markets ?? []), item];
    }
    setForm({});
    setError("");
    onChange(next);
  };

  const remove = (list: typeof kind, index: number) => {
    const next = clone();
    if (!next.custom) return;
    const arr = [...(next.custom[list] ?? [])];
    arr.splice(index, 1);
    (next.custom as Record<string, unknown[]>)[list] = arr;
    onChange(next);
  };

  const lists: { key: typeof kind; title: string; labels: string[] }[] = [
    { key: "products", title: zh ? "自定义产品" : "Custom products", labels: (custom.products ?? []).map((p) => p.name) },
    { key: "cases", title: zh ? "自定义案例" : "Custom cases", labels: (custom.cases ?? []).map((c) => c.title) },
    { key: "areas", title: zh ? "自定义应用领域" : "Custom areas", labels: (custom.areas ?? []).map((a) => a.title) },
    { key: "markets", title: zh ? "自定义重点市场" : "Custom markets", labels: (custom.markets ?? []).map((m) => m.name) },
  ];

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <h3 className="text-base font-bold text-slate-800">{zh ? "新增自定义条目" : "Add custom items"}</h3>
      <p className="mt-1.5 text-sm text-slate-500">
        {zh
          ? "新增的产品/案例/应用/市场会追加到前台对应列表末尾，文字按填写内容在所有语言下显示。"
          : "Added products / cases / areas / markets append to the matching public list; their text shows as entered in every language."}
      </p>
      <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label={zh ? "条目类型" : "Item type"}>
        {lists.map((l) => (
          <button key={l.key} type="button" aria-pressed={kind === l.key}
            className={`rounded-lg border px-3.5 py-2 text-sm font-semibold ${kind === l.key ? "border-slate-900 bg-slate-900 text-white" : "border-slate-300 bg-white text-slate-700"}`}
            onClick={() => { setKind(l.key); setForm({}); }}>
            {l.title.replace(zh ? "自定义" : "Custom ", "")}
          </button>
        ))}
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {fieldsFor[kind].map((f) => (
          <label key={f.key} className="block">
            <span className="mb-1.5 block text-sm font-bold text-slate-700">{f.label}</span>
            <input className={inputCls} value={form[f.key] ?? ""} aria-label={f.label}
              onChange={(e) => setForm({ ...form, [f.key]: e.target.value })} />
          </label>
        ))}
        {kind === "products" && (
          <label className="block">
            <span className="mb-1.5 block text-sm font-bold text-slate-700">{zh ? "产品分类" : "Category"}</span>
            <select className={inputCls} value={form.category ?? "catCommercial"}
              aria-label={zh ? "产品分类" : "Category"}
              onChange={(e) => setForm({ ...form, category: e.target.value })}>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{STRINGS[zh ? "zh-Hans" : "en"][c]}</option>
              ))}
            </select>
          </label>
        )}
        <label className="block">
          <span className="mb-1.5 block text-sm font-bold text-slate-700">{zh ? "图片（可选）" : "Image (optional)"}</span>
          <input type="file" accept="image/*" className={inputCls}
            aria-label={zh ? "条目图片" : "Item image"}
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) void fileToDataUrl(file).then((dataUrl) => setForm((prev) => ({ ...prev, image: dataUrl })));
            }} />
        </label>
      </div>
      {form.image && <img src={form.image} alt="" className="mt-3 h-28 rounded-lg object-cover" />}
      {error && <p role="alert" className="mt-3 text-sm font-semibold text-red-700">{error}</p>}
      <button type="button" className={`${primaryCls} mt-4`} onClick={add}>
        {zh ? "添加条目" : "Add item"}
      </button>

      {lists.filter((l) => l.labels.length > 0).map((l) => (
        <div key={l.key} className="mt-6">
          <h4 className="text-sm font-bold">{l.title}</h4>
          <ul className="mt-2 space-y-2">
            {l.labels.map((label, i) => (
              <li key={`${label}-${i}`} className="flex items-center gap-3 text-sm">
                <span className="min-w-40 flex-1 font-semibold">{label}</span>
                <button type="button" className={btnCls} onClick={() => remove(l.key, i)}>
                  {zh ? "删除" : "Delete"}
                </button>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
