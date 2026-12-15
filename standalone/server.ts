/**
 * Standalone deployment server for the Universal Aerial Power website.
 *
 * One zero-dependency Bun process serves everything on your own server:
 *   - the prebuilt front end (client/dist) at http://your-site/
 *   - the admin area at the real path http://your-site/admin
 *   - the inquiry / article API the front end calls (POST /actions)
 *   - real crawlable page paths (/about, /products, /product/<id>,
 *     /scenario/<key>, /article/<id>, ...) with per-page title,
 *     description, canonical, hreflang and JSON-LD injected into the
 *     HTML server-side, so Google and share crawlers see the right
 *     page without executing JavaScript (legacy #/ hash links are
 *     upgraded to real paths by the client),
 *   - /robots.txt as plain text (allow crawling, keep /admin and
 *     /actions out of search indexes, point at the sitemap),
 *     /sitemap.xml (all pages + products + published articles),
 *     /favicon.png + /favicon.ico (the logo bird), and
 *     /og-image.jpg (the og:image / twitter:image share preview)
 *
 * Admin access is protected by a username + password taken from the
 * environment and a signed HttpOnly session cookie. Every admin action
 * (reading inquiries, changing their status, publishing articles, ...)
 * is rejected with 401 until the visitor has logged in at /admin.
 * Public actions (submitting an inquiry, reading published articles)
 * stay open, exactly as on the Muse-hosted site.
 *
 * Run:
 *   ADMIN_USERNAME=admin ADMIN_PASSWORD='a-strong-password' \
 *   ADMIN_SESSION_SECRET='a-long-random-string' \
 *   bun standalone/server.ts
 *
 * Environment:
 *   ADMIN_USERNAME        admin account name (required for login)
 *   ADMIN_PASSWORD        admin password (required for login)
 *   ADMIN_SESSION_SECRET  signs session cookies; set a long random value
 *                         in production (falls back to a value derived
 *                         from the credentials, so changing the password
 *                         also invalidates old sessions)
 *   PORT                  listen port (default 3000)
 *   HOST                  listen host (default 0.0.0.0)
 *   DATABASE_PATH         SQLite file (default ./data/site.db)
 *   STATIC_DIR            built front end (default ./client/dist)
 *   COOKIE_SECURE         "1" to always mark the session cookie Secure
 *                         (auto-enabled behind HTTPS / x-forwarded-proto)
 */
import { Database } from "bun:sqlite";
import { createHmac, createHash, timingSafeEqual } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, statSync } from "node:fs";
import { dirname, extname, join, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const PORT = Number(process.env.PORT || 3000);
const HOST = process.env.HOST || "0.0.0.0";
const STATIC_DIR = resolve(ROOT, process.env.STATIC_DIR || "client/dist");
const DATABASE_PATH = resolve(ROOT, process.env.DATABASE_PATH || "data/site.db");
const ADMIN_USERNAME = process.env.ADMIN_USERNAME || "";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "";
const LOGIN_CONFIGURED = ADMIN_USERNAME.length > 0 && ADMIN_PASSWORD.length > 0;
const SESSION_COOKIE = "uap_admin_session";
const SESSION_MAX_AGE_SECONDS = 7 * 24 * 60 * 60;
const SESSION_SECRET =
  process.env.ADMIN_SESSION_SECRET ||
  createHash("sha256").update(`uap-admin:${ADMIN_USERNAME}:${ADMIN_PASSWORD}`).digest("hex");

/* ------------------------------------------------------------------ */
/* Database (same tables as drizzle/ migrations)                       */
/* ------------------------------------------------------------------ */
mkdirSync(dirname(DATABASE_PATH), { recursive: true });
const db = new Database(DATABASE_PATH);
db.exec(`
  PRAGMA journal_mode = WAL;
  CREATE TABLE IF NOT EXISTS inquiries (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    company TEXT NOT NULL DEFAULT '',
    country TEXT NOT NULL DEFAULT '',
    application TEXT NOT NULL DEFAULT '',
    voltage_capacity TEXT NOT NULL DEFAULT '',
    quantity TEXT NOT NULL DEFAULT '',
    message TEXT NOT NULL DEFAULT '',
    locale TEXT NOT NULL DEFAULT 'en',
    status TEXT NOT NULL DEFAULT 'new',
    created_at INTEGER NOT NULL
  );
  CREATE TABLE IF NOT EXISTS site_content (
    id INTEGER PRIMARY KEY,
    doc TEXT NOT NULL DEFAULT '{}',
    updated_at INTEGER NOT NULL
  );
  CREATE TABLE IF NOT EXISTS oss_config (
    id INTEGER PRIMARY KEY,
    endpoint TEXT NOT NULL DEFAULT '',
    bucket TEXT NOT NULL DEFAULT '',
    access_key_id TEXT NOT NULL DEFAULT '',
    access_key_secret TEXT NOT NULL DEFAULT '',
    public_domain TEXT NOT NULL DEFAULT '',
    prefix TEXT NOT NULL DEFAULT 'site-images',
    updated_at INTEGER NOT NULL
  );
  CREATE TABLE IF NOT EXISTS articles (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    excerpt TEXT NOT NULL DEFAULT '',
    body TEXT NOT NULL DEFAULT '',
    language TEXT NOT NULL DEFAULT 'en',
    category TEXT NOT NULL DEFAULT 'Company News',
    published INTEGER NOT NULL DEFAULT 1,
    created_at INTEGER NOT NULL,
    updated_at INTEGER NOT NULL
  );
`);

type InquiryRow = {
  id: number; name: string; email: string; company: string; country: string;
  application: string; voltage_capacity: string; quantity: string;
  message: string; locale: string; status: string; created_at: number;
};
type ArticleRow = {
  id: number; title: string; excerpt: string; body: string; language: string;
  category: string; published: number; created_at: number; updated_at: number;
};
const toInquiry = (r: InquiryRow) => ({
  id: r.id, name: r.name, email: r.email, company: r.company, country: r.country,
  application: r.application, voltageCapacity: r.voltage_capacity,
  quantity: r.quantity, message: r.message, locale: r.locale, status: r.status,
  createdAt: new Date(r.created_at).toISOString(),
});
const toArticle = (r: ArticleRow) => ({
  id: r.id, title: r.title, excerpt: r.excerpt, body: r.body,
  language: r.language, category: r.category, published: r.published === 1,
  createdAt: new Date(r.created_at).toISOString(),
  updatedAt: new Date(r.updated_at).toISOString(),
});

/* ------------------------------------------------------------------ */
/* Validation (mirrors the Zod schemas in server/src/actions.ts)       */
/* ------------------------------------------------------------------ */
const LANGUAGES = new Set([
  "en", "zh-Hans", "zh-Hant", "es", "hi", "ar", "fr", "pt", "ru", "ja",
  "de", "ko", "it", "tr", "id", "vi", "th", "pl", "nl", "ur", "bn", "fa",
  "uk", "ms", "fil",
]);
const STATUSES = new Set(["new", "read", "replied", "archived"]);

class HttpError extends Error {
  constructor(public status: number, message: string) { super(message); }
}
const bad = (message: string) => new HttpError(400, message);

function str(args: Record<string, unknown>, key: string, max: number, fallback = ""): string {
  const value = args[key] === undefined ? fallback : args[key];
  if (typeof value !== "string") throw bad(`字段 ${key} 格式不正确。`);
  const trimmed = value.trim();
  if (trimmed.length > max) throw bad(`字段 ${key} 过长。`);
  return trimmed;
}
function requiredStr(args: Record<string, unknown>, key: string, max: number): string {
  const value = str(args, key, max);
  if (!value) throw bad(`字段 ${key} 为必填项。`);
  return value;
}
function limitArg(args: Record<string, unknown>, fallback: number, max: number): number {
  const value = args.limit === undefined ? fallback : args.limit;
  if (typeof value !== "number" || !Number.isInteger(value) || value <= 0 || value > max) {
    throw bad("limit 参数不正确。");
  }
  return value;
}
function idArg(args: Record<string, unknown>): number {
  const value = args.id;
  if (typeof value !== "number" || !Number.isInteger(value) || value <= 0) {
    throw bad("id 参数不正确。");
  }
  return value;
}

/* ------------------------------------------------------------------ */
/* Admin session cookie (HMAC-signed, HttpOnly)                        */
/* ------------------------------------------------------------------ */
const b64url = (input: string | Buffer) =>
  Buffer.from(input).toString("base64url");

function signSession(username: string): string {
  const payload = b64url(JSON.stringify({
    sub: username,
    exp: Math.floor(Date.now() / 1000) + SESSION_MAX_AGE_SECONDS,
  }));
  const signature = createHmac("sha256", SESSION_SECRET).update(payload).digest("base64url");
  return `${payload}.${signature}`;
}

function sessionUsername(req: Request): string | null {
  if (!LOGIN_CONFIGURED) return null;
  const cookie = req.headers.get("cookie") || "";
  const match = cookie.split(";").map((part) => part.trim())
    .find((part) => part.startsWith(`${SESSION_COOKIE}=`));
  if (!match) return null;
  const value = decodeURIComponent(match.slice(SESSION_COOKIE.length + 1));
  const [payload, signature] = value.split(".");
  if (!payload || !signature) return null;
  const expected = createHmac("sha256", SESSION_SECRET).update(payload).digest("base64url");
  const given = Buffer.from(signature);
  const wanted = Buffer.from(expected);
  if (given.length !== wanted.length || !timingSafeEqual(given, wanted)) return null;
  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as {
      sub?: unknown; exp?: unknown;
    };
    if (data.sub !== ADMIN_USERNAME) return null;
    if (typeof data.exp !== "number" || data.exp < Math.floor(Date.now() / 1000)) return null;
    return ADMIN_USERNAME;
  } catch {
    return null;
  }
}

function cookieHeader(req: Request, value: string, maxAge: number): string {
  const proto = (req.headers.get("x-forwarded-proto") || "").split(",")[0]?.trim();
  const secure = process.env.COOKIE_SECURE === "1" || proto === "https" ||
    new URL(req.url).protocol === "https:";
  return [
    `${SESSION_COOKIE}=${encodeURIComponent(value)}`,
    "Path=/", "HttpOnly", "SameSite=Lax", `Max-Age=${maxAge}`,
    ...(secure ? ["Secure"] : []),
  ].join("; ");
}

/** Constant-time credential check (hash both sides to equal length). */
function credentialsMatch(username: string, password: string): boolean {
  if (!LOGIN_CONFIGURED) return false;
  const digest = (v: string) => createHash("sha256").update(v).digest();
  const userOk = timingSafeEqual(digest(username), digest(ADMIN_USERNAME));
  const passOk = timingSafeEqual(digest(password), digest(ADMIN_PASSWORD));
  return userOk && passOk;
}

/* Login throttling: 10 failures per IP per 15 minutes. */
const loginFailures = new Map<string, { count: number; firstAt: number }>();
function loginThrottled(ip: string): boolean {
  const entry = loginFailures.get(ip);
  if (!entry) return false;
  if (Date.now() - entry.firstAt > 15 * 60 * 1000) {
    loginFailures.delete(ip);
    return false;
  }
  return entry.count >= 10;
}
function recordLoginFailure(ip: string) {
  const entry = loginFailures.get(ip);
  if (!entry || Date.now() - entry.firstAt > 15 * 60 * 1000) {
    loginFailures.set(ip, { count: 1, firstAt: Date.now() });
  } else {
    entry.count += 1;
  }
}

/* ------------------------------------------------------------------ */
/* Actions                                                             */
/* ------------------------------------------------------------------ */
const ADMIN_ACTIONS = new Set([
  "listInquiries", "updateInquiryStatus", "deleteInquiry",
  "listAllArticles", "saveArticle", "deleteArticle", "saveSiteContent",
  "getOssConfig", "saveOssConfig", "uploadImageToOss",
]);

type OssRow = {
  endpoint: string; bucket: string; access_key_id: string;
  access_key_secret: string; public_domain: string; prefix: string;
  updated_at: number;
};
const ossRow = () => db.query<OssRow, []>("SELECT * FROM oss_config WHERE id = 1").get();

type ActionResult = { data: unknown; setCookie?: string };

async function runAction(
  action: string,
  args: Record<string, unknown>,
  req: Request,
  clientIp: string,
): Promise<ActionResult> {
  switch (action) {
    case "adminSession": {
      const user = sessionUsername(req);
      return {
        data: user
          ? { authenticated: true, mode: "password", passwordLoginConfigured: true }
          : { authenticated: false, mode: "none", passwordLoginConfigured: LOGIN_CONFIGURED },
      };
    }
    case "adminLogin": {
      if (!LOGIN_CONFIGURED) {
        throw new HttpError(503, "后台登录尚未配置，请先设置 ADMIN_USERNAME 与 ADMIN_PASSWORD。");
      }
      if (loginThrottled(clientIp)) {
        throw new HttpError(429, "登录失败次数过多，请 15 分钟后再试。");
      }
      const username = requiredStr(args, "username", 120);
      const password = typeof args.password === "string" ? args.password : "";
      if (!password || password.length > 256) throw bad("请输入密码。");
      if (!credentialsMatch(username, password)) {
        recordLoginFailure(clientIp);
        throw new HttpError(401, "账号或密码不正确。");
      }
      loginFailures.delete(clientIp);
      return {
        data: { authenticated: true, mode: "password", passwordLoginConfigured: true },
        setCookie: cookieHeader(req, signSession(username), SESSION_MAX_AGE_SECONDS),
      };
    }
    case "adminLogout":
      return { data: { ok: true }, setCookie: cookieHeader(req, "", 0) };

    case "submitInquiry": {
      // Honeypot: bots that fill the hidden field get a success-shaped
      // response, but nothing is stored.
      if (str(args, "website", 200)) return { data: { id: 0 } };
      const name = requiredStr(args, "name", 120);
      const email = requiredStr(args, "email", 200).toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw bad("邮箱格式不正确。");
      const country = requiredStr(args, "country", 120);
      const company = str(args, "company", 200);
      const application = str(args, "application", 200);
      const voltageCapacity = str(args, "voltageCapacity", 200);
      const quantity = str(args, "quantity", 120);
      const message = str(args, "message", 4000);
      const locale = str(args, "locale", 20, "en") || "en";
      if (!LANGUAGES.has(locale)) throw bad("语言参数不正确。");
      if (!message && !voltageCapacity) {
        throw bad("Please include a message or voltage / capacity requirement.");
      }
      const row = db.query<{ id: number }, [string, string, string, string, string, string, string, string, string, number]>(
        `INSERT INTO inquiries
           (name, email, company, country, application, voltage_capacity, quantity, message, locale, status, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'new', ?) RETURNING id`,
      ).get(name, email, company, country, application, voltageCapacity, quantity, message, locale, Date.now());
      if (!row) throw new HttpError(500, "Could not save your message. Please try again.");
      return { data: { id: row.id } };
    }

    case "listArticles": {
      const rows = db.query<ArticleRow, [number]>(
        "SELECT * FROM articles WHERE published = 1 ORDER BY id DESC LIMIT ?",
      ).all(limitArg(args, 60, 200));
      return { data: { articles: rows.map(toArticle) } };
    }

    case "getSiteContent": {
      const row = db.query<{ doc: string; updated_at: number }, []>(
        "SELECT doc, updated_at FROM site_content WHERE id = 1",
      ).get();
      return { data: { doc: row?.doc ?? "{}", updatedAt: row ? new Date(row.updated_at).toISOString() : null } };
    }

    /* ---- admin only (session checked by the caller) ---- */
    case "saveSiteContent": {
      const doc = typeof args.doc === "string" ? args.doc : "";
      if (!doc || doc.length > 12000000) throw bad("内容数据过大或为空，未保存。");
      let parsed: unknown;
      try { parsed = JSON.parse(doc); } catch { throw bad("内容数据格式不正确，未保存。"); }
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
        throw bad("内容数据格式不正确，未保存。");
      }
      const now = Date.now();
      db.query(
        `INSERT INTO site_content (id, doc, updated_at) VALUES (1, ?, ?)
         ON CONFLICT(id) DO UPDATE SET doc = excluded.doc, updated_at = excluded.updated_at`,
      ).run(doc, now);
      return { data: { ok: true, updatedAt: new Date(now).toISOString() } };
    }
    case "getOssConfig": {
      const row = ossRow();
      return {
        data: {
          configured: Boolean(row?.endpoint && row?.bucket && row?.access_key_id && row?.access_key_secret),
          endpoint: row?.endpoint ?? "",
          bucket: row?.bucket ?? "",
          accessKeyId: row?.access_key_id ?? "",
          hasSecret: Boolean(row?.access_key_secret),
          publicDomain: row?.public_domain ?? "",
          prefix: row?.prefix ?? "site-images",
          updatedAt: row ? new Date(row.updated_at).toISOString() : null,
        },
      };
    }
    case "saveOssConfig": {
      const secret = (typeof args.accessKeySecret === "string" ? args.accessKeySecret.trim() : "")
        || ossRow()?.access_key_secret || "";
      const values = {
        endpoint: str(args, "endpoint", 200).replace(/^https?:\/\//i, "").replace(/\/+$/, ""),
        bucket: str(args, "bucket", 120),
        accessKeyId: str(args, "accessKeyId", 200),
        publicDomain: str(args, "publicDomain", 300).replace(/\/+$/, ""),
        prefix: str(args, "prefix", 120, "site-images").replace(/^\/+|\/+$/g, "") || "site-images",
      };
      db.query(
        `INSERT INTO oss_config (id, endpoint, bucket, access_key_id, access_key_secret, public_domain, prefix, updated_at)
         VALUES (1, ?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT(id) DO UPDATE SET endpoint = excluded.endpoint, bucket = excluded.bucket,
           access_key_id = excluded.access_key_id, access_key_secret = excluded.access_key_secret,
           public_domain = excluded.public_domain, prefix = excluded.prefix, updated_at = excluded.updated_at`,
      ).run(values.endpoint, values.bucket, values.accessKeyId, secret,
        values.publicDomain, values.prefix, Date.now());
      return {
        data: {
          ok: true,
          configured: Boolean(values.endpoint && values.bucket && values.accessKeyId && secret),
        },
      };
    }
    case "uploadImageToOss": {
      const cfg = ossRow();
      if (!cfg?.endpoint || !cfg.bucket || !cfg.access_key_id || !cfg.access_key_secret) {
        throw bad("OSS 尚未配置完整，请先在后台「图片存储 OSS」里填写 endpoint、bucket 与密钥。");
      }
      const slot = requiredStr(args, "slot", 120);
      const dataUrl = typeof args.dataUrl === "string" ? args.dataUrl : "";
      if (!dataUrl || dataUrl.length > 12000000) throw bad("图片数据过大或为空。");
      const match = dataUrl.match(/^data:(image\/(?:jpeg|png|webp|gif));base64,([A-Za-z0-9+/=]+)$/);
      if (!match) throw bad("图片格式不支持，请上传 JPG / PNG / WebP / GIF。");
      const contentType = match[1] ?? "image/jpeg";
      const ext = contentType === "image/png" ? "png" : contentType === "image/webp" ? "webp" : contentType === "image/gif" ? "gif" : "jpg";
      const bytes = Buffer.from(match[2] ?? "", "base64");
      if (bytes.length === 0 || bytes.length > 8_000_000) throw bad("图片大小不合适（需小于 8 MB）。");
      const safeSlot = slot.toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/^-+|-+$/g, "") || "image";
      const key = `${cfg.prefix}/${safeSlot}-${Date.now()}.${ext}`;
      const date = new Date().toUTCString();
      const stringToSign = `PUT\n\n${contentType}\n${date}\n/${cfg.bucket}/${key}`;
      const cryptoKey = await crypto.subtle.importKey(
        "raw", new TextEncoder().encode(cfg.access_key_secret),
        { name: "HMAC", hash: "SHA-1" }, false, ["sign"],
      );
      const signature = await crypto.subtle.sign("HMAC", cryptoKey, new TextEncoder().encode(stringToSign));
      const authorization = `OSS ${cfg.access_key_id}:${Buffer.from(signature).toString("base64")}`;
      const host = `${cfg.bucket}.${cfg.endpoint}`;
      const res = await fetch(`https://${host}/${key.split("/").map(encodeURIComponent).join("/")}`, {
        method: "PUT",
        headers: { Authorization: authorization, Date: date, "Content-Type": contentType },
        body: bytes,
      });
      if (!res.ok) {
        const detail = (await res.text()).slice(0, 300);
        throw new HttpError(502, `OSS 上传失败（HTTP ${res.status}）。请检查 endpoint、bucket 与密钥权限。${detail ? ` ${detail}` : ""}`);
      }
      const base = cfg.public_domain
        ? (/^https?:\/\//i.test(cfg.public_domain) ? cfg.public_domain : `https://${cfg.public_domain}`)
        : `https://${host}`;
      return { data: { url: `${base}/${key}`, key } };
    }
    case "listInquiries": {
      const rows = db.query<InquiryRow, [number]>(
        "SELECT * FROM inquiries ORDER BY id DESC LIMIT ?",
      ).all(limitArg(args, 200, 500));
      return { data: { inquiries: rows.map(toInquiry) } };
    }
    case "updateInquiryStatus": {
      const status = str(args, "status", 20);
      if (!STATUSES.has(status)) throw bad("状态参数不正确。");
      db.query("UPDATE inquiries SET status = ? WHERE id = ?").run(status, idArg(args));
      return { data: { ok: true } };
    }
    case "deleteInquiry":
      db.query("DELETE FROM inquiries WHERE id = ?").run(idArg(args));
      return { data: { ok: true } };
    case "listAllArticles": {
      const rows = db.query<ArticleRow, [number]>(
        "SELECT * FROM articles ORDER BY id DESC LIMIT ?",
      ).all(limitArg(args, 200, 500));
      return { data: { articles: rows.map(toArticle) } };
    }
    case "saveArticle": {
      const title = requiredStr(args, "title", 300);
      const excerpt = str(args, "excerpt", 600);
      const body = typeof args.body === "string" ? args.body : "";
      if (body.length > 50000) throw bad("正文过长。");
      const language = str(args, "language", 20, "en") || "en";
      if (!LANGUAGES.has(language)) throw bad("语言参数不正确。");
      const category = str(args, "category", 80, "Company News") || "Company News";
      const published = args.published === undefined ? true : args.published === true;
      const now = Date.now();
      if (args.id !== undefined) {
        const id = idArg(args);
        db.query(
          `UPDATE articles SET title = ?, excerpt = ?, body = ?, language = ?,
             category = ?, published = ?, updated_at = ? WHERE id = ?`,
        ).run(title, excerpt, body, language, category, published ? 1 : 0, now, id);
        return { data: { id } };
      }
      const row = db.query<{ id: number }, [string, string, string, string, string, number, number, number]>(
        `INSERT INTO articles (title, excerpt, body, language, category, published, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?) RETURNING id`,
      ).get(title, excerpt, body, language, category, published ? 1 : 0, now, now);
      if (!row) throw new HttpError(500, "Could not save the article.");
      return { data: { id: row.id } };
    }
    case "deleteArticle":
      db.query("DELETE FROM articles WHERE id = ?").run(idArg(args));
      return { data: { ok: true } };

    default:
      throw new HttpError(404, `未知接口：${action}`);
  }
}

/* ------------------------------------------------------------------ */
/* HTTP layer                                                          */
/* ------------------------------------------------------------------ */
const json = (body: unknown, status = 200, extraHeaders: Record<string, string> = {}) =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "x-content-type-options": "nosniff",
      "referrer-policy": "strict-origin-when-cross-origin",
      ...extraHeaders,
    },
  });

const MIME: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg",
  ".webp": "image/webp", ".gif": "image/gif", ".svg": "image/svg+xml",
  ".ico": "image/x-icon", ".woff": "font/woff", ".woff2": "font/woff2",
  ".txt": "text/plain; charset=utf-8", ".xml": "application/xml",
};

/* ------------------------------------------------------------------ */
/* SEO: per-route meta injection + dynamic sitemap                     */
/*                                                                     */
/* Google indexes real paths, not hash fragments, so every page is     */
/* served at its own URL with its own title / description / canonical  */
/* / hreflang alternates / JSON-LD written into the HTML here. The     */
/* client (client/src/seo.ts) applies the same data after navigation   */
/* and for the 23 languages beyond English/Chinese. Product names and  */
/* taglines below mirror client/src/content.ts — update both together. */
/* ------------------------------------------------------------------ */
const SITE_ORIGIN = "https://universalah.com";
const SEO_LANGS = [
  "en", "zh-Hans", "zh-Hant", "es", "hi", "ar", "fr", "pt", "ru", "ja",
  "de", "ko", "it", "tr", "id", "vi", "th", "pl", "nl", "ur", "bn", "fa",
  "uk", "ms", "fil",
];
type SeoMeta = { title: string; titleZh: string; description: string; descriptionZh: string; ogType?: string };
const PAGE_SEO: Record<string, SeoMeta> = {
  "/": {
    title: "Lithium Battery PACK & Energy Storage Manufacturer | Universal Aerial Power",
    titleZh: "万航益电｜锂电池 PACK 与储能系统制造商",
    description: "Universal Aerial Power manufactures custom lithium battery packs and energy storage systems for vehicle, industrial and renewable energy applications. IATF 16949 certified, 400 packs/day.",
    descriptionZh: "万航益电专注定制锂电池 PACK 与储能系统，服务车辆、工业与可再生能源应用。",
  },
  "/about": {
    title: "About Us – Battery PACK Manufacturer in Anhui, China | Universal Aerial Power",
    titleZh: "关于万航益电｜安徽锂电池 PACK 制造商",
    description: "Learn about Universal Aerial Power, our battery engineering capabilities, manufacturing facilities, quality systems and certifications.",
    descriptionZh: "了解万航益电的电池工程能力、制造设施、质量体系与资质认证。",
  },
  "/products": {
    title: "Custom Lithium Battery Packs & Energy Storage Products | Universal Aerial Power",
    titleZh: "锂电池 PACK 与储能产品中心｜万航益电",
    description: "Explore custom lithium battery packs, energy storage cabinets and battery solutions from Universal Aerial Power.",
    descriptionZh: "浏览万航益电定制锂电池 PACK、储能柜与电池解决方案。",
  },
  "/solutions": {
    title: "Battery & Energy Storage Solutions by Application | Universal Aerial Power",
    titleZh: "电池与储能解决方案｜万航益电",
    description: "Discover battery and energy storage solutions for commercial and industrial storage, solar charging, vehicle and off-grid applications.",
    descriptionZh: "了解面向工商业储能、光储充、车辆与离网应用的电池与储能解决方案。",
  },
  "/manufacturing": {
    title: "Battery PACK Manufacturing, Testing & Quality | Universal Aerial Power",
    titleZh: "制造能力与质量｜万航益电电池 PACK 工厂",
    description: "Explore Universal Aerial Power manufacturing processes, testing capabilities, quality control and battery production facilities.",
    descriptionZh: "了解万航益电制造工艺、测试能力、质量控制与电池生产设施。",
  },
  "/empowerment": {
    title: "Build Your Own Lithium Battery Factory & Local Brand | Universal Aerial Power",
    titleZh: "技术赋能｜自建锂电池工厂与本土品牌｜万航益电",
    description: "Technology empowerment — build your own local lithium battery brand: turnkey PACK factory EPC, localized R&D and supply-chain support from Universal Aerial Power.",
    descriptionZh: "技术赋能：打造本土锂电品牌，万航益电提供产线 EPC 交付、本地化研发与供应链支持，赋能当地企业自建工厂。",
  },
  "/cases": {
    title: "Energy Storage Project Cases & Deployments | Universal Aerial Power",
    titleZh: "储能项目案例｜万航益电",
    description: "Review energy storage and battery application projects delivered by Universal Aerial Power.",
    descriptionZh: "查看万航益电已交付的储能与电池应用项目。",
  },
  "/resources": {
    title: "Battery News & Technical Resources | Universal Aerial Power",
    titleZh: "资源中心｜万航益电新闻与技术动态",
    description: "Read company news and technical insights from Universal Aerial Power.",
    descriptionZh: "阅读万航益电公司新闻与技术动态。",
  },
  "/contact": {
    title: "Contact Us – Get a Battery Pack Quote | Universal Aerial Power",
    titleZh: "联系我们｜获取电池 PACK 报价｜万航益电",
    description: "Contact Universal Aerial Power for custom battery pack engineering, energy storage solutions and project quotations.",
    descriptionZh: "联系万航益电，获取定制电池 PACK 工程、储能方案与项目报价。",
  },
  "/scenario/vehicle": {
    title: "Vehicle Power Battery Systems | Universal Aerial Power",
    titleZh: "车用动力电池系统 | Universal Aerial Power",
    description: "Vehicle LFP battery packs designed around your platform, operating conditions and integration requirements.",
    descriptionZh: "围绕整车平台、运行工况与集成要求，提供车用磷酸铁锂电池 PACK 方案。",
  },
  "/scenario/commercial": {
    title: "Storage solutions built for demanding sites | Universal Aerial Power",
    titleZh: "面向复杂工商业场景的储能方案 | Universal Aerial Power",
    description: "Liquid-cooled storage systems and integrated battery solutions for commercial and industrial projects.",
    descriptionZh: "液冷储能系统及面向工商业项目的电池系统方案。",
  },
  "/scenario/residential": {
    title: "Reliable energy storage for the home | Universal Aerial Power",
    titleZh: "为家庭能源提供可靠储备 | Universal Aerial Power",
    description: "Wall-mounted and floor-standing battery systems for residential solar and backup power.",
    descriptionZh: "壁挂与落地户用储能产品，适配户用光伏与家庭备电场景。",
  },
  "/scenario/portable": {
    title: "Portable Energy Storage, Power Anywhere | Universal Aerial Power",
    titleZh: "便携式储能，电力随行 | Universal Aerial Power",
    description: "1 / 2 / 4.5 kWh all-in-one portable power stations — grab the handle or pull the trolley, plug in and go.",
    descriptionZh: "1 / 2 / 4.5 度电户外移动电源一体机——拎起把手或拉起拉杆，插上电就出发。",
  },
};
/** id -> [name, nameZh, tagline, taglineZh, headline]; mirrors content.ts PRODUCTS. */
const PRODUCT_SEO: Record<string, [string, string, string, string, string]> = {
  "vehicle-lfp-pack": ["Passenger & Commercial Vehicle LFP PACK", "乘用/商用车 LFP PACK", "LFP power packs for passenger and commercial vehicles, with heating film and IP67 sealing across the range.", "乘用与商用车磷酸铁锂动力 PACK，全系带加热膜、IP67 防护。", "76.8–332.8 V · 8–34.6 kWh"],
  "parking-start-battery": ["Parking & Starting Battery", "顶流器 / 驻启电池", "24 V and 36 V parking and starting batteries for trucks and special vehicles.", "货车与特种车辆用 24 V、36 V 驻启电池系列。", "25.6–38.4 V · 3.6–7.168 kWh"],
  "laser-mower-battery": ["Laser Mower Battery", "激光割草机电池", "High-voltage prismatic LFP pack for laser-guided mowing equipment.", "激光割草机用高压方形磷酸铁锂电池包。", "320 V · 9.81 kWh"],
  "autonomous-tractor-battery": ["Autonomous Electric Tractor Battery", "无人电动拖拉机电池", "537.6 V prismatic LFP system for autonomous electric tractors, scalable from 123 kWh to 369 kWh.", "无人电动拖拉机 537.6 V 方形磷酸铁锂系统，电量 123–369 kWh 可扩展。", "537.6 V · 123–369 kWh"],
  "ess-261-liquid-cooled": ["261 kWh Liquid-Cooled C&I Storage System", "261 kWh 工商储分布式液冷储能系统", "Distributed liquid-cooled storage cabinet for commercial and industrial peak shaving, demand response and backup.", "工商储分布式液冷储能柜，用于削峰填谷、需求响应与应急供电。", "261 kWh · 125 kW AC"],
  "pv-storage-charging-unit": ["206 / 209 kWh PV-Storage-Charging Unit", "206 / 209 kWh 光储充一体机", "Integrated photovoltaic, storage and charging unit for charging stations and microgrids.", "光伏、储能与充电一体化设备，适用于充电站与微电网。", "665.6 V · 314 Ah · 209 kWh"],
  "diesel-storage-system": ["76.8 / 153.6 kWh Diesel-Storage System", "76.8 / 153.6 kWh 柴储系统", "Air-cooled storage paired with diesel generation for resilient site power.", "与柴油发电配套的风冷储能系统，保障站点供电可靠性。", "768 V · 200 Ah · 153.6 kWh"],
  "residential-storage": ["Residential Storage 5 / 10 / 16 kWh", "户用储能 5 / 10 / 16 kWh", "Wall-mount and floor-standing home storage for rooftop PV, backup power and peak-valley arbitrage.", "壁挂与落地式户用储能，配户用光伏、家庭备电与峰谷套利。", "51.2 V · 5.12–16.076 kWh"],
  "home-5kwh-all-in-one": ["WH-5 kWh · 3 kW All-in-One Home Storage", "WH-5 kWh · 3 kW 家储一体机", "Battery and PCS inverter in one unit — no separate inverter to wire up, and packs stack up to 16 high as your home needs more.", "电池与 PCS 逆变器合为一体，无需另配逆变器接线；电池包最多堆叠 16 个，容量随需扩展。", "51.2 V · 5.12 kWh · 3 kW"],
  "mobile-construction-storage": ["6 kW Construction-Site Mobile Storage", "6 kW 工地移动储能", "Mobile site power with PV input, AC sockets and grid charging for construction and field work.", "工地移动电源，支持光伏接入、交流插座输出与市电直充。", "51.2 V · 206 Ah · 11.776 kWh"],
  "base-station-backup": ["Base-Station Backup Power", "基站应急电源", "51.2 V backup battery for telecom base stations, with RS485 communication and parallel operation.", "通信基站 51.2 V 应急备电，RS485 通讯、支持并机。", "51.2 V · 100 Ah · 5.12 kWh"],
  "portable-1kwh": ["1 kWh Portable Power Station", "1 kWh 户外移动电源一体机", "Grab the handle and go: 1 kWh of AC and USB power for camping, fishing, livestreaming and backup at home.", "拎起把手就出发：1 度电，交流与 USB 供电，露营、钓鱼、直播与家庭备电都方便。", "1.0048 kWh · 550 W AC"],
  "portable-2kwh": ["2 kWh Portable Power Station", "2 kWh 户外移动电源一体机", "Double the energy, same grab-and-go ease: 2 kWh and 1000 W AC for market stalls, photo shoots, sites and weekend trips.", "电量翻倍，依然拎起就走：2 度电、1000 W 交流输出，摆摊、拍摄、工地与周末出游都够用。", "2.0096 kWh · 1000 W AC"],
  "portable-45kwh": ["4.5 kWh Trolley Portable Power Station", "4.5 kWh 拉杆户外移动电源一体机", "4.5 kWh on wheels: pull it like a suitcase, then power a whole camp, stall or work crew for hours.", "4.5 度电装上轮子：像拉杆箱一样拖着走，一台带起整个营地、摊位或施工班组。", "4.5 kWh · 1000 W AC"],
  "ess-522-liquid-cooled": ["522 kWh Liquid-Cooled C&I Storage System", "522 kWh 工商储液冷储能系统", "522.496 kWh and 250 kW in one liquid-cooled cabinet, with two-level BMS, fire protection and grid-connected / islanded switching for peak shaving.", "522.496 kWh、250 kW 液冷一体柜，二级 BMS、消防防护与并离网切换，削峰填谷。", "832 V · 522.496 kWh · 250 kW"],
};
const escHtml = (v: string) =>
  v.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const canonicalFor = (path: string, lang: string) =>
  `${SITE_ORIGIN}${path}${lang === "en" ? "" : `?lang=${lang}`}`;

/** Resolve a request path to its SEO meta; null = unknown route (404). */
function seoForPath(pathname: string): { meta: SeoMeta; jsonLd: Record<string, unknown>[] } | null {
  const page = PAGE_SEO[pathname];
  if (page) {
    const crumbs = pathname === "/"
      ? [{ name: "Home", path: "/" }]
      : [{ name: "Home", path: "/" }, { name: page.title.split("|")[0]?.trim() ?? pathname, path: pathname }];
    const jsonLd: Record<string, unknown>[] = [
      {
        "@context": "https://schema.org", "@type": "WebPage",
        name: page.title, description: page.description,
        url: canonicalFor(pathname, "en"), inLanguage: "en",
        isPartOf: { "@type": "WebSite", name: "Universal Aerial Power 万航益电", url: `${SITE_ORIGIN}/` },
      },
      {
        "@context": "https://schema.org", "@type": "BreadcrumbList",
        itemListElement: crumbs.map((c, i) => ({
          "@type": "ListItem", position: i + 1, name: c.name, item: canonicalFor(c.path, "en"),
        })),
      },
    ];
    if (pathname === "/products") {
      jsonLd.push({
        "@context": "https://schema.org", "@type": "ItemList", name: "Products",
        numberOfItems: Object.keys(PRODUCT_SEO).length,
        itemListElement: Object.entries(PRODUCT_SEO).map(([id, p], i) => ({
          "@type": "ListItem", position: i + 1, name: p[0], url: `${SITE_ORIGIN}/product/${id}`,
        })),
      });
    }
    return { meta: page, jsonLd };
  }
  const productMatch = pathname.match(/^\/product\/([a-z0-9-]+)$/);
  if (productMatch) {
    const product = PRODUCT_SEO[productMatch[1] ?? ""];
    if (!product) return null;
    const [name, nameZh, tagline, taglineZh, headline] = product;
    return {
      meta: {
        title: `${name} | Universal Aerial Power`,
        titleZh: `${nameZh} | Universal Aerial Power`,
        description: `${tagline} ${headline}`,
        descriptionZh: `${taglineZh} ${headline}`,
        ogType: "product",
      },
      jsonLd: [
        {
          "@context": "https://schema.org", "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_ORIGIN}/` },
            { "@type": "ListItem", position: 2, name: "Products", item: `${SITE_ORIGIN}/products` },
            { "@type": "ListItem", position: 3, name, item: `${SITE_ORIGIN}${pathname}` },
          ],
        },
        {
          "@context": "https://schema.org", "@type": "Product",
          name, description: `${tagline} ${headline}`,
          brand: { "@type": "Brand", name: "Universal Aerial Power" },
          manufacturer: { "@type": "Organization", name: "Anhui Universal Aerial Power Co., Ltd." },
          url: `${SITE_ORIGIN}${pathname}`,
          image: `${SITE_ORIGIN}/og-image.jpg`,
        },
      ],
    };
  }
  const articleMatch = pathname.match(/^\/article\/(\d+)$/);
  if (articleMatch) {
    const row = db.query<ArticleRow, [number]>(
      "SELECT * FROM articles WHERE id = ? AND published = 1",
    ).get(Number(articleMatch[1]));
    if (!row) return null;
    const description = row.excerpt || row.title;
    return {
      meta: {
        title: `${row.title} | Universal Aerial Power`,
        titleZh: `${row.title} | Universal Aerial Power`,
        description, descriptionZh: description, ogType: "article",
      },
      jsonLd: [
        {
          "@context": "https://schema.org", "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_ORIGIN}/` },
            { "@type": "ListItem", position: 2, name: "Resources", item: `${SITE_ORIGIN}/resources` },
            { "@type": "ListItem", position: 3, name: row.title, item: `${SITE_ORIGIN}${pathname}` },
          ],
        },
        {
          "@context": "https://schema.org", "@type": "Article",
          headline: row.title, description, articleSection: row.category,
          inLanguage: row.language,
          datePublished: new Date(row.created_at).toISOString(),
          dateModified: new Date(row.updated_at).toISOString(),
          mainEntityOfPage: `${SITE_ORIGIN}${pathname}`,
          author: { "@type": "Organization", name: "Anhui Universal Aerial Power Co., Ltd." },
          publisher: {
            "@type": "Organization", name: "Anhui Universal Aerial Power Co., Ltd.",
            logo: { "@type": "ImageObject", url: `${SITE_ORIGIN}/favicon.png` },
          },
          image: `${SITE_ORIGIN}/og-image.jpg`,
        },
      ],
    };
  }
  return null;
}

/** index.html with the standalone marker plus this route's SEO meta. */
function indexResponse(pathname = "/", langParam = "en"): Response {
  const indexPath = join(STATIC_DIR, "index.html");
  if (!existsSync(indexPath)) {
    return new Response(
      "Front end not built yet: client/dist/index.html is missing. " +
      "Build the client first (see README), then restart this server.",
      { status: 503, headers: { "content-type": "text/plain; charset=utf-8" } },
    );
  }
  const lang = SEO_LANGS.includes(langParam) ? langParam : "en";
  const zh = lang === "zh-Hans" || lang === "zh-Hant";
  const isAdmin = pathname === "/admin";
  const seo = isAdmin ? null : seoForPath(pathname);
  const status = isAdmin || seo ? 200 : 404; // unknown path: real 404, no soft-404
  const meta: SeoMeta = seo?.meta ?? PAGE_SEO["/"]!;
  const title = zh ? meta.titleZh : meta.title;
  const description = zh ? meta.descriptionZh : meta.description;
  const canonical = canonicalFor(seo ? pathname : "/", lang);
  const noindex = isAdmin || !seo;
  let html = readFileSync(indexPath, "utf8");
  html = html
    .replace(/<html lang="[^"]*">/, `<html lang="${escHtml(lang)}">`)
    .replace(/<title>[^<]*<\/title>/, `<title>${escHtml(title)}</title>`)
    .replace(/<meta name="description" content="[^"]*" \/>/,
      `<meta name="description" content="${escHtml(description)}" />`)
    .replace(/<meta name="robots" content="[^"]*" \/>/,
      `<meta name="robots" content="${noindex ? "noindex,nofollow" : "index,follow,max-image-preview:large,max-snippet:-1"}" />`)
    .replace(/<link rel="canonical" href="[^"]*" \/>/,
      `<link rel="canonical" href="${escHtml(canonical)}" />`)
    .replace(/\s*<link rel="alternate" hreflang="[^"]*" href="[^"]*" \/>/g, "")
    .replace(/<meta property="og:type" content="[^"]*" \/>/,
      `<meta property="og:type" content="${meta.ogType ?? "website"}" />`)
    .replace(/<meta property="og:url" content="[^"]*" \/>/,
      `<meta property="og:url" content="${escHtml(canonical)}" />`)
    .replace(/<meta property="og:title" content="[^"]*" \/>/,
      `<meta property="og:title" content="${escHtml(title)}" />`)
    .replace(/<meta property="og:description" content="[^"]*" \/>/,
      `<meta property="og:description" content="${escHtml(description)}" />`)
    .replace(/<meta name="twitter:title" content="[^"]*" \/>/,
      `<meta name="twitter:title" content="${escHtml(title)}" />`)
    .replace(/<meta name="twitter:description" content="[^"]*" \/>/,
      `<meta name="twitter:description" content="${escHtml(description)}" />`);
  const alternates = noindex ? "" : [
    ...SEO_LANGS.map((code) =>
      `    <link rel="alternate" hreflang="${code}" href="${escHtml(canonicalFor(pathname, code))}" />`),
    `    <link rel="alternate" hreflang="x-default" href="${escHtml(canonicalFor(pathname, "en"))}" />`,
  ].join("\n");
  const jsonLd = (seo?.jsonLd ?? []).map((data) =>
    `    <script type="application/ld+json" data-seo-page>${JSON.stringify(data).replace(/</g, "\\u003c")}</script>`,
  ).join("\n");
  html = html.replace(
    "</head>",
    `${alternates ? `${alternates}\n` : ""}${jsonLd ? `${jsonLd}\n` : ""}` +
    "    <script>window.__UAP_STANDALONE__=true;</script></head>",
  );
  return new Response(html, {
    status,
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "no-cache",
      "x-content-type-options": "nosniff",
      "referrer-policy": "strict-origin-when-cross-origin",
    },
  });
}

/** Dynamic sitemap: pages + products + published articles (lastmod). */
function sitemapXml(): string {
  const entries: { loc: string; changefreq: string; priority: string; lastmod?: string }[] = [
    { loc: "/", changefreq: "weekly", priority: "1.0" },
    { loc: "/about", changefreq: "monthly", priority: "0.8" },
    { loc: "/products", changefreq: "weekly", priority: "0.9" },
    { loc: "/scenario/vehicle", changefreq: "monthly", priority: "0.8" },
    { loc: "/scenario/commercial", changefreq: "monthly", priority: "0.8" },
    { loc: "/scenario/residential", changefreq: "monthly", priority: "0.8" },
    { loc: "/scenario/portable", changefreq: "monthly", priority: "0.8" },
    { loc: "/solutions", changefreq: "monthly", priority: "0.8" },
    { loc: "/manufacturing", changefreq: "monthly", priority: "0.8" },
    { loc: "/empowerment", changefreq: "monthly", priority: "0.9" },
    { loc: "/cases", changefreq: "monthly", priority: "0.7" },
    { loc: "/resources", changefreq: "weekly", priority: "0.7" },
    { loc: "/contact", changefreq: "monthly", priority: "0.8" },
    ...Object.keys(PRODUCT_SEO).map((id) => ({
      loc: `/product/${id}`, changefreq: "monthly", priority: "0.8",
    })),
  ];
  try {
    const articles = db.query<{ id: number; updated_at: number }, []>(
      "SELECT id, updated_at FROM articles WHERE published = 1 ORDER BY id DESC",
    ).all();
    for (const a of articles) {
      entries.push({
        loc: `/article/${a.id}`, changefreq: "monthly", priority: "0.6",
        lastmod: new Date(a.updated_at).toISOString().slice(0, 10),
      });
    }
  } catch { /* articles table unreadable: static entries still serve */ }
  const urls = entries.map((e) =>
    `  <url><loc>${SITE_ORIGIN}${e.loc}</loc>` +
    (e.lastmod ? `<lastmod>${e.lastmod}</lastmod>` : "") +
    `<changefreq>${e.changefreq}</changefreq><priority>${e.priority}</priority></url>`,
  ).join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

/** Root files (favicon, og-image) from client/public, used only as a
 *  fallback when the built copy in client/dist is missing. Whitelisted
 *  names only. */
function publicFileResponse(pathname: string): Response | null {
  const name = pathname.slice(1);
  if (name !== "favicon.png" && name !== "favicon.ico" && name !== "og-image.jpg") return null;
  const filePath = join(ROOT, "client", "public", name);
  if (!existsSync(filePath)) return null;
  const type = MIME[extname(filePath).toLowerCase()];
  if (!type) return null;
  return new Response(Bun.file(filePath), {
    headers: {
      "content-type": type,
      "cache-control": "public, max-age=3600",
      "x-content-type-options": "nosniff",
    },
  });
}

function staticResponse(pathname: string): Response | null {
  const filePath = resolve(STATIC_DIR, `.${pathname}`);
  if (filePath !== STATIC_DIR && !filePath.startsWith(STATIC_DIR + sep)) return null;
  if (!existsSync(filePath)) return null;
  const type = MIME[extname(filePath).toLowerCase()];
  if (!type) return null;
  return new Response(Bun.file(filePath), {
    headers: {
      "content-type": type,
      "cache-control": pathname.startsWith("/assets/")
        ? "public, max-age=31536000, immutable"
        : "public, max-age=3600",
      "x-content-type-options": "nosniff",
    },
  });
}

/** Same-origin check for state-changing calls (CSRF defence in depth,
 *  on top of the SameSite=Lax session cookie and JSON content type). */
function originAllowed(req: Request): boolean {
  const origin = req.headers.get("origin");
  if (!origin) return true;
  try {
    return new URL(origin).host === new URL(req.url).host ||
      new URL(origin).host === req.headers.get("host");
  } catch {
    return false;
  }
}

const server = Bun.serve({
  port: PORT,
  hostname: HOST,
  async fetch(req, srv) {
    const url = new URL(req.url);
    const { pathname } = url;

    if (pathname === "/healthz") return json({ ok: true });

    // Crawlers fetch these before anything else; answer them directly so
    // they work even when client/dist was rebuilt without the root-file
    // copies. Keep in sync with client/public/robots.txt and
    // client/public/sitemap.xml.
    if ((req.method === "GET" || req.method === "HEAD") && pathname === "/robots.txt") {
      return new Response(
        req.method === "HEAD"
          ? null
          : "User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /actions\n\nSitemap: https://universalah.com/sitemap.xml\n",
        {
          headers: {
            "content-type": "text/plain; charset=utf-8",
            "cache-control": "public, max-age=3600",
            "x-content-type-options": "nosniff",
          },
        },
      );
    }
    if ((req.method === "GET" || req.method === "HEAD") && pathname === "/sitemap.xml") {
      return new Response(req.method === "HEAD" ? null : sitemapXml(), {
        headers: {
          "content-type": "application/xml; charset=utf-8",
          "cache-control": "public, max-age=3600",
          "x-content-type-options": "nosniff",
        },
      });
    }
    if (
      (req.method === "GET" || req.method === "HEAD") &&
      (pathname === "/favicon.png" || pathname === "/favicon.ico" || pathname === "/og-image.jpg")
    ) {
      // Prefer the built copy in client/dist; fall back to the source
      // file in client/public so the icon / share image survives a dist
      // rebuild that skipped the root-file copy step. /og-image.jpg is
      // the absolute og:image target (https://universalah.com/og-image.jpg)
      // that WeChat/LinkedIn/Twitter crawlers fetch directly.
      const file = staticResponse(pathname) ?? publicFileResponse(pathname);
      if (!file) return new Response("Not found", { status: 404 });
      if (req.method === "HEAD") {
        // Bun.file responses carry no content-length; report the real
        // size so HEAD probes (share crawlers) see a non-empty image.
        const headers = new Headers(file.headers);
        for (const candidate of [
          join(STATIC_DIR, pathname.slice(1)),
          join(ROOT, "client", "public", pathname.slice(1)),
        ]) {
          if (existsSync(candidate)) {
            headers.set("content-length", String(statSync(candidate).size));
            break;
          }
        }
        return new Response(null, { headers });
      }
      return file;
    }

    // One canonical URL per page: /about/ permanently redirects to
    // /about (query string, e.g. ?lang=es, preserved).
    if ((req.method === "GET" || req.method === "HEAD") && pathname.length > 1 && pathname.endsWith("/")) {
      return new Response(null, {
        status: 301,
        headers: { location: `${pathname.replace(/\/+$/, "")}${url.search}` },
      });
    }
    if ((req.method === "GET" || req.method === "HEAD") && (pathname === "/" || pathname === "/admin")) {
      const res = indexResponse(pathname, url.searchParams.get("lang") ?? "en");
      return req.method === "HEAD" ? new Response(null, { status: res.status, headers: res.headers }) : res;
    }

    if (req.method === "POST" && (pathname === "/actions" || pathname === "/admin/actions")) {
      if (!(req.headers.get("content-type") || "").includes("application/json")) {
        return json({ error: { message: "请求格式不正确。" } }, 415);
      }
      if (!originAllowed(req)) {
        return json({ error: { message: "请求来源不正确。" } }, 403);
      }
      let body: { action?: unknown; args?: unknown };
      try {
        body = await req.json() as { action?: unknown; args?: unknown };
      } catch {
        return json({ error: { message: "请求格式不正确。" } }, 400);
      }
      const action = typeof body.action === "string" ? body.action : "";
      const args = body.args && typeof body.args === "object"
        ? body.args as Record<string, unknown> : {};
      // Unauthenticated interception: admin actions need a session.
      if (ADMIN_ACTIONS.has(action) && !sessionUsername(req)) {
        return json(
          { error: { message: "请先登录后台。", code: "admin_login_required" } },
          401,
        );
      }
      const clientIp = (req.headers.get("x-forwarded-for") || "").split(",")[0]?.trim() ||
        srv.requestIP(req)?.address || "unknown";
      try {
        const result = await runAction(action, args, req, clientIp);
        return json(
          { data: result.data },
          200,
          result.setCookie ? { "set-cookie": result.setCookie } : {},
        );
      } catch (error) {
        if (error instanceof HttpError) {
          return json({ error: { message: error.message } }, error.status);
        }
        console.error(`[standalone] action ${action} failed:`, error);
        return json({ error: { message: "服务器出错，请稍后重试。" } }, 500);
      }
    }

    if (req.method === "GET" || req.method === "HEAD") {
      const file = req.method === "GET" ? staticResponse(pathname) : null;
      if (file) return file;
      // Page routes (/products, /product/<id>, ...) serve the app with
      // that route's SEO meta; unknown extensionless paths serve the
      // app with a real 404 + noindex instead of a soft-404.
      if (!extname(pathname)) {
        const res = indexResponse(pathname, url.searchParams.get("lang") ?? "en");
        return req.method === "HEAD" ? new Response(null, { status: res.status, headers: res.headers }) : res;
      }
    }
    return new Response("Not found", { status: 404 });
  },
});

console.log(`[standalone] Universal Aerial Power site: http://${HOST}:${server.port}/`);
console.log(`[standalone] Admin: http://${HOST}:${server.port}/admin`);
console.log(`[standalone] Database: ${DATABASE_PATH}`);
console.log(LOGIN_CONFIGURED
  ? `[standalone] Admin login configured for user "${ADMIN_USERNAME}".`
  : "[standalone] WARNING: ADMIN_USERNAME / ADMIN_PASSWORD not set — admin login is disabled.");
