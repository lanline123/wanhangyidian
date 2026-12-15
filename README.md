# 万航益电官网 · Universal Aerial Power

安徽万航益电新能源有限公司（Anhui Universal Aerial Power Co., Ltd.）动力电池 PACK 与储能系统官网源码，面向海外市场，PC 与移动端（H5）响应式适配。

> 本仓库为 `lanline123/wanhangyidian` 的源码导出，内容与线上站点一致。仓库不包含任何密钥、令牌、访客询价数据或文章数据。

## 网站内容

多页面结构，每页一个重点：

- **首页** — 产品导向结构：三张场景图幻灯片轮播（车用动力电池系统、工商业储能、户用储能，统一固定高度 560 / 600 / 640px 不随图片跳动，图上只留标题、副标题——字号自适应各保持一行——与获取报价 / 查看产品，底部细进度线可点击切换，悬停 / 键盘聚焦暂停，`prefers-reduced-motion` 时不自动播放）、双业务线、主推产品、应用卡直达对应产品、OEM / ODM 定制流程、制造与质量、精选案例、FAQ / 资源、询价入口；产能 / 厂房面积 / 专利 / 认证等数字资质只在关于我们与制造与质量页展示，首页不放
- **关于我们** — 公司介绍与使命、关键数字、动力 / 储能双业务、制造实力、证书、战略合作
- **产品中心** — 10 款产品、5 大分类，支持按名称 / 型号 / 规格搜索（覆盖规格表中的电压、容量、电量、尺寸等，显示结果数）；详情页含规格表（额定电压 V、额定容量 Ah、额定能量 kWh 分列）
- **直达链接** — hash 路由（`#/page`、`#/product/<id>`、`#/article/<id>`），可直接打开、分享，支持浏览器前进 / 后退；产品与文章详情同步页面标题、描述与 Open Graph 元信息，首页含 robots / OG / Twitter Card 元信息；每页恰一个语义 H1（首页主标题、各内页页头标题、产品/文章标题，原始 HTML 另含静态兜底 H1 供爬虫与无 JS 访问）。根目录 `/robots.txt` 允许抓取并屏蔽 `/admin`、`/actions`，并以 `Sitemap:` 行指向 `/sitemap.xml`（首页 + 关于/产品/4 个场景/解决方案/制造能力/技术赋能/案例/新闻/联系共 13 页，hash 路由地址）；站点图标为 logo 飞鸟 `/favicon.png` + `/favicon.ico`，分享预览图为 `/og-image.jpg`（1200×630，`og:image` / `twitter:image` 指向 `https://universalah.com/og-image.jpg`，`canonical` 与 `og:url` 为 `https://universalah.com/`；源文件均在 `client/public/`，构建时拷入 `client/dist/` 根目录，独立部署服务器亦直接返回，正式域名 universalah.com）。后台为真实路径 `/admin`（独立部署时 `http://网站/admin`，见下文）
- **解决方案与应用** — 工商业储能、光储充、户用储能、农机 / 物流车 / 低速车等应用场景
- **制造与质量** — 产能、生产工艺、核心技术、测试设备、资质认证
- **案例** — 已落地运行的储能与站点项目（合作 / 集团项目单独标注）
- **资源中心** — 后台发布的文章列表
- **联系 / 获取报价** — 询价表单（姓名、工作邮箱、公司、国家、应用、电压容量、数量、留言）

公司资料、产品规格、案例与图片来自企业简介（A06.pdf）；规格按简介原文刊载，简介中存疑的数据（如案例节约金额笔误）未上站。

## 25 种语言

界面支持 25 种语言：English、简体中文、繁體中文、Español、हिन्दी、العربية、Français、Português、Русский、日本語、Deutsch、한국어、Italiano、Türkçe、Bahasa Indonesia、Tiếng Việt、ไทย、Polski、Nederlands、اردو、বাংলা、فارسی、Українська、Bahasa Melayu、Filipino。

- 首次访问按访问者 IP 所在国家自动匹配语言（仅取国家码选语言，不保存、不展示 IP）；手动选择优先并持久保存；其次回退浏览器语言，最后英文。
- 阿拉伯语、乌尔都语、波斯语为 RTL 布局。
- 25 种语言正文全部补全，不再回退英文：产品、方案、案例、关于、制造、新闻界面、联系与后台提示均逐语言翻译，规格数字与单位不变，阿语/乌尔都语/波斯语 RTL 排版（见 `client/src/i18n.ts`、`client/src/content.ts` 与 `client/src/translations.ts`）。后台发布的文章正文仍按文章所选语言展示。

## 后台（/admin）

后台访问地址为网站根路径下的 **`/admin`**，即部署后打开 `http://网站/admin`（页脚「Admin · 后台」入口也会跳到该地址）。后台界面跟随当前所选站点语言（含 RTL），管理员专属：

- **询价管理** — 查看访客询价，关键词搜索、导出 CSV（UTF-8，含公式注入转义），标记新 / 已读 / 已回复 / 已归档，可删除；操作成功 / 失败有明确提示
- **询价校验** — 服务端校验国家必填、语言限 25 种站点语言、邮箱格式（小写归一）、留言与电压容量至少填一项；表单含 honeypot 隐藏字段防垃圾提交（机器人填值不入库）
- **文章管理** — 新建 / 编辑 / 发布 / 下线 / 删除文章，文章语言可选 25 种语言之一；前台新闻页优先显示当前语言文章，回退英文并标注语言
- **全站内容** — 每个模块都可自定义：各页面文案（25 种语言）、产品与规格表、解决方案 / 应用、制造、技术赋能与重点市场、案例、联系 / 询价表单、导航 / 页脚、公司信息均可逐条改写；每张图片可上传替换、随时恢复原图；产品 / 案例 / 应用 / 市场列表可显隐、排序、新增与删除自定义条目；邮箱、电话、标语与两位业务联系人（姓名 / 微信 / 手机号，前台联系页展示）为可编辑设置。改动以覆盖层文档存数据库（`site_content` 表），未改动时前台与原始内容完全一致；可逐条恢复或一键重置全部，并可导出 / 导入 `site-content.json`（仓库内 `github-export/` 目录做版本管理，见该目录 README）

两种托管方式共用同一套后台界面与接口，鉴权方式不同：

- **独立部署（自有服务器）** — 管理员账号密码登录。账号密码由环境变量 `ADMIN_USERNAME` / `ADMIN_PASSWORD` 配置（见「独立部署」），登录成功后服务端下发签名过的 HttpOnly 会话 cookie（有效期 7 天，`SameSite=Lax`，HTTPS 下自动加 `Secure`）；未登录时 `/admin` 只显示登录表单，询价读取/状态变更/删除、文章读取/保存/删除等后台接口一律返回 401 拦截，登录失败有次数限制（同一 IP 15 分钟内最多 10 次）。公开访客只能提交询价和读取已发布文章。
- **Muse 托管** — 沿用站长身份校验（`server/src/actions.ts` 的 `requireOwner`），站长打开后台直接可用，无需账号密码；其他访客无后台权限。

## 技术栈

- React 19 + TypeScript（strict）
- Tailwind CSS v4
- TanStack Query
- 服务端 actions（类型化 RPC）+ Drizzle ORM + SQLite
- Zod 请求校验
- Bun 构建（`packageManager: bun@1.3.10`）
- 图片：全站照片已转 WebP 并按展示尺寸压缩（`client/src/assets/` 约 9.2 MB、单张最大约 260 KB；预构建 `client/dist/` 约 12.3 MB，其中 JS 约 3.1 MB），适合网络传输；logo 与 favicon 保留 PNG，分享图 `og-image.jpg` 约 99 KB

## 目录结构

```
.
├── client/
│   ├── index.html          # 入口 HTML
│   ├── build.mjs           # 客户端构建脚本
│   ├── tsconfig.json
│   └── src/
│       ├── App.tsx         # 页面与交互（多页面、后台）
│       ├── AdminContent.tsx # 后台「全站内容」编辑器（文案 / 图片 / 列表 / 设置）
│       ├── cms.ts          # 全站内容覆盖层：应用覆盖文档到前台
│       ├── cms-catalog.ts  # 可编辑文案 / 图片 / 列表目录
│       ├── content.ts      # 公司 / 产品 / 方案 / 案例内容（英文 + 中文）
│       ├── i18n.ts         # 25 语言字典与国家→语言匹配
│       ├── api.ts          # 类型化 RPC 客户端
│       ├── main.tsx        # React 入口
│       ├── theme.css       # 主题（品牌深蓝 + 青色、6px 小圆角）
│       └── assets/         # 全部图片：logo、产品、应用、案例、工艺、证书等
├── server/
│   ├── tsconfig.json
│   └── src/
│       ├── actions.ts      # Muse 托管版服务端接口：询价、文章、全站内容、站长校验
│       └── schema.ts       # Drizzle 数据表定义（inquiries / articles / site_content）
├── standalone/
│   └── server.ts           # 独立部署服务器：静态站点 + /admin 登录 + 询价/文章/全站内容接口（零依赖，Bun 运行）
├── client/dist/            # 预构建前台产物（随仓库导出，独立部署直接使用）
├── drizzle/                # SQLite 迁移（0001、0002、0003 全站内容）
├── github-export/          # 后台导出的 site-content.json 存放处（版本管理）
├── .env.example            # 独立部署环境变量示例（管理员账号密码等）
├── package.json
├── bun.lock
├── bunfig.toml
├── tsconfig.base.json
├── space.json              # Muse 运行时元信息（名称 / slug / 入口）
└── icon.webp               # 站点图标
```

## 本地运行与构建

本站原运行于 Muse Web Artifact 运行时，依赖 `@hatch/space-sdk`（`package.json` 中为本地文件依赖 `file:/opt/hatch/skills/spaces/ts-runtime/dist/space-sdk.tgz`）。在该运行时环境内：

```bash
bun install
bun run typecheck   # 客户端 + 服务端类型检查
bun run build       # 构建服务端 actions 与客户端静态产物
```

- `bun run build:server` — 打包 `server/src/actions.ts` 到 `server/dist/actions.js`
- `bun run build:client` — 通过 SDK 构建客户端到 `client/dist/`
- 数据库为 SQLite，表结构由 `drizzle/` 迁移创建（`inquiries`、`articles`、`site_content`）；运行时数据库文件（如 `app.db`）不入库，见 `.gitignore`。

## 独立部署（自有服务器）

仓库自带零依赖独立部署服务器 `standalone/server.ts`（仅用 Bun 内置能力，无需 `bun install`），一个进程同时提供前台站点、`/admin` 后台登录与询价/文章接口，数据存 SQLite。服务器需安装 [Bun](https://bun.sh)。

```bash
git clone <本仓库> && cd wanhangyidian
cp .env.example .env   # 编辑 .env，填写管理员账号密码等（见下表）
bun --env-file=.env standalone/server.ts
# 或：bun run start（同样读取当前环境变量）
```

启动后：

- 前台：`http://网站/`（默认监听 `0.0.0.0:3000`，用 `PORT` 修改；正式环境建议前面加 Nginx/Caddy 反向代理到 3000 端口并启用 HTTPS）
- 后台：**`http://网站/admin`**，用 `.env` 里配置的管理员账号密码登录；未登录只能看到登录表单，后台接口返回 401
- 健康检查：`GET /healthz`

环境变量（见 `.env.example`，真实 `.env` 已被 `.gitignore` 忽略，切勿提交）：

| 变量 | 必填 | 说明 |
| --- | --- | --- |
| `ADMIN_USERNAME` | 是 | 管理员账号，如 `admin` |
| `ADMIN_PASSWORD` | 是 | 管理员密码，请用强密码；未设置时后台登录禁用、后台接口全部拦截 |
| `ADMIN_SESSION_SECRET` | 建议 | 签名会话 cookie 的长随机字符串；不设则由账号密码派生（改密码即让旧会话失效） |
| `PORT` / `HOST` | 否 | 监听端口/地址，默认 `3000` / `0.0.0.0` |
| `DATABASE_PATH` | 否 | SQLite 文件路径，默认 `data/site.db`（自动建表，含访客个人信息，请勿公开、定期备份） |
| `COOKIE_SECURE` | 否 | 设为 `1` 时会话 cookie 始终带 `Secure`（经 HTTPS 反向代理时也会自动识别） |

说明：

- 前台使用仓库内预构建的 `client/dist/`（随源码一并导出），克隆后即可部署；修改 `client/src` 源码后需重新构建 `client/dist`（构建依赖 Muse 的 `@hatch/space-sdk`，见「本地运行与构建」；该包不在 npm 公开 registry，外部环境 `bun install` 会因本地文件路径不存在而失败——这是目前重新构建前台的唯一限制，独立部署运行本身不受影响）。
- 询价/文章接口与 Muse 托管版同名同形（`POST /actions`），校验规则一致；后台接口（询价读取/状态/删除、文章全量读取/保存/删除）必须带登录会话 cookie，未登录返回 401。
- **IP 语言匹配**：现实现由浏览器请求 `https://api.country.is/` 取国家码；正式部署可改用 CDN / 反向代理的国家头（如 Cloudflare `CF-IPCountry`），并在隐私政策中说明。
- **图片授权**：产品 / 应用 / 案例 / 工艺 / 证书图来自企业简介与公司提供素材；正式对外发布前建议逐张确认图片的商用授权并保留记录。
- **域名与 SEO**：已含 `/robots.txt`（允许抓取、屏蔽 `/admin` 与 `/actions`、含 Sitemap 行）、`/sitemap.xml`（13 页）、飞鸟 favicon（png + ico）、`canonical` + `og:url`（https://universalah.com/）、分享预览图 `og:image` / `twitter:image`（/og-image.jpg，1200×630）、每页一个语义 H1、robots / Open Graph / Twitter Card 元信息与 hash 路由直达链接；仍可补各语言 hreflang，并考虑 SSR / 预渲染（hash 路由的 SEO 完整度依赖服务端渲染）。

## 数据说明

- 访客询价与后台文章是运行时数据，存于部署环境的数据库（Muse 托管版为运行时数据库，独立部署为 `data/site.db`），不随源码导出；新部署为空库，文章需在后台重新发布。
- `.gitignore` 已忽略 `node_modules`、`.env`、本地数据库与 `data/`；`client/dist/` 预构建前台有意随仓库导出，供独立部署直接使用。
