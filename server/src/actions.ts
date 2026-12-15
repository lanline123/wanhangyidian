import { defineAction, z, type ActionsModule, type Ctx } from "@hatch/space-sdk";
import { desc, eq } from "drizzle-orm";
import * as schema from "./schema";

export const LANGUAGES = [
  "en", "zh-Hans", "zh-Hant", "es", "hi", "ar", "fr", "pt", "ru", "ja",
  "de", "ko", "it", "tr", "id", "vi", "th", "pl", "nl", "ur", "bn", "fa",
  "uk", "ms", "fil",
] as const;

const languageEnum = z.enum(LANGUAGES);
const statusEnum = z.enum(["new", "read", "replied", "archived"]);

const inquiryOut = z.object({
  id: z.number(),
  name: z.string(),
  email: z.string(),
  company: z.string(),
  country: z.string(),
  application: z.string(),
  voltageCapacity: z.string(),
  quantity: z.string(),
  message: z.string(),
  locale: z.string(),
  status: statusEnum,
  createdAt: z.string(),
});

const articleOut = z.object({
  id: z.number(),
  title: z.string(),
  excerpt: z.string(),
  body: z.string(),
  language: z.string(),
  category: z.string(),
  published: z.boolean(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

function toInquiry(r: typeof schema.inquiries.$inferSelect) {
  return { ...r, createdAt: r.createdAt.toISOString() };
}
function toArticle(r: typeof schema.articles.$inferSelect) {
  return {
    ...r,
    published: r.published === 1,
    createdAt: r.createdAt.toISOString(),
    updatedAt: r.updatedAt.toISOString(),
  };
}

/** Admin actions are owner-only: the public site (shared/published copies and
 *  other viewers) must never read inquiry personal data or mutate content.
 *  Only submitInquiry and listArticles (published) stay public.
 *
 *  Two hosting modes share this contract:
 *  - Muse-hosted: the runtime identifies the site owner (ctx.viewer.isOwner);
 *    no password is involved and adminLogin/adminLogout are no-ops for the
 *    owner and refused for everyone else.
 *  - Standalone deployment (http://your-site/admin): standalone/server.ts
 *    intercepts adminSession/adminLogin/adminLogout and every admin action
 *    before dispatch, checking ADMIN_USERNAME / ADMIN_PASSWORD from the
 *    environment and a signed HttpOnly session cookie. Those handlers below
 *    never run there, so password login cannot be bypassed through them. */
function requireOwner(ctx: Ctx) {
  if (ctx.viewer?.isOwner !== true) {
    throw new Error("This area is only available to the site owner.");
  }
}

const adminSessionOut = z.object({
  authenticated: z.boolean(),
  mode: z.enum(["owner", "password", "none"]),
  passwordLoginConfigured: z.boolean(),
});

export const Actions = {
  adminSession: defineAction({
    description: "Reports whether the current visitor may use the admin area (Muse owner identity here; password session cookie on standalone deployment).",
    request: z.object({}),
    response: adminSessionOut,
    async handler(ctx) {
      if (ctx.viewer?.isOwner === true) {
        return { authenticated: true, mode: "owner" as const, passwordLoginConfigured: false };
      }
      return { authenticated: false, mode: "none" as const, passwordLoginConfigured: false };
    },
  }),

  adminLogin: defineAction({
    description: "Logs the administrator in with username and password on standalone deployment; on Muse hosting the owner identity is used instead.",
    request: z.object({
      username: z.string().trim().min(1).max(120),
      password: z.string().min(1).max(256),
    }),
    response: adminSessionOut,
    async handler(ctx) {
      if (ctx.viewer?.isOwner === true) {
        return { authenticated: true, mode: "owner" as const, passwordLoginConfigured: false };
      }
      throw new Error("账号或密码不正确。");
    },
  }),

  adminLogout: defineAction({
    description: "Logs the administrator out (clears the session cookie on standalone deployment).",
    request: z.object({}),
    response: z.object({ ok: z.boolean() }),
    async handler() {
      return { ok: true };
    },
  }),

  submitInquiry: defineAction({
    description: "Saves a visitor quote request / message from the public website so it can be read in the admin area.",
    request: z.object({
      name: z.string().trim().min(1).max(120),
      email: z.string().trim().email().max(200).transform((value) => value.toLowerCase()),
      company: z.string().trim().max(200).default(""),
      country: z.string().trim().min(1).max(120),
      application: z.string().trim().max(200).default(""),
      voltageCapacity: z.string().trim().max(200).default(""),
      quantity: z.string().trim().max(120).default(""),
      message: z.string().trim().max(4000).default(""),
      locale: languageEnum.default("en"),
      website: z.string().trim().max(200).default(""),
    }).refine((value) => value.message.length > 0 || value.voltageCapacity.length > 0, {
      message: "Please include a message or voltage / capacity requirement.",
      path: ["message"],
    }),
    response: z.object({ id: z.number() }),
    async handler(ctx, args) {
      // Bots that fill this visually hidden field receive a success-shaped
      // response, but no inquiry or personal data is stored.
      if (args.website) return { id: 0 };
      const inquiry = {
        name: args.name, email: args.email, company: args.company, country: args.country,
        application: args.application, voltageCapacity: args.voltageCapacity,
        quantity: args.quantity, message: args.message, locale: args.locale,
      };
      const db = ctx.db<typeof schema>();
      const [row] = await db
        .insert(schema.inquiries)
        .values({ ...inquiry, status: "new" })
        .returning({ id: schema.inquiries.id });
      if (!row) throw new Error("Could not save your message. Please try again.");
      ctx.invalidateQueries();
      return { id: row.id };
    },
  }),

  getSiteContent: defineAction({
    description: "Returns the admin-edited site-content override document (JSON string) the public site applies over its built-in content; empty object when nothing was customized.",
    request: z.object({}),
    response: z.object({ doc: z.string(), updatedAt: z.string().nullable() }),
    async handler(ctx) {
      const rows = await ctx.db<typeof schema>().select().from(schema.siteContent).limit(1);
      const row = rows[0];
      return { doc: row?.doc ?? "{}", updatedAt: row ? row.updatedAt.toISOString() : null };
    },
  }),

  saveSiteContent: defineAction({
    description: "Saves the whole site-content override document from the admin content editor (texts per language, image replacements, collection visibility/order and custom items); the public site reads it on every load.",
    request: z.object({ doc: z.string().max(12000000) }),
    response: z.object({ ok: z.boolean(), updatedAt: z.string() }),
    async handler(ctx, args) {
      requireOwner(ctx);
      let parsed: unknown;
      try { parsed = JSON.parse(args.doc); } catch { throw new Error("内容数据格式不正确，未保存。"); }
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
        throw new Error("内容数据格式不正确，未保存。");
      }
      const db = ctx.db<typeof schema>();
      const now = new Date();
      await db.insert(schema.siteContent)
        .values({ id: 1, doc: args.doc, updatedAt: now })
        .onConflictDoUpdate({ target: schema.siteContent.id, set: { doc: args.doc, updatedAt: now } });
      ctx.invalidateQueries();
      return { ok: true, updatedAt: now.toISOString() };
    },
  }),

  getOssConfig: defineAction({
    description: "Returns the admin OSS (object storage) settings for image uploads; the access key secret is never returned, only whether one is saved.",
    request: z.object({}),
    response: z.object({
      configured: z.boolean(),
      endpoint: z.string(),
      bucket: z.string(),
      accessKeyId: z.string(),
      hasSecret: z.boolean(),
      publicDomain: z.string(),
      prefix: z.string(),
      updatedAt: z.string().nullable(),
    }),
    async handler(ctx) {
      requireOwner(ctx);
      const rows = await ctx.db<typeof schema>().select().from(schema.ossConfig).limit(1);
      const row = rows[0];
      return {
        configured: Boolean(row?.endpoint && row?.bucket && row?.accessKeyId && row?.accessKeySecret),
        endpoint: row?.endpoint ?? "",
        bucket: row?.bucket ?? "",
        accessKeyId: row?.accessKeyId ?? "",
        hasSecret: Boolean(row?.accessKeySecret),
        publicDomain: row?.publicDomain ?? "",
        prefix: row?.prefix ?? "site-images",
        updatedAt: row ? row.updatedAt.toISOString() : null,
      };
    },
  }),

  saveOssConfig: defineAction({
    description: "Saves the admin OSS settings (endpoint, bucket, access keys, public domain, key prefix); an empty secret keeps the previously saved one.",
    request: z.object({
      endpoint: z.string().trim().max(200).default(""),
      bucket: z.string().trim().max(120).default(""),
      accessKeyId: z.string().trim().max(200).default(""),
      accessKeySecret: z.string().max(200).default(""),
      publicDomain: z.string().trim().max(300).default(""),
      prefix: z.string().trim().max(120).default("site-images"),
    }),
    response: z.object({ ok: z.boolean(), configured: z.boolean() }),
    async handler(ctx, args) {
      requireOwner(ctx);
      const db = ctx.db<typeof schema>();
      const rows = await db.select().from(schema.ossConfig).limit(1);
      const secret = args.accessKeySecret.trim() || rows[0]?.accessKeySecret || "";
      const values = {
        id: 1,
        endpoint: args.endpoint.replace(/^https?:\/\//i, "").replace(/\/+$/, ""),
        bucket: args.bucket,
        accessKeyId: args.accessKeyId,
        accessKeySecret: secret,
        publicDomain: args.publicDomain.replace(/\/+$/, ""),
        prefix: args.prefix.replace(/^\/+|\/+$/g, "") || "site-images",
        updatedAt: new Date(),
      };
      await db.insert(schema.ossConfig).values(values)
        .onConflictDoUpdate({ target: schema.ossConfig.id, set: values });
      ctx.invalidateQueries();
      return {
        ok: true,
        configured: Boolean(values.endpoint && values.bucket && values.accessKeyId && secret),
      };
    },
  }),

  uploadImageToOss: defineAction({
    description: "Uploads one admin image (data URL) to the configured OSS bucket and returns its public URL for use as a site image replacement.",
    request: z.object({
      slot: z.string().trim().min(1).max(120),
      dataUrl: z.string().min(1).max(12000000),
    }),
    response: z.object({ url: z.string(), key: z.string() }),
    async handler(ctx, args) {
      requireOwner(ctx);
      const rows = await ctx.db<typeof schema>().select().from(schema.ossConfig).limit(1);
      const cfg = rows[0];
      if (!cfg?.endpoint || !cfg.bucket || !cfg.accessKeyId || !cfg.accessKeySecret) {
        throw new Error("OSS 尚未配置完整，请先在后台「图片存储 OSS」里填写 endpoint、bucket 与密钥。");
      }
      const match = args.dataUrl.match(/^data:(image\/(?:jpeg|png|webp|gif));base64,([A-Za-z0-9+/=]+)$/);
      if (!match) throw new Error("图片格式不支持，请上传 JPG / PNG / WebP / GIF。");
      const contentType = match[1] ?? "image/jpeg";
      const ext = contentType === "image/png" ? "png" : contentType === "image/webp" ? "webp" : contentType === "image/gif" ? "gif" : "jpg";
      const bytes = Uint8Array.from(atob(match[2] ?? ""), (c) => c.charCodeAt(0));
      if (bytes.length === 0 || bytes.length > 8_000_000) {
        throw new Error("图片大小不合适（需小于 8 MB）。");
      }
      const safeSlot = args.slot.toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/^-+|-+$/g, "") || "image";
      const key = `${cfg.prefix}/${safeSlot}-${Date.now()}.${ext}`;
      const date = new Date().toUTCString();
      // Aliyun OSS signature V1: base64(HMAC-SHA1(secret, stringToSign)).
      const stringToSign = `PUT\n\n${contentType}\n${date}\n/${cfg.bucket}/${key}`;
      const cryptoKey = await crypto.subtle.importKey(
        "raw", new TextEncoder().encode(cfg.accessKeySecret),
        { name: "HMAC", hash: "SHA-1" }, false, ["sign"],
      );
      const signature = await crypto.subtle.sign("HMAC", cryptoKey, new TextEncoder().encode(stringToSign));
      const authorization = `OSS ${cfg.accessKeyId}:${btoa(String.fromCharCode(...new Uint8Array(signature)))}`;
      const host = `${cfg.bucket}.${cfg.endpoint}`;
      const res = await fetch(`https://${host}/${key.split("/").map(encodeURIComponent).join("/")}`, {
        method: "PUT",
        headers: { Authorization: authorization, Date: date, "Content-Type": contentType },
        body: bytes,
      });
      if (!res.ok) {
        const detail = (await res.text()).slice(0, 300);
        throw new Error(`OSS 上传失败（HTTP ${res.status}）。请检查 endpoint、bucket 与密钥权限。${detail ? ` ${detail}` : ""}`);
      }
      const base = cfg.publicDomain
        ? (/^https?:\/\//i.test(cfg.publicDomain) ? cfg.publicDomain : `https://${cfg.publicDomain}`)
        : `https://${host}`;
      return { url: `${base}/${key}`, key };
    },
  }),

  listInquiries: defineAction({
    description: "Lists visitor inquiries for the admin area, newest first.",
    request: z.object({ limit: z.number().int().positive().max(500).default(200) }),
    response: z.object({ inquiries: z.array(inquiryOut) }),
    async handler(ctx, args) {
      requireOwner(ctx);
      const rows = await ctx
        .db<typeof schema>()
        .select()
        .from(schema.inquiries)
        .orderBy(desc(schema.inquiries.id))
        .limit(args.limit);
      return { inquiries: rows.map(toInquiry) };
    },
  }),

  updateInquiryStatus: defineAction({
    description: "Marks an inquiry as new, read, replied, or archived in the admin area.",
    request: z.object({ id: z.number().int().positive(), status: statusEnum }),
    response: z.object({ ok: z.boolean() }),
    async handler(ctx, args) {
      requireOwner(ctx);
      await ctx
        .db<typeof schema>()
        .update(schema.inquiries)
        .set({ status: args.status })
        .where(eq(schema.inquiries.id, args.id));
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  deleteInquiry: defineAction({
    description: "Deletes an inquiry from the admin area.",
    request: z.object({ id: z.number().int().positive() }),
    response: z.object({ ok: z.boolean() }),
    async handler(ctx, args) {
      requireOwner(ctx);
      await ctx
        .db<typeof schema>()
        .delete(schema.inquiries)
        .where(eq(schema.inquiries.id, args.id));
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  listArticles: defineAction({
    description: "Lists published articles for the public Resources section, newest first.",
    request: z.object({ limit: z.number().int().positive().max(200).default(60) }),
    response: z.object({ articles: z.array(articleOut) }),
    async handler(ctx, args) {
      const rows = await ctx
        .db<typeof schema>()
        .select()
        .from(schema.articles)
        .where(eq(schema.articles.published, 1))
        .orderBy(desc(schema.articles.id))
        .limit(args.limit);
      return { articles: rows.map(toArticle) };
    },
  }),

  listAllArticles: defineAction({
    description: "Lists all articles including drafts for the admin area, newest first.",
    request: z.object({ limit: z.number().int().positive().max(500).default(200) }),
    response: z.object({ articles: z.array(articleOut) }),
    async handler(ctx, args) {
      requireOwner(ctx);
      const rows = await ctx
        .db<typeof schema>()
        .select()
        .from(schema.articles)
        .orderBy(desc(schema.articles.id))
        .limit(args.limit);
      return { articles: rows.map(toArticle) };
    },
  }),

  saveArticle: defineAction({
    description: "Creates an article (no id) or updates an existing one (with id), in one of the 25 site languages.",
    request: z.object({
      id: z.number().int().positive().optional(),
      title: z.string().trim().min(1).max(300),
      excerpt: z.string().trim().max(600).default(""),
      body: z.string().max(50000).default(""),
      language: languageEnum.default("en"),
      category: z.string().trim().max(80).default("Company News"),
      published: z.boolean().default(true),
    }),
    response: z.object({ id: z.number() }),
    async handler(ctx, args) {
      requireOwner(ctx);
      const db = ctx.db<typeof schema>();
      const values = {
        title: args.title,
        excerpt: args.excerpt,
        body: args.body,
        language: args.language,
        category: args.category,
        published: args.published ? 1 : 0,
        updatedAt: new Date(),
      };
      if (args.id) {
        await db.update(schema.articles).set(values).where(eq(schema.articles.id, args.id));
        ctx.invalidateQueries();
        return { id: args.id };
      }
      const [row] = await db
        .insert(schema.articles)
        .values(values)
        .returning({ id: schema.articles.id });
      if (!row) throw new Error("Could not save the article.");
      ctx.invalidateQueries();
      return { id: row.id };
    },
  }),

  deleteArticle: defineAction({
    description: "Deletes an article from the admin area.",
    request: z.object({ id: z.number().int().positive() }),
    response: z.object({ ok: z.boolean() }),
    async handler(ctx, args) {
      requireOwner(ctx);
      await ctx
        .db<typeof schema>()
        .delete(schema.articles)
        .where(eq(schema.articles.id, args.id));
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),
} satisfies ActionsModule;
