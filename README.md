# 万航益电官网 · Universal Aerial Power

安徽万航益电新能源有限公司（Anhui Universal Aerial Power Co., Ltd.）动力电池 PACK 与储能系统官网源码，面向海外市场，PC 与移动端（H5）响应式适配。

> 本仓库为 `lanline123/wanhangyidian` 的源码导出，内容与线上站点一致。仓库不包含任何密钥、令牌、访客询价数据或文章数据。

## 网站内容

多页面结构，每页一个重点：

- **首页** — 产品导向结构：三张场景图幻灯片轮播（车用动力电池系统、工商业储能、户用储能，统一固定高度 560 / 600 / 640px 不随图片跳动，图上只留标题、副标题——字号自适应各保持一行——与获取报价 / 查看产品，底部细进度线可点击切换，悬停 / 键盘聚焦暂停，`prefers-reduced-motion` 时不自动播放）、双业务线、主推产品、应用卡直达对应产品、OEM / ODM 定制流程、制造与质量、精选案例、FAQ / 资源、询价入口；产能 / 厂房面积 / 专利 / 认证等数字资质只在关于我们与制造与质量页展示，首页不放
- **关于我们** — 公司介绍与使命、关键数字、动力 / 储能双业务、制造实力、证书、战略合作
- **产品中心** — 10 款产品、5 大分类，支持按名称 / 型号 / 规格搜索（覆盖规格表中的电压、容量、电量、尺寸等，显示结果数）；详情页含规格表（额定电压 V、额定容量 Ah、额定能量 kWh 分列）
- **直达链接** — hash 路由（`#/page`、`#/product/<id>`、`#/article/<id>`、`#/admin`），可直接打开、分享，支持浏览器前进 / 后退；产品与文章详情同步页面标题、描述与 Open Graph 元信息，首页含 robots / OG / Twitter Card 元信息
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
- 正文内容为英文 + 中文完整版；其余 23 种语言界面已翻译、正文先回退英文，结构可继续补译（见 `client/src/i18n.ts` 与 `client/src/content.ts`）。

## 后台

中文后台界面（站内入口），站长专属：

- **询价管理** — 查看访客询价，关键词搜索、导出 CSV（UTF-8，含公式注入转义），标记新 / 已读 / 已回复 / 已归档，可删除；操作成功 / 失败有明确提示
- **询价校验** — 服务端校验国家必填、语言限 25 种站点语言、邮箱格式（小写归一）、留言与电压容量至少填一项；表单含 honeypot 隐藏字段防垃圾提交（机器人填值不入库）
- **文章管理** — 新建 / 编辑 / 发布 / 下线 / 删除文章，文章语言可选 25 种语言之一；前台资源中心优先显示当前语言文章，回退英文并标注语言

后台接口在服务端做站长身份校验（`server/src/actions.ts` 的 `requireOwner`），公开访客只能提交询价和读取已发布文章，不能读取询价个人信息。

## 技术栈

- React 19 + TypeScript（strict）
- Tailwind CSS v4
- TanStack Query
- 服务端 actions（类型化 RPC）+ Drizzle ORM + SQLite
- Zod 请求校验
- Bun 构建（`packageManager: bun@1.3.10`）

## 目录结构

```
.
├── client/
│   ├── index.html          # 入口 HTML
│   ├── build.mjs           # 客户端构建脚本
│   ├── tsconfig.json
│   └── src/
│       ├── App.tsx         # 页面与交互（多页面、后台）
│       ├── content.ts      # 公司 / 产品 / 方案 / 案例内容（英文 + 中文）
│       ├── i18n.ts         # 25 语言字典与国家→语言匹配
│       ├── api.ts          # 类型化 RPC 客户端
│       ├── main.tsx        # React 入口
│       ├── theme.css       # 主题（品牌深蓝 + 青色、6px 小圆角）
│       └── assets/         # 全部图片：logo、产品、应用、案例、工艺、证书等
├── server/
│   ├── tsconfig.json
│   └── src/
│       ├── actions.ts      # 服务端接口：询价、文章、后台校验
│       └── schema.ts       # Drizzle 数据表定义（inquiries / articles）
├── drizzle/                # SQLite 迁移（0001、0002）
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
- 数据库为 SQLite，表结构由 `drizzle/` 迁移创建（`inquiries`、`articles`）；运行时数据库文件（如 `app.db`）不入库，见 `.gitignore`。

## 部署注意事项（独立部署时必读）

脱离 Muse 运行时独立部署（如自有服务器 / 静态托管 + 自建后端）时，需要先做以下适配，仓库源码本身未做这些改造：

1. **替换 `@hatch/space-sdk`**：该包不在 npm 公开 registry，`bun install` 在外部环境会因本地文件路径不存在而失败。需将其替换为等价实现：客户端的 action RPC 与 QueryClient（`client/src/api.ts`、`client/src/main.tsx`）、服务端的 `defineAction` / `ctx.db` / 站长身份（`server/src/actions.ts`）、客户端构建（`client/build.mjs` 的 `buildClient`，可用 Vite 等替代）。
2. **后端与数据库**：自建 HTTP 服务承载询价 / 文章接口，SQLite 可沿用 `drizzle/` 迁移建表；后台必须加登录鉴权（现实现依赖运行时的站长身份判断，独立部署不可裸奔），询价含访客个人信息，接口与数据库文件不得公开。
3. **IP 语言匹配**：现实现由浏览器请求 `https://api.country.is/` 取国家码；正式部署建议改用 CDN / 反向代理的国家头（如 Cloudflare `CF-IPCountry`），并在隐私政策中说明。
4. **图片授权**：产品 / 应用 / 案例 / 工艺 / 证书图来自企业简介与公司提供素材；关于我们厂房图（`client/src/assets/about/factory-building-new.jpg`）与首页幻灯片三张场景图（`client/src/assets/hero/slide-vehicle-pack.jpg` 车用、`slide-ci-ess.jpg` 工商业储能、`slide-residential-ess.jpg` 户储）均为公司提供，另保留此前两张场景图文件（`slide-ess-solar-farm.jpg`、`slide-residential-solar.jpg`）备用。此前首页的搜索引擎产线图已移除，不再随源码导出；正式对外发布前仍建议逐张确认图片的商用授权并保留记录。
5. **环境变量与密钥**：本站源码不含任何密钥；独立部署新增的密钥只放 `.env`（已在 `.gitignore` 中忽略），不要提交进仓库。
6. **域名与 SEO**：已含 robots / Open Graph / Twitter Card 元信息与 hash 路由直达链接；独立部署时仍需补 sitemap、各语言 hreflang，并考虑 SSR / 预渲染（hash 路由的 SEO 完整度依赖服务端渲染）。

## 数据说明

- 访客询价与后台文章是运行时数据，存于部署环境的数据库，不随源码导出；新部署为空库，文章需在后台重新发布。
- `.gitignore` 已忽略 `node_modules`、构建产物（`dist`、`.space-build` 等）、`.env` 与本地数据库文件。
