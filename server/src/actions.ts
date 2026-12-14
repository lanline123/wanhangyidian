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
