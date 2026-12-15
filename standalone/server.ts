/**
 * Standalone deployment server for the Universal Aerial Power website.
 *
 * One zero-dependency Bun process serves everything on your own server:
 *   - the prebuilt front end (client/dist) at http://your-site/
 *   - the admin area at the real path http://your-site/admin
 *   - the inquiry / article API the front end calls (POST /actions)
 *   - /robots.txt as plain text (allow crawling, keep /admin and
 *     /actions out of search indexes, point at the sitemap),
 *     /sitemap.xml (home + the eight hash-routed pages),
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

/** index.html with the standalone marker the client checks for /admin. */
function indexResponse(): Response {
  const indexPath = join(STATIC_DIR, "index.html");
  if (!existsSync(indexPath)) {
    return new Response(
      "Front end not built yet: client/dist/index.html is missing. " +
      "Build the client first (see README), then restart this server.",
      { status: 503, headers: { "content-type": "text/plain; charset=utf-8" } },
    );
  }
  const html = readFileSync(indexPath, "utf8").replace(
    "</head>",
    "<script>window.__UAP_STANDALONE__=true;</script></head>",
  );
  return new Response(html, {
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "no-cache",
      "x-content-type-options": "nosniff",
      "referrer-policy": "strict-origin-when-cross-origin",
    },
  });
}

/** Sitemap fallback, identical to client/public/sitemap.xml: the home
 *  page plus the twelve hash-routed pages (about / products / scenario×4 /
 *  solutions / manufacturing / empowerment / cases / resources / contact). */
const SITEMAP_XML = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>https://universalah.com/</loc><changefreq>weekly</changefreq><priority>1.0</priority></url>
  <url><loc>https://universalah.com/#/about</loc><changefreq>monthly</changefreq><priority>0.8</priority></url>
  <url><loc>https://universalah.com/#/products</loc><changefreq>weekly</changefreq><priority>0.9</priority></url>
  <url><loc>https://universalah.com/#/scenario/vehicle</loc><changefreq>monthly</changefreq><priority>0.8</priority></url>
  <url><loc>https://universalah.com/#/scenario/commercial</loc><changefreq>monthly</changefreq><priority>0.8</priority></url>
  <url><loc>https://universalah.com/#/scenario/residential</loc><changefreq>monthly</changefreq><priority>0.8</priority></url>
  <url><loc>https://universalah.com/#/scenario/portable</loc><changefreq>monthly</changefreq><priority>0.8</priority></url>
  <url><loc>https://universalah.com/#/solutions</loc><changefreq>monthly</changefreq><priority>0.8</priority></url>
  <url><loc>https://universalah.com/#/manufacturing</loc><changefreq>monthly</changefreq><priority>0.8</priority></url>
  <url><loc>https://universalah.com/#/empowerment</loc><changefreq>monthly</changefreq><priority>0.9</priority></url>
  <url><loc>https://universalah.com/#/cases</loc><changefreq>monthly</changefreq><priority>0.7</priority></url>
  <url><loc>https://universalah.com/#/resources</loc><changefreq>weekly</changefreq><priority>0.7</priority></url>
  <url><loc>https://universalah.com/#/contact</loc><changefreq>monthly</changefreq><priority>0.8</priority></url>
</urlset>
`;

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
      const file = staticResponse(pathname);
      if (file && req.method === "GET") return file;
      return new Response(req.method === "HEAD" ? null : SITEMAP_XML, {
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

    // Canonical admin address: http://your-site/admin
    if (pathname === "/admin/") {
      return new Response(null, { status: 302, headers: { location: "/admin" } });
    }
    if (req.method === "GET" && (pathname === "/" || pathname === "/admin")) {
      return indexResponse();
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

    if (req.method === "GET") {
      const file = staticResponse(pathname);
      if (file) return file;
      // SPA fallback for extensionless paths (hash routing does the rest).
      if (!extname(pathname)) return indexResponse();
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
