import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const inquiries = sqliteTable("inquiries", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  email: text("email").notNull(),
  company: text("company").notNull().default(""),
  country: text("country").notNull().default(""),
  application: text("application").notNull().default(""),
  voltageCapacity: text("voltage_capacity").notNull().default(""),
  quantity: text("quantity").notNull().default(""),
  message: text("message").notNull().default(""),
  locale: text("locale").notNull().default("en"),
  status: text("status", { enum: ["new", "read", "replied", "archived"] })
    .notNull()
    .default("new"),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

/** Singleton row (id = 1): the admin-edited site-content override document
 *  (JSON). Empty/absent = the site renders its built-in content unchanged. */
export const siteContent = sqliteTable("site_content", {
  id: integer("id").primaryKey(),
  doc: text("doc").notNull().default("{}"),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

/** Singleton row (id = 1): Aliyun OSS settings for admin image uploads.
 *  The access key secret is stored server-side only and never returned to
 *  the client (getOssConfig reports only whether one is set). */
export const ossConfig = sqliteTable("oss_config", {
  id: integer("id").primaryKey(),
  endpoint: text("endpoint").notNull().default(""),
  bucket: text("bucket").notNull().default(""),
  accessKeyId: text("access_key_id").notNull().default(""),
  accessKeySecret: text("access_key_secret").notNull().default(""),
  publicDomain: text("public_domain").notNull().default(""),
  prefix: text("prefix").notNull().default("site-images"),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const articles = sqliteTable("articles", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  title: text("title").notNull(),
  excerpt: text("excerpt").notNull().default(""),
  body: text("body").notNull().default(""),
  language: text("language").notNull().default("en"),
  category: text("category").notNull().default("Company News"),
  published: integer("published").notNull().default(1),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});
