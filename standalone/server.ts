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
    title: "Lithium Battery Pack Manufacturer | Universal Aerial Power",
    titleZh: "万航益电｜锂电池 PACK 制造商",
    description: "Universal Aerial Power is a lithium battery pack manufacturer in China — custom lithium battery packs and energy storage systems, IATF 16949 certified, 400 packs/day. Request a quote.",
    descriptionZh: "万航益电是锂电池 PACK 制造商，提供定制锂电池与储能系统，IATF 16949 认证、标准产能 400 套/天。欢迎询价。",
  },
  "/about": {
    title: "Lithium Battery Manufacturer in China | Universal Aerial Power",
    titleZh: "关于万航益电｜中国锂电池制造商",
    description: "Meet Universal Aerial Power, a lithium battery manufacturer in China with in-house PACK design, simulation, manufacturing and testing. Partner with our factory — contact us.",
    descriptionZh: "万航益电是中国锂电池制造商，PACK 设计、仿真、制造与测试全流程自研。欢迎合作洽谈。",
  },
  "/products": {
    title: "Custom Lithium Battery Pack Manufacturer | Universal Aerial Power",
    titleZh: "定制锂电池 PACK｜磷酸铁锂电池制造商｜万航益电",
    description: "Browse custom lithium battery pack options from a LiFePO4 battery pack manufacturer: vehicle packs, C&I and home storage, portable power. OEM/ODM welcome — request a quote.",
    descriptionZh: "定制锂电池 PACK 产品中心：车用 PACK、工商业与家庭储能、便携式储能，磷酸铁锂电池制造商直供，支持 OEM/ODM，欢迎询价。",
  },
  "/solutions": {
    title: "Solar PV Energy Storage Solution Design | Universal Aerial Power",
    titleZh: "光伏储能方案设计｜锂电池储能解决方案｜万航益电",
    description: "Solar PV energy storage solution design and lithium battery energy storage solutions for C&I storage, PV-storage-charging, vehicles and off-grid sites. Talk to our engineers.",
    descriptionZh: "光伏储能方案设计与锂电池储能解决方案，覆盖工商业储能、光储充、车辆动力与离网供电。欢迎与工程师沟通。",
  },
  "/manufacturing": {
    title: "OEM Lithium Battery Pack Manufacturer | Universal Aerial Power",
    titleZh: "OEM 锂电池 PACK 制造商｜制造能力｜万航益电",
    description: "OEM lithium battery pack manufacturer with a self-developed PACK line, 400 packs/day, full-process testing and an IATF 16949 quality system. Start your OEM/ODM project.",
    descriptionZh: "OEM 锂电池 PACK 制造商：自主开发产线、标准产能 400 套/天、全流程测试与 IATF 16949 质量体系。欢迎 OEM/ODM 合作。",
  },
  "/empowerment": {
    title: "Turnkey Lithium Battery Pack Factory | Universal Aerial Power",
    titleZh: "技术赋能｜锂电池 PACK 工厂整厂交付｜万航益电",
    description: "Build a turnkey lithium battery pack factory and your own local brand: PACK line EPC delivery, localized R&D and supply-chain support. Book a consultation.",
    descriptionZh: "技术赋能：锂电池 PACK 工厂整厂交付，打造本土品牌——产线 EPC、本地化研发与供应链支持。欢迎预约咨询。",
  },
  "/cases": {
    title: "Energy Storage Project Case Studies | Universal Aerial Power",
    titleZh: "储能项目案例｜万航益电",
    description: "Energy storage project case study collection: deployed C&I storage, PV-storage-charging and backup systems from a lithium battery manufacturer. See what we can build for you.",
    descriptionZh: "储能项目案例：已落地的工商业储能、光储充与应急备电项目。看看万航益电能为您的项目做什么。",
  },
  "/resources": {
    title: "Battery News & Technical Resources | Universal Aerial Power",
    titleZh: "锂电池新闻与技术资源｜万航益电",
    description: "Lithium battery news, engineering notes and product updates from a lithium battery pack manufacturer. Read the latest from Universal Aerial Power.",
    descriptionZh: "锂电池行业新闻、工程笔记与产品动态，来自万航益电锂电池 PACK 制造商。",
  },
  "/contact": {
    title: "Lithium Battery Pack Supplier – Get a Quote | Universal Aerial Power",
    titleZh: "联系我们｜锂电池 PACK 供应商询价｜万航益电",
    description: "Contact a lithium battery pack supplier for custom pack engineering, energy storage solutions and project quotations. Request a quote — engineers reply within 1 business day.",
    descriptionZh: "联系锂电池 PACK 供应商，获取定制电池工程、储能方案与项目报价。提交询价，工程师 1 个工作日内回复。",
  },
  "/scenario/vehicle": {
    title: "Electric Vehicle Lithium Battery Pack | Universal Aerial Power",
    titleZh: "电动汽车锂电池 PACK｜车用动力电池｜万航益电",
    description: "Electric vehicle lithium battery pack systems for commercial vehicles, logistics fleets and agricultural machinery, custom-built by our factory. Request a quote.",
    descriptionZh: "电动汽车锂电池 PACK 系统，服务商用车、物流车与农机，工厂定制。欢迎询价。",
  },
  "/scenario/commercial": {
    title: "Commercial and Industrial Energy Storage System | Universal Aerial Power",
    titleZh: "工商业储能系统｜液冷储能柜｜万航益电",
    description: "Commercial and industrial energy storage system (C&I BESS) cabinets, liquid-cooled for peak shaving, demand response and backup. Factory-direct supply — request a quote.",
    descriptionZh: "工商业储能系统液冷储能柜，用于削峰填谷、需求响应与应急备电，工厂直供。欢迎询价。",
  },
  "/scenario/residential": {
    title: "Home Energy Storage System Wholesale | Universal Aerial Power",
    titleZh: "家庭储能系统批发｜户用储能制造商｜万航益电",
    description: "Home energy storage system wholesale from a residential energy storage system manufacturer: 5–16 kWh wall-mount and all-in-one home energy storage for distributors. Request wholesale pricing.",
    descriptionZh: "家庭储能系统批发：5–16 kWh 壁挂与一体式家庭储能，户用储能制造商面向经销商直供。欢迎索取批发报价。",
  },
  "/scenario/portable": {
    title: "Portable Power Station Wholesale | Universal Aerial Power",
    titleZh: "便携式储能电源批发｜户外移动电源｜万航益电",
    description: "Portable power station wholesale and OEM portable power station manufacturing: 1 / 2 / 4.5 kWh portable energy storage for distributors and private label. Request a quote.",
    descriptionZh: "便携式储能电源批发与 OEM 制造：1 / 2 / 4.5 kWh 便携式储能，支持经销与贴牌。欢迎询价。",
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
/* Keyword-led product title/description (SEO map 2026-12-17); mirrors
   client/src/content.ts PRODUCT_SEO_META. Product JSON-LD name/tagline
   above stay unchanged. */
const PRODUCT_SEO_META: Record<string, [string, string, string, string]> = {
  "vehicle-lfp-pack": ["LFP Battery Pack for Commercial Vehicles | Universal Aerial Power", "商用车磷酸铁锂电池 PACK｜万航益电", "LFP battery pack for commercial vehicles and passenger EVs: 76.8–332.8 V, 8–34.6 kWh, IP67 with heating film. Custom-built by our factory — request a quote.", "商用车与乘用车磷酸铁锂电池 PACK：76.8–332.8 V、8–34.6 kWh，IP67 带加热膜，工厂定制。欢迎询价。"],
  "parking-start-battery": ["Truck Parking Air Conditioner Battery | Universal Aerial Power", "货车驻车空调锂电池｜驻启电池｜万航益电", "Truck parking air conditioner battery with engine starting: 24/36 V, 3.6–7.168 kWh anti-idling sleeper-cab power for trucks. OEM supply — request a quote.", "货车驻车空调锂电池兼启动：24/36 V、3.6–7.168 kWh，驻车不停机供电。支持 OEM，欢迎询价。"],
  "laser-mower-battery": ["Lithium Battery for Robotic Lawn Mower | Universal Aerial Power", "割草机锂电池｜激光割草机电池｜万航益电", "Lithium battery for robotic lawn mower and laser-guided mowing equipment: 320 V, 9.81 kWh prismatic LFP pack, IP67. Custom supply — request a quote.", "割草机锂电池，适用于激光割草设备：320 V、9.81 kWh 方形磷酸铁锂电池包，IP67。欢迎定制询价。"],
  "autonomous-tractor-battery": ["Electric Tractor Lithium Battery | Universal Aerial Power", "电动拖拉机锂电池｜无人农机电池｜万航益电", "Electric tractor lithium battery system for autonomous agricultural machinery: 537.6 V prismatic LFP, scalable 123–369 kWh. OEM supply — request a quote.", "电动拖拉机锂电池系统，适用于无人农机：537.6 V 方形磷酸铁锂，123–369 kWh 可扩展。支持 OEM，欢迎询价。"],
  "ess-261-liquid-cooled": ["261 kWh Liquid-Cooled Energy Storage Cabinet | Universal Aerial Power", "261 kWh 液冷储能柜｜工商业储能｜万航益电", "261 kWh liquid-cooled energy storage cabinet for commercial and industrial peak shaving, demand response and backup, 125 kW AC. Factory-direct — request a quote.", "261 kWh 液冷储能柜，面向工商业削峰填谷、需求响应与应急备电，125 kW AC，工厂直供。欢迎询价。"],
  "pv-storage-charging-unit": ["Solar Storage and EV Charging System | Universal Aerial Power", "光储充一体机｜光伏储能方案设计｜万航益电", "Solar storage and EV charging system integrating PV, storage and charging for stations and microgrids, 206/209 kWh — with solar PV energy storage solution design support. Request a quote.", "光储充一体机：光伏、储能与充电一体化，206/209 kWh，适用于充电站与微电网，提供光伏储能方案设计支持。欢迎询价。"],
  "diesel-storage-system": ["Diesel Hybrid Energy Storage System | Universal Aerial Power", "柴储混合储能系统｜万航益电", "Diesel hybrid energy storage system pairing air-cooled storage with diesel generation for resilient off-grid site power, 76.8/153.6 kWh. Request a quote.", "柴储混合储能系统：风冷储能与柴油发电配套，76.8/153.6 kWh，保障离网站点供电。欢迎询价。"],
  "residential-storage": ["5 kWh 10 kWh 16 kWh Home Battery Storage | Universal Aerial Power", "家庭储能 5/10/16 kWh｜户用储能｜万航益电", "5 kWh, 10 kWh and 16 kWh home battery storage, wall-mount and floor-standing for rooftop PV, home backup and peak-valley arbitrage. Wholesale supply — request a quote.", "家庭储能 5/10/16 kWh，壁挂与落地式，配户用光伏、家庭备电与峰谷套利，批发直供。欢迎询价。"],
  "home-5kwh-all-in-one": ["5 kWh All-in-One Home Energy Storage System | Universal Aerial Power", "5 kWh 家庭储能一体机｜万航益电", "5 kWh all-in-one home energy storage system with built-in 3 kW PCS inverter, stackable up to 16 packs. Wholesale and OEM supply — request a quote.", "5 kWh 家庭储能一体机，内置 3 kW PCS 逆变器，最多堆叠 16 个电池包，支持批发与 OEM。欢迎询价。"],
  "mobile-construction-storage": ["Mobile Energy Storage System for Construction Sites | Universal Aerial Power", "工地移动储能系统｜万航益电", "Mobile energy storage system for construction sites and field work: 11.776 kWh, 6 kW, PV input, AC sockets and grid charging. Request a quote.", "工地移动储能系统：11.776 kWh、6 kW，支持光伏接入、交流输出与市电直充。欢迎询价。"],
  "base-station-backup": ["Telecom Base Station Backup Battery | Universal Aerial Power", "通信基站应急备电锂电池｜万航益电", "Telecom base station backup battery: 51.2 V, 100 Ah, 5.12 kWh lithium backup with RS485 communication and parallel operation. OEM supply — request a quote.", "通信基站应急备电锂电池：51.2 V、100 Ah、5.12 kWh，RS485 通讯、支持并机。支持 OEM，欢迎询价。"],
  "portable-1kwh": ["1 kWh Portable Power Station Wholesale | Universal Aerial Power", "1 kWh 便携式储能电源批发｜万航益电", "1 kWh portable power station wholesale: portable energy storage with 550 W AC and USB output for camping, livestreaming and home backup. OEM/private label — request a quote.", "1 kWh 便携式储能电源批发：550 W 交流与 USB 输出，露营、直播与家庭备电，支持 OEM 贴牌。欢迎询价。"],
  "portable-2kwh": ["2 kWh Portable Power Station Wholesale | Universal Aerial Power", "2 kWh 便携式储能电源批发｜万航益电", "2 kWh portable power station wholesale: portable energy storage with 1000 W AC for market stalls, shoots, sites and trips. OEM/private label — request a quote.", "2 kWh 便携式储能电源批发：1000 W 交流输出，摆摊、拍摄、工地与出游，支持 OEM 贴牌。欢迎询价。"],
  "portable-45kwh": ["4.5 kWh Portable Power Station | Universal Aerial Power", "4.5 kWh 便携式储能电源｜拉杆移动电源｜万航益电", "4.5 kWh portable power station on wheels: portable energy storage with 1000 W AC to power a camp, stall or work crew for hours. Wholesale/OEM — request a quote.", "4.5 kWh 便携式储能电源，拉杆带轮、1000 W 交流输出，一台带起营地、摊位或施工班组，支持批发与 OEM。欢迎询价。"],
  "ess-522-liquid-cooled": ["522 kWh Liquid-Cooled BESS Cabinet | Universal Aerial Power", "522 kWh 液冷储能柜｜工商业储能｜万航益电", "522 kWh liquid-cooled BESS cabinet, 250 kW, two-level BMS, fire protection and grid/island switching for C&I peak shaving. Factory-direct — request a quote.", "522 kWh 液冷储能柜，250 kW，二级 BMS、消防防护与并离网切换，面向工商业削峰填谷，工厂直供。欢迎询价。"],
};
/* GEO mirror of client/src/geo.ts (spec summary + FAQ per product).
   Injected into the initial HTML inside <noscript> — the same text the
   React page renders visibly — plus FAQPage
   JSON-LD, so AI crawlers that do not run JavaScript can still read
   the specifications. Update both tables together. */
const PRODUCT_GEO: Record<string, {
  specs: [string, string, string][];
  faq: [string, string, string, string][];
}> = {
  "vehicle-lfp-pack": {
    specs: [["Rated voltage", "额定电压", "76.8–332.8 V"], ["Rated capacity", "额定容量", "100–200 Ah"], ["Rated energy", "额定电量", "8–34.6 kWh"], ["Chemistry", "电芯体系", "LFP (lithium iron phosphate)"], ["Protection", "防护等级", "IP67"], ["Heating", "加热", "Heating film"]],
    faq: [["What vehicles is this LFP battery pack for?", "It is built for passenger and commercial electric vehicles, with variants from 76.8 V / 8 kWh up to 332.8 V / 34.6 kWh.", "这款 LFP 电池 PACK 适用于哪些车辆？", "适用于乘用与商用电动汽车，型号覆盖 76.8 V / 8 kWh 至 332.8 V / 34.6 kWh。"], ["Does the pack work in cold climates?", "Yes. A heating film is fitted across the range and the enclosure is IP67 sealed.", "低温环境能用吗？", "可以。全系带加热膜，壳体 IP67 防护。"], ["Can voltage, capacity and dimensions be customized?", "Yes. As the manufacturer we customize voltage, capacity, enclosure dimensions and communication to your vehicle platform.", "电压、容量和尺寸可以定制吗？", "可以。我们是制造商，可按您的车型平台定制电压、容量、壳体尺寸与通讯。"], ["What do you need for a quotation?", "Send the target voltage (V), capacity (Ah), energy (kWh), installation space and estimated quantity via the contact page.", "询价需要提供什么？", "请通过联系页提供目标电压（V）、容量（Ah）、电量（kWh）、安装空间与预计数量。"]],
  },
  "parking-start-battery": {
    specs: [["Rated voltage", "额定电压", "25.6–38.4 V"], ["Rated energy", "额定电量", "3.6–7.168 kWh"], ["Voltage classes", "电压等级", "24 V / 36 V"], ["Application", "应用", "Truck parking air conditioning and engine starting"]],
    faq: [["What does a parking and starting battery do?", "It powers the truck parking air conditioner while parked without idling the engine, and also supports engine starting.", "驻启电池是做什么的？", "停车时为货车驻车空调供电、无需怠速，同时支持发动机启动。"], ["What voltage and energy options are available?", "24 V and 36 V classes, rated 25.6–38.4 V and 3.6–7.168 kWh depending on model.", "有哪些电压和电量可选？", "有 24 V 与 36 V 等级，额定 25.6–38.4 V、3.6–7.168 kWh，视型号而定。"], ["Is OEM supply available?", "Yes. We supply truck fleets, dealers and equipment makers on an OEM basis with customized capacity and enclosure.", "支持 OEM 供货吗？", "支持。面向车队、经销商与设备厂 OEM 供货，容量与壳体可定制。"], ["How do I choose the right model?", "Tell us the air-conditioner power, nightly runtime target and battery-box dimensions; our engineers will match a model.", "怎么选型号？", "告诉我们空调功率、夜间续航目标与电池仓尺寸，工程师会匹配型号。"]],
  },
  "laser-mower-battery": {
    specs: [["Rated voltage", "额定电压", "320 V"], ["Rated energy", "额定电量", "9.81 kWh"], ["Chemistry", "电芯体系", "Prismatic LFP"], ["Protection", "防护等级", "IP67"], ["Heating", "加热", "Heating film"]],
    faq: [["What equipment is this battery for?", "It is a 320 V prismatic LFP pack for laser-guided mowing equipment and robotic lawn mowers.", "这款电池用于什么设备？", "这是 320 V 方形磷酸铁锂电池包，用于激光割草设备与割草机器人。"], ["What are the key ratings?", "Rated voltage 320 V and rated energy 9.81 kWh, with heating film and IP67 sealing.", "主要参数是什么？", "额定电压 320 V、额定电量 9.81 kWh，带加热膜、IP67 防护。"], ["Can it be adapted to our mower platform?", "Yes. Voltage, capacity, enclosure and communication can be customized to your equipment.", "能适配我们的割草机平台吗？", "可以。电压、容量、壳体与通讯均可按设备定制。"], ["How do I request a quote?", "Send equipment type, target voltage and energy, dimensions and quantity via the contact page.", "如何询价？", "请通过联系页提供设备类型、目标电压与电量、尺寸和数量。"]],
  },
  "autonomous-tractor-battery": {
    specs: [["Rated voltage", "额定电压", "537.6 V"], ["Rated energy", "额定电量", "123 / 246 / 369 kWh"], ["Chemistry", "电芯体系", "Prismatic LFP"], ["Protection", "防护等级", "IP67"], ["Heating", "加热", "Heating film"]],
    faq: [["What is this battery system designed for?", "Autonomous electric tractors and agricultural machinery needing a high-voltage 537.6 V LFP system.", "这套电池系统是为什么设计的？", "为无人电动拖拉机与农机设计的高压 537.6 V 磷酸铁锂系统。"], ["How much energy is available?", "Energy options are 123 kWh, 246 kWh and 369 kWh, scalable to the machine and duty cycle.", "电量有哪些规格？", "电量可选 123 kWh、246 kWh 与 369 kWh，按机型与工况扩展。"], ["Is it suitable for field conditions?", "Yes. Heating film and IP67 sealing are fitted for outdoor agricultural work.", "适应田间工况吗？", "适应。带加热膜与 IP67 防护，面向户外农机作业。"], ["Do you supply agricultural machinery makers?", "Yes, on an OEM basis. Send machine power, voltage, energy target and quantity for a quotation.", "给农机厂供货吗？", "供货，OEM 方式。请提供整机功率、电压、电量目标与数量询价。"]],
  },
  "ess-261-liquid-cooled": {
    specs: [["Rated energy", "额定电量", "261 kWh"], ["AC rated power", "交流额定功率", "125 kW"], ["Voltage range", "电压范围", "702–936 V"], ["Cooling", "冷却方式", "Liquid cooling"], ["Grid connection", "并网", "380 / 400 V, three-phase four-wire"], ["Frequency", "频率", "50 Hz"]],
    faq: [["What is a 261 kWh liquid-cooled storage cabinet used for?", "Commercial and industrial peak shaving, demand response and backup power, with 125 kW AC output.", "261 kWh 液冷储能柜用在什么场景？", "工商业削峰填谷、需求响应与应急备电，交流输出 125 kW。"], ["Why liquid cooling?", "Liquid cooling keeps cell temperatures uniform in a high-density 261 kWh cabinet, supporting stable daily cycling.", "为什么用液冷？", "液冷让高密度 261 kWh 柜内电芯温度均匀，支撑稳定的日常充放电循环。"], ["Can several cabinets be combined for a larger project?", "Yes. Cabinets can be combined for larger C&I projects; our engineers size the system to your load and tariff.", "多台柜子能组合成大项目吗？", "可以。多台组合面向更大工商业项目，工程师按负荷与电价结构做容量设计。"], ["What information is needed for sizing and a quote?", "Site load profile, peak demand, tariff structure, available space and grid connection details.", "容量设计和询价需要什么信息？", "站点负荷曲线、峰值需量、电价结构、可用场地与并网条件。"]],
  },
  "pv-storage-charging-unit": {
    specs: [["Rated voltage", "额定电压", "665.6 V"], ["Rated capacity", "额定容量", "314 Ah"], ["Rated energy", "额定电量", "209 kWh"], ["DC voltage range", "直流电压范围", "600–1000 V"], ["Rated AC power", "交流额定功率", "125 kVA"], ["Chemistry", "电芯体系", "LFP (lithium iron phosphate)"]],
    faq: [["What does a PV-storage-charging unit integrate?", "Photovoltaic generation, battery storage and EV charging in one unit for charging stations and microgrids.", "光储充一体机集成什么？", "将光伏发电、电池储能与电动汽车充电集成于一体，适用于充电站与微电网。"], ["What are the storage ratings?", "665.6 V, 314 Ah and 209 kWh, with a 600–1000 V DC range and 125 kVA rated AC power.", "储能参数是多少？", "665.6 V、314 Ah、209 kWh，直流范围 600–1000 V，交流额定功率 125 kVA。"], ["Do you support solar PV energy storage solution design?", "Yes. Our engineers support solution design for PV, storage and charging sizing together, not just equipment supply.", "提供光伏储能方案设计支持吗？", "提供。工程师可做光伏、储能与充电的整体方案设计，不只是供设备。"], ["What should I send for a project quotation?", "Site location, PV capacity, charger count and power, grid capacity and daily charging demand.", "项目询价要提供什么？", "站点位置、光伏容量、充电桩数量与功率、电网容量与日充电需求。"]],
  },
  "diesel-storage-system": {
    specs: [["Rated voltage", "额定电压", "768 V"], ["Rated capacity", "额定容量", "200 Ah"], ["Rated energy", "额定电量", "153.6 kWh"], ["Options", "可选电量", "76.8 / 153.6 kWh"], ["Cooling", "冷却方式", "Air cooling"], ["Chemistry", "电芯体系", "Prismatic LFP"]],
    faq: [["What is a diesel hybrid energy storage system?", "Battery storage paired with a diesel generator, so the generator runs less and site power stays resilient off-grid.", "柴储混合储能系统是什么？", "电池储能与柴油发电机配套，减少发电机运行时间，保障离网站点供电。"], ["What ratings are available?", "76.8 kWh and 153.6 kWh options; the 153.6 kWh system is rated 768 V and 200 Ah, air-cooled.", "有哪些规格？", "可选 76.8 kWh 与 153.6 kWh；153.6 kWh 系统额定 768 V、200 Ah，风冷。"], ["Where is it typically used?", "Remote sites, construction and industrial locations where grid power is weak or unavailable.", "典型应用在哪里？", "电网薄弱或无电的偏远站点、工地与工业场所。"], ["How is it sized for a site?", "Send generator rating, load profile and required backup hours; we size storage to the duty.", "如何按站点选型？", "提供发电机功率、负荷曲线与所需备电时长，我们按工况定容量。"]],
  },
  "residential-storage": {
    specs: [["Rated voltage", "额定电压", "51.2 V"], ["Rated energy", "额定电量", "5.12 / 10.547 / 16.076 kWh"], ["Installation", "安装方式", "Wall-mounted / floor-standing"], ["Parallel units (max.)", "最大并机数", "6"], ["PV input voltage", "光伏输入电压", "100–500 V"]],
    faq: [["What home battery sizes are available?", "5 kWh, 10 kWh and 16 kWh class systems (5.12, 10.547 and 16.076 kWh), wall-mounted or floor-standing.", "家庭储能有哪些容量？", "5 kWh、10 kWh、16 kWh 级别（5.12、10.547、16.076 kWh），壁挂或落地安装。"], ["What is it used for at home?", "Rooftop PV self-consumption, backup power during outages and peak-valley tariff arbitrage.", "家庭里用来做什么？", "户用光伏自发自用、停电备电与峰谷电价套利。"], ["Can capacity be expanded later?", "Yes, up to 6 units in parallel, so a home system can grow with demand.", "以后能扩容吗？", "可以，最多 6 台并机，家庭系统可随需求扩展。"], ["Do you supply distributors wholesale?", "Yes. We supply home energy storage wholesale to distributors and installers; request wholesale pricing via the contact page.", "面向经销商批发吗？", "批发。面向经销商与安装商供应家庭储能，请通过联系页索取批发报价。"]],
  },
  "home-5kwh-all-in-one": {
    specs: [["Rated voltage", "额定电压", "51.2 V"], ["Rated energy", "额定电量", "5.12 kWh"], ["Inverter output", "逆变器输出", "3 kW"], ["PV input voltage", "光伏输入电压", "100–500 V"], ["PV input power (max.)", "光伏输入功率（最大）", "6600 W"], ["Max. stack", "最大堆叠", "16 packs"]],
    faq: [["What does all-in-one mean here?", "Battery and 3 kW PCS inverter are in one unit, so there is no separate inverter to wire up.", "一体机是什么意思？", "电池与 3 kW PCS 逆变器合为一体，无需另配逆变器接线。"], ["What are the key ratings?", "51.2 V, 5.12 kWh and 3 kW inverter output, with 100–500 V PV input.", "主要参数是什么？", "51.2 V、5.12 kWh、逆变器输出 3 kW，光伏输入 100–500 V。"], ["Can I add more capacity later?", "Yes. Battery packs stack up to 16 high as the home needs more energy.", "以后能加容量吗？", "可以。电池包最多堆叠 16 个，容量随家庭需求扩展。"], ["Is wholesale or OEM supply available?", "Yes, for distributors and private-label brands. Request a quote with your estimated quantity.", "支持批发或 OEM 吗？", "支持，面向经销商与贴牌品牌。请带预计数量询价。"]],
  },
  "mobile-construction-storage": {
    specs: [["Rated voltage", "额定电压", "51.2 V"], ["Rated capacity", "额定容量", "206 Ah"], ["Rated energy", "额定电量", "11.776 kWh"], ["Continuous discharge power", "持续放电功率", "6 kW"], ["PV input voltage", "光伏输入电压", "100–500 V"], ["Charging", "充电方式", "PV input and grid direct charging"]],
    faq: [["What is mobile construction-site storage for?", "Powering tools, lighting and site equipment where grid power is unavailable or unstable.", "工地移动储能用来做什么？", "在无电或供电不稳的工地，为工具、照明与设备供电。"], ["What are the key ratings?", "51.2 V, 206 Ah, 11.776 kWh and 6 kW continuous discharge power, with AC sockets.", "主要参数是什么？", "51.2 V、206 Ah、11.776 kWh，持续放电功率 6 kW，带交流插座。"], ["How is it recharged?", "By PV input (100–500 V) or direct grid charging when power is available.", "怎么充电？", "可光伏接入充电（100–500 V），有电时也可市电直充。"], ["Can it be customized for a fleet or rental business?", "Yes. Capacity, output and enclosure can be customized; send your use case and quantity for a quote.", "能为车队或租赁业务定制吗？", "可以。容量、输出与壳体可定制，请提供使用场景与数量询价。"]],
  },
  "base-station-backup": {
    specs: [["Rated voltage", "额定电压", "51.2 V"], ["Rated capacity", "额定容量", "100 Ah"], ["Rated energy", "额定电量", "5.12 kWh"], ["Discharge current", "放电电流", "100 A"], ["Communication", "通讯", "RS485, parallel operation supported"], ["Chemistry", "电芯体系", "LFP (lithium iron phosphate)"]],
    faq: [["What is this backup battery for?", "Telecom base stations that need reliable 51.2 V backup power during grid outages.", "这款备电电池用于什么？", "通信基站停电时提供可靠的 51.2 V 应急备电。"], ["What are the key ratings?", "51.2 V, 100 Ah, 5.12 kWh and 100 A discharge current, with RS485 communication.", "主要参数是什么？", "51.2 V、100 Ah、5.12 kWh，放电电流 100 A，RS485 通讯。"], ["Can units run in parallel for longer backup?", "Yes, parallel operation is supported to extend backup capacity.", "能并机延长备电吗？", "可以，支持并机扩展备电容量。"], ["Do you supply telecom projects on an OEM basis?", "Yes. Send site load, backup hours and quantity for a project quotation.", "面向通信项目 OEM 供货吗？", "供货。请提供站点负荷、备电时长与数量获取项目报价。"]],
  },
  "portable-1kwh": {
    specs: [["Rated energy", "额定电量", "1.0048 kWh"], ["AC output", "交流输出", "230 V AC, 550 W max."], ["PV charging input", "光伏充电输入", "11–55 V DC, 10 A max."], ["Grid charging input", "市电充电输入", "220 V, 550 W max."], ["Weight", "重量", "10.6 kg"]],
    faq: [["What can a 1 kWh portable power station run?", "Camping, fishing, livestreaming and home backup loads within its 550 W AC output.", "1 kWh 便携式储能能带什么？", "露营、钓鱼、直播与家庭备电等 550 W 交流输出以内的负载。"], ["How is it recharged?", "By solar panel (11–55 V DC input) or grid charging at up to 550 W.", "怎么充电？", "可太阳能板充电（11–55 V 直流输入），也可市电充电，最大 550 W。"], ["Is wholesale or private-label supply available?", "Yes. We manufacture portable power stations wholesale and OEM/private label for distributors.", "支持批发或贴牌吗？", "支持。我们批发制造便携式储能，支持经销商 OEM/贴牌。"], ["How do I get wholesale pricing?", "Send estimated quantity and target market via the contact page.", "如何获取批发价？", "请通过联系页提供预计数量与目标市场。"]],
  },
  "portable-2kwh": {
    specs: [["Rated energy", "额定电量", "2.0096 kWh"], ["AC output", "交流输出", "230 V AC, 1000 W max."], ["PV charging input", "光伏充电输入", "11–55 V DC, 15 A max."], ["Grid charging input", "市电充电输入", "220 V, 1000 W max."], ["Weight", "重量", "20.6 kg"]],
    faq: [["What can a 2 kWh portable power station run?", "Market stalls, photo shoots, work sites and trips needing up to 1000 W AC output.", "2 kWh 便携式储能能带什么？", "摆摊、拍摄、工地与出游等 1000 W 交流输出以内的负载。"], ["How is it recharged?", "By solar panel (11–55 V DC input) or grid charging at up to 1000 W.", "怎么充电？", "可太阳能板充电（11–55 V 直流输入），也可市电充电，最大 1000 W。"], ["Is wholesale or private-label supply available?", "Yes. We manufacture portable power stations wholesale and OEM/private label for distributors.", "支持批发或贴牌吗？", "支持。我们批发制造便携式储能，支持经销商 OEM/贴牌。"], ["How do I get wholesale pricing?", "Send estimated quantity and target market via the contact page.", "如何获取批发价？", "请通过联系页提供预计数量与目标市场。"]],
  },
  "portable-45kwh": {
    specs: [["Rated energy", "额定电量", "4.5 kWh"], ["Form factor", "形态", "Trolley portable power station on wheels"], ["PV charging input", "光伏充电输入", "11–55 V DC, 10 A max."], ["Weight", "重量", "40 kg"]],
    faq: [["What is the 4.5 kWh trolley power station for?", "Powering a whole camp, market stall or work crew for hours, moved like a suitcase on wheels.", "4.5 kWh 拉杆储能用来做什么？", "像拉杆箱一样拖着走，一台为营地、摊位或施工班组供电数小时。"], ["How is it recharged?", "By solar panel (11–55 V DC input) or grid charging.", "怎么充电？", "可太阳能板充电（11–55 V 直流输入），也可市电充电。"], ["Is wholesale or OEM supply available?", "Yes, for distributors and private-label brands.", "支持批发或 OEM 吗？", "支持，面向经销商与贴牌品牌。"], ["How do I get a quotation?", "Send estimated quantity and target market via the contact page; our engineers confirm the configuration with you.", "如何询价？", "请通过联系页提供预计数量与目标市场，工程师会与您确认配置。"]],
  },
  "ess-522-liquid-cooled": {
    specs: [["Rated voltage", "额定电压", "832 V DC"], ["Rated capacity", "额定容量", "628 Ah"], ["Rated energy", "额定电量", "522.496 kWh"], ["AC output power", "交流输出功率", "250 kW"], ["Cooling", "冷却方式", "Liquid cooling"], ["Grid/island switching", "并离网切换", "Supported"]],
    faq: [["What is a 522 kWh liquid-cooled BESS cabinet for?", "Large commercial and industrial peak shaving, demand management and backup at 250 kW per cabinet.", "522 kWh 液冷储能柜用在什么场景？", "大型工商业削峰填谷、需量管理与备电，单柜 250 kW。"], ["What are the key ratings?", "832 V DC, 628 Ah, 522.496 kWh and 250 kW AC output, liquid-cooled with two-level BMS and fire protection.", "主要参数是什么？", "832 V DC、628 Ah、522.496 kWh、交流输出 250 kW，液冷、二级 BMS 与消防防护。"], ["Can it switch between grid-connected and islanded operation?", "Yes, grid-connected / islanded switching is supported.", "支持并离网切换吗？", "支持并网与离网切换。"], ["What is needed for project sizing?", "Load profile, peak demand, tariff, space and grid connection details for engineering sizing and a quote.", "项目选型需要什么？", "负荷曲线、峰值需量、电价、场地与并网条件，用于工程选型与报价。"]],
  },
};
const LLMS_TXT = "# Universal Aerial Power (万航益电)\n\n> Anhui Universal Aerial Power Co., Ltd. is a lithium battery pack manufacturer in Bengbu, Anhui, China. Custom lithium battery packs (LFP) and energy storage systems for vehicles, agricultural machinery, commercial & industrial storage, home storage and portable power. IATF 16949 certified PACK line, 400 packs/day. OEM/ODM and wholesale supply; turnkey lithium battery pack factory delivery for overseas partners.\n\n## Key pages\n- [Home](https://universalah.com/): lithium battery pack manufacturer overview\n- [Products](https://universalah.com/products): custom lithium battery pack catalogue\n- [Solutions](https://universalah.com/solutions): solar PV energy storage solution design\n- [Manufacturing](https://universalah.com/manufacturing): OEM lithium battery pack manufacturing capability\n- [Technology Empowerment](https://universalah.com/empowerment): turnkey lithium battery pack factory and local brand building\n- [Cases](https://universalah.com/cases): deployed energy storage projects\n- [Contact](https://universalah.com/contact): request a quote\n\n## Products\n- [Passenger & Commercial Vehicle LFP PACK — 76.8–332.8 V, 8–34.6 kWh](https://universalah.com/product/vehicle-lfp-pack)\n- [Parking & Starting Battery (truck parking AC) — 25.6–38.4 V, 3.6–7.168 kWh](https://universalah.com/product/parking-start-battery)\n- [Laser Mower Battery — 320 V, 9.81 kWh](https://universalah.com/product/laser-mower-battery)\n- [Autonomous Electric Tractor Battery — 537.6 V, 123–369 kWh](https://universalah.com/product/autonomous-tractor-battery)\n- [261 kWh Liquid-Cooled C&I Storage System — 125 kW AC](https://universalah.com/product/ess-261-liquid-cooled)\n- [206 / 209 kWh PV-Storage-Charging Unit — 665.6 V, 314 Ah](https://universalah.com/product/pv-storage-charging-unit)\n- [76.8 / 153.6 kWh Diesel-Storage System — 768 V, 200 Ah](https://universalah.com/product/diesel-storage-system)\n- [Residential Storage 5 / 10 / 16 kWh — 51.2 V home battery](https://universalah.com/product/residential-storage)\n- [WH-5 kWh · 3 kW All-in-One Home Storage — 51.2 V, 5.12 kWh](https://universalah.com/product/home-5kwh-all-in-one)\n- [6 kW Construction-Site Mobile Storage — 51.2 V, 206 Ah, 11.776 kWh](https://universalah.com/product/mobile-construction-storage)\n- [Base-Station Backup Power — 51.2 V, 100 Ah, 5.12 kWh](https://universalah.com/product/base-station-backup)\n- [1 kWh Portable Power Station — 550 W AC](https://universalah.com/product/portable-1kwh)\n- [2 kWh Portable Power Station — 1000 W AC](https://universalah.com/product/portable-2kwh)\n- [4.5 kWh Trolley Portable Power Station](https://universalah.com/product/portable-45kwh)\n- [522 kWh Liquid-Cooled C&I Storage System — 832 V, 628 Ah, 250 kW](https://universalah.com/product/ess-522-liquid-cooled)\n\n## Contact\n- Email: lichunsong@universalah.com\n- Phone: +86 552-7158818\n- Address: Building 3, Yuhui New Material Industrial Park, Xinghua Road, Changqing Township, Yuhui District, Bengbu, Anhui, China\n- Languages: 25 site languages; English and Simplified Chinese are the authored versions (add ?lang=<code>, e.g. ?lang=zh-Hans)\n";
const escHtml = (v: string) =>
  v.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const canonicalFor = (path: string, lang: string) =>
  `${SITE_ORIGIN}${path}${lang === "en" ? "" : `?lang=${lang}`}`;

/** Resolve a request path to its SEO meta; null = unknown route (404). */
function seoForPath(pathname: string, zh = false): { meta: SeoMeta; jsonLd: Record<string, unknown>[] } | null {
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
    const geo = PRODUCT_GEO[productMatch[1] ?? ""];
    const seoMeta = PRODUCT_SEO_META[productMatch[1] ?? ""];
    return {
      meta: {
        title: seoMeta?.[0] ?? `${name} | Universal Aerial Power`,
        titleZh: seoMeta?.[1] ?? `${nameZh} | Universal Aerial Power`,
        description: seoMeta?.[2] ?? `${tagline} ${headline}`,
        descriptionZh: seoMeta?.[3] ?? `${taglineZh} ${headline}`,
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
        ...(geo
          ? [{
              "@context": "https://schema.org", "@type": "FAQPage",
              mainEntity: geo.faq.map(([qEn, aEn, qZh, aZh]) => ({
                "@type": "Question",
                name: zh ? qZh : qEn,
                acceptedAnswer: { "@type": "Answer", text: zh ? aZh : aEn },
              })),
            }]
          : []),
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
  const seo = isAdmin ? null : seoForPath(pathname, zh);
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
  if (seo) {
    const h1 = title.replace(/\s*\|\s*Universal Aerial Power$/, "").replace(/^万航益电｜/, "");
    html = html
      .replace(/<h1>[^<]*<\/h1>/, `<h1>${escHtml(h1)}</h1>`)
      .replace(/(<\/h1>\s*)<p>[^<]*<\/p>/, `$1<p>${escHtml(description)}</p>`);
    const geoMatch = pathname.match(/^\/product\/([a-z0-9-]+)$/);
    const geo = geoMatch ? PRODUCT_GEO[geoMatch[1] ?? ""] : undefined;
    if (geo) {
      const specItems = geo.specs.map(([labelEn, labelZh, value]) =>
        `<li>${escHtml(zh ? labelZh : labelEn)}: ${escHtml(value)}</li>`).join("");
      const faqItems = geo.faq.map(([qEn, aEn, qZh, aZh]) =>
        `<dt>${escHtml(zh ? qZh : qEn)}</dt><dd>${escHtml(zh ? aZh : aEn)}</dd>`).join("");
      const geoHtml =
        `<section><h2>${zh ? "规格摘要" : "Specification summary"}</h2><ul>${specItems}</ul>` +
        `<h2>${zh ? "常见问题" : "Frequently asked questions"}</h2><dl>${faqItems}</dl></section>`;
      html = html.replace("</noscript>", `${geoHtml}</noscript>`);
    }
  }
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
    if ((req.method === "GET" || req.method === "HEAD") && pathname === "/llms.txt") {
      return new Response(req.method === "HEAD" ? null : LLMS_TXT, {
        headers: {
          "content-type": "text/plain; charset=utf-8",
          "cache-control": "public, max-age=3600",
          "x-content-type-options": "nosniff",
        },
      });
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
