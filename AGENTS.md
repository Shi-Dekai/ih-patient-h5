# AGENTS.md

## 项目概览

这是一个患者端 H5 项目，仓库名为 `ih-patient-h5`，`package.json` 中项目名为 `ih-patient-h5-chunan-idc`。从现有页面、接口命名和文案来看，它面向“互联网医院/专病管理”场景，核心能力包括：

- 患者登录与鉴权
- 首页任务打卡与特色服务
- 健康提醒
- 健康画像 / 健康监测
- 报告查询 / 病历查询
- 家人管理
- 我的 / 健康档案 / 指标趋势 / 管理方案 / 检验检查等

README 只有一句“患者端-专病”，仓库内的真实信息主要分散在路由、页面目录、接口封装和环境配置中。

## 技术栈

- 框架：`Vue 3`
- 构建工具：`Vite 6`
- 语言：`TypeScript`
- 页面写法：以 `TSX` 为主，少量 `.vue` 文件
- 路由：`vue-router 4`
- 状态管理：`Pinia`
- UI 基础：`Vant 4`
- 样式：`SCSS`
- 原子化样式：`UnoCSS`
- 图表：`ECharts`
- 工具库：`@vueuse/core`、`dayjs`
- 请求库：`axios`
- 调试工具：`eruda`、`vconsole`
- 加密/签名：`gupo-gm-crypto`
- 私有能力：`gupo-sdk-ykb`、`gupo-utils`、`gupo-vue3-persistedstate`

代码形态上，当前仓库里大约有：

- `136` 个 `tsx` 文件
- `80` 个 `ts` 文件
- `4` 个 `vue` 文件
- `92` 个 `scss` 文件

这说明项目主要是“Vue 3 + TSX 组件式页面”风格，而不是传统 SFC 为主的写法。

## 运行与构建

### 包管理

虽然 `engines` 里写了 Node 版本要求 `>18.18`，并且明确提示“请使用 yarn 来安装”，但脚本里仍混用了 `npm run` 与 `yarn`。实际协作时建议遵循仓库约定：

- 安装依赖优先使用 `yarn`
- Node 版本至少 `18.18+`

### 常用脚本

- 本地开发：`yarn dev`
- 测试环境启动：`yarn serve:stage`
- 生产模式启动：`yarn serve:prod`
- 构建：`yarn build`
- 测试环境构建：`yarn build:stage`
- 生产环境构建：`yarn build:prod`
- 另一个生产变体：`yarn build:aliyun3`
- 预览：`yarn preview`
- 类型检查：`yarn lint:type-check`
- ESLint 修复：`yarn lint:eslint`
- 文件命名检查：`yarn lint:ls-lint`

### 发布相关

仓库内使用 `gupo-deploy`，并依赖 `env/` 下的环境变量：

- `yarn deploy`
- `yarn deploy:prod`
- `yarn deploy:all`

## 环境配置

环境文件位于 `env/`：

- `env/.env`
- `env/.env.development`
- `env/.env.staging`
- `env/.env.production`
- `env/.env.production-ys`

### 默认配置特点

- 默认端口：`23355`
- 默认页面标题：`健康大脑`
- 默认存储 key：`ih-patient-h5`
- 默认公共路径：`./`
- 默认设计宽度：`375`
- 默认开启 gzip 压缩
- 默认开启版本轮询插件

### 开发环境

开发环境 API 地址为：

- `VITE_APP_API_URL=/std-patient-api`

Vite dev server 里还配置了代理：

- `/std-patient-api` 代理到 `https://uat-api.group-ds.com/std-patient-api-cx`

这意味着本地开发时，请求通常先走本地代理，再转发到测试环境接口。

### 生产相关

生产环境使用：

- `VITE_APP_API_URL=/std-patient-api`
- 微信 AppID 已配置
- 默认删除 `console.log`

另有一个 `production-ys` 变体：

- `VITE_APP_API_URL=/std-patient-api-ys`

## 构建配置

Vite 配置文件是 [`vite.config.mts`](/home/sdk/workspaceLinux/ih-patient-h5/vite.config.mts)。

### 主要特点

- 使用自定义插件工厂 `createVitePlugins`
- 支持 Vue、Vue JSX、UnoCSS、环境类型生成、Inspect
- 按环境可选启用：
    - 自动导入
    - 本地 HTTPS 证书
    - Legacy 兼容
    - 版本轮询
    - 打包压缩
    - 打包分析

### 别名

- `@src` -> `src`
- `@gupo-mobile/ui` -> 本地 UI 子模块开发目录
- `@gupo-mobile/ui/lib` -> 本地 UI 子模块开发目录

这表示当前项目不仅依赖发布后的 UI 包，也支持直接连到本地子模块源码/产物进行联调。

### 打包拆包

手动拆分了多个 chunk：

- `vant`
- `dayjs`
- `eruda`
- `vconsole`
- `echarts`
- `vueuse`
- `vue_vendors`
- `gupo_vendors`
- `gupo_icons`

### 样式注入

所有 `scss` 默认注入：

- `@src/styles/theme/index.scss`

也就是说，全局主题变量在任何 `scss` 文件中都可直接使用。

## UI 子模块

仓库里存在一个 Git submodule / workspace 风格的私有 UI 库：

- `packages/standard-mobile`

从其 `package.json` 和 `README` 看，这是一个基于 Vant 的移动端业务组件库，项目内通过以下方式接入：

- 直接引入 `@gupo-mobile/ui/lib/index.css`
- Vite alias 指向本地 UI 开发目录
- 根仓库内有一套 `ui:*` 脚本，用于初始化、更新、安装和构建该子模块

常用脚本包括：

- `yarn ui:init`
- `yarn ui:update`
- `yarn ui:install`
- `yarn ui:dev`
- `yarn ui:build`

如果页面样式或业务基础组件行为异常，需要同时考虑主仓库和 `packages/standard-mobile` 子模块两边。

## 项目入口与启动链路

入口文件是 [`src/main.ts`](/home/sdk/workspaceLinux/ih-patient-h5/src/main.ts)：

- 创建 Vue 应用
- 注册 `router`
- 注册 `store`
- 引入全局样式
- 引入 UI 库样式
- 引入 `virtual:uno.css`
- 引入调试插件

根组件是 [`src/App.vue`](/home/sdk/workspaceLinux/ih-patient-h5/src/App.vue)：

- 页面主体是 `RouterView`
- 使用 `Transition`
- 根据路由 `meta.keepAlive` 动态计算 `KeepAlive` 白名单
- 初始化 `app` store（主要是老人模式主题）

## 路由结构

路由入口在 [`src/router/index.ts`](/home/sdk/workspaceLinux/ih-patient-h5/src/router/index.ts)：

- 自动聚合 `src/router/modules/*.ts`
- 使用 `createWebHashHistory()`
- 默认首页重定向到 `/home`
- 404 重定向到 `Error`

### 路由模块

- `auth.ts`
    - `/auth`
    - `/error`
- `login.ts`
    - `/login/dev`
    - `/login/third`
    - `/login/identify`
    - `/login/userInfo`
- `home.ts`
    - `/home`
    - 一系列任务详情页
    - `/healthProfile`
    - `/community`
    - `/community/detail`
- `healthRemind.ts`
    - `/healthRemind`
- `family.ts`
    - `/family`
    - `/family/add`
- `medicalHistory.ts`
    - `/medicalHistory`
    - 门诊 / 住院 / 检验 / 体检 / 影像及影像浏览
- `user.ts`
    - `/user`
    - 健康档案、设置、反馈、个性化评估、管理方案、指标趋势、检验检查、药物处方、诊疗记录、疾病风险评估等

### 导航体验

- 采用 Hash 路由，适合 H5 嵌入和较弱服务器改造要求的部署方式
- 某些页面开启 `keepAlive`
- `scrollBehavior` 在缓存页恢复滚动位置，否则回到顶部

## 路由守卫与登录逻辑

文件：[`src/router/routerGuard.ts`](/home/sdk/workspaceLinux/ih-patient-h5/src/router/routerGuard.ts)

这是项目非常关键的“入口总控”。

### 守卫里做了什么

每次路由切换前：

- 初始化 `gupo-gm-crypto`
- 从 URL query 读取 `disease_code` 和 `scene_code`
- 如果命中，就写入全局 `diseaseParams`
- 非白名单路由必须登录

### 未登录时的分流

未登录用户访问非白名单页时，守卫会按顺序判断：

- URL 中有 `cdk`，跳到 `LoginIdentify`
- URL 中有 `devmode`，跳到 `LoginDev`
- 若当前是微信环境并且启用了相关调试/加密条件：
    - 有 `code` 就走微信登录
    - 没有 `code` 就发起微信授权跳转
- 兜底进入 `LoginIdentify`

### 已登录时

- 若 token 存在但用户信息为空，会自动请求 `userGet()`

### 一个协作层面的重点

项目的“病种/场景”是全局上下文，不只是页面参数。很多请求都会自动携带：

- `disease_code`
- `scene_code`

改接口或改页面时，不能忽略这两个字段对数据范围的影响。

## 状态管理

Pinia 入口在 [`src/store/index.ts`](/home/sdk/workspaceLinux/ih-patient-h5/src/store/index.ts)。

目前核心 store 在 `src/store/modules/`：

### `app`

文件：[`src/store/modules/app.ts`](/home/sdk/workspaceLinux/ih-patient-h5/src/store/modules/app.ts)

职责：

- 管理老人模式 `elderMode`
- 管理全局病种参数 `diseaseParams`
- 持久化到本地存储
- 监听老人模式并切换 `document.documentElement.dataset.theme`

默认病种参数：

- `disease_code: 'LUNG'`
- `scene_code: 'LUNGCANCER'`

### `user`

文件：[`src/store/modules/user.ts`](/home/sdk/workspaceLinux/ih-patient-h5/src/store/modules/user.ts)

职责：

- 管理 `user`
- 管理 `token`
- 管理 `manageInfo`
- 拉取用户信息
- 处理多种登录方式
- 退出登录时清空请求与本地状态

已实现的登录方式：

- 密码登录
- 身份登录 / CDK 登录
- 微信 code 登录
- 微信 openid 绑定登录
- 医快报 / YKB 登录

### `config`

文件：[`src/store/modules/config.ts`](/home/sdk/workspaceLinux/ih-patient-h5/src/store/modules/config.ts)

职责：

- 拉取模板配置 `getConfigs`
- 缓存在本地存储中

## 接口层设计

### API 入口

当前显式 API 模块不多，集中在：

- [`src/api/modules/auth.ts`](/home/sdk/workspaceLinux/ih-patient-h5/src/api/modules/auth.ts)
- [`src/api/modules/config.ts`](/home/sdk/workspaceLinux/ih-patient-h5/src/api/modules/config.ts)

但这并不代表业务接口少。大量业务页面各自带有 `server.ts`，例如：

- `src/views/Home/**/server.ts`
- `src/views/HealthRemind/server.ts`
- `src/views/MedicalHistory/server.ts`
- `src/views/User/**/server.ts`

也就是说，这个项目的接口组织方式是：

- 通用登录/配置接口放在 `src/api/modules`
- 业务页面专属接口更常直接放在页面旁边的 `server.ts`

### 请求封装

文件：[`src/utils/request/index.ts`](/home/sdk/workspaceLinux/ih-patient-h5/src/utils/request/index.ts)

特征如下：

- 基于 `axios.create`
- `baseURL` 来自 `VITE_APP_API_URL`
- 超时时间 `120s`
- 接入 `gupo-gm-crypto` 拦截器
- 统一处理 loading / toast / token 失效 / 网络错误
- 提供普通请求 `request`
- 提供延迟可取消请求 `requestDelay`

### 认证拦截器

文件：[`src/utils/request/interceptors/auth.ts`](/home/sdk/workspaceLinux/ih-patient-h5/src/utils/request/interceptors/auth.ts)

它会自动做两件事：

- 若有 token，则写入 `Authorization`
- 自动把 `diseaseParams` 合并进请求

规则是：

- `GET` / `DELETE` 合并到 `params`
- 其他方法合并到 `data`

这是一条非常重要的项目约定。若后续接口要求和这里冲突，需要优先检查拦截器，而不是只看调用方。

### 自动取消重复请求

文件：[`src/utils/request/interceptors/autoCancel.ts`](/home/sdk/workspaceLinux/ih-patient-h5/src/utils/request/interceptors/autoCancel.ts)

特点：

- 使用 `AbortController`
- 默认会取消同 key 的旧请求
- 配置了 `multiple` 的请求允许并发
- 路由切换或登出时可以统一清理 pending 请求

## 业务页面分布

`src/views/` 是核心业务目录，按领域拆分明显。

### `Home`

- 首页
- 任务日历
- 特色服务
- 多种任务打卡详情
    - 问卷
    - 宣教
    - 血压
    - 血糖
    - 饮食
    - 运动
    - 腰围
    - 体重体脂
    - 复查计划

首页组件 [`src/views/Home/index.tsx`](/home/sdk/workspaceLinux/ih-patient-h5/src/views/Home/index.tsx) 显示：

- 顶部头部信息
- `GpmTabs`
- “任务日历 / 特色服务” 双 tab
- 底部 `GlobalTabbar`

### `HealthRemind`

- 健康提醒首页
- 提醒卡片
- 部分详情页

### `HealthProfile`

- 健康画像主页面
- Tab 维度包括：
    - 生活习惯
    - 健康监测
    - 风险预测
    - 住院医疗
    - 健康分析
    - 自我管理

### `HealthMonitor`

- 健康监测
- 血压 / 血糖 / 体重等记录与图表

### `MedicalHistory`

- 报告查询 / 病历查询
- 包含门诊、住院、检验、体检、影像
- 支持按医院、类型、日期筛选

这个模块业务相对重，页面内有较多本地状态与聚合逻辑。

### `Family`

- 我的家人
- 添加家人

### `Community`

- 社区
- 文章 / 详情

### `User`

- 我的主页
- 健康档案
- 设置
- 用户隐私协议
- 留言反馈
- 个性化评估
- 管理方案
- 指标趋势
- 检验检查
- 药物处方
- 诊疗记录
- 疾病风险评估

`User` 首页 [`src/views/User/index.tsx`](/home/sdk/workspaceLinux/ih-patient-h5/src/views/User/index.tsx) 还包含：

- 患者基础信息展示
- 病种切换弹窗
- 健康档案快捷入口
- 指标趋势快捷入口
- 菜单卡片区域
- 底部 tabbar

### `Login` / `Auth`

- 开发登录
- 身份登录
- 三方登录
- 用户信息补充
- 鉴权中间页
- 错误页

## 组件、Hooks、工具层

### 公共组件

`src/components/` 下可以看到一些高频复用组件：

- `GlobalTabbar`
- `GlobalAvatar`
- `GlobalCard`
- `GlobalDoctorItem`
- `GlobalFrame`
- `FamilySwitch`
- `GaugeChart`
- `ChartLine`
- `IndicatorTrendsChart`
- `BodyBubble`
- `UI`

其中 `UI` 是项目自身再封装的一层通用 UI。

### Hooks

`src/hooks/` 目前主要有：

- `useKeepScroll`
- `useOSSUpload`
- `usePopup`

可见项目内对弹窗、滚动保留、上传有一定复用抽象。

### 工具函数

`src/utils/` 涵盖：

- 组件命名/创建工具
- 配置读取
- dialog / toast
- 字典常量
- ECharts 初始化辅助
- 错误处理
- 本地存储
- 时间处理
- 微信相关
- YKB 相关
- 请求封装

## 样式与主题

全局样式入口主要有：

- [`src/styles/global.scss`](/home/sdk/workspaceLinux/ih-patient-h5/src/styles/global.scss)
- [`src/styles/reset.css`](/home/sdk/workspaceLinux/ih-patient-h5/src/styles/reset.css)
- [`src/styles/vantOverride.scss`](/home/sdk/workspaceLinux/ih-patient-h5/src/styles/vantOverride.scss)
- [`src/styles/theme/index.scss`](/home/sdk/workspaceLinux/ih-patient-h5/src/styles/theme/index.scss)

### 主题变量

主题文件定义了大量 CSS 变量与 SCSS 变量，例如：

- 主色 `--color-master`
- 页面底色 `--color-page`
- 文本色、边框色、阴影
- 一整套 Vant 主题变量映射
- 全局 spacing 体系

### 老人模式

文件：[`src/styles/theme/elder.scss`](/home/sdk/workspaceLinux/ih-patient-h5/src/styles/theme/elder.scss)

实现方式很直接：

- 给根节点设置 `data-theme='elder'`
- 统一放大字号变量

老人模式开关由 `app` store 控制，因此若出现字号异常，优先检查：

- 本地存储 `elderMode`
- `document.documentElement.dataset.theme`

## 调试手段

文件：[`src/plugins/debug/index.ts`](/home/sdk/workspaceLinux/ih-patient-h5/src/plugins/debug/index.ts)

支持通过 URL 参数开启移动端调试工具：

- `?debug` 开启 `eruda`
- `?console` 开启 `vconsole`

因此线上/测试环境排查 H5 问题时，可以优先尝试 URL 参数调试，而不一定非要接远程浏览器。

## 当前能推断出的工程约定

### 1. 页面文件组织偏“就近原则”

很多业务页会在自己的目录里同时放：

- `index.tsx`
- `styles.scss`
- `server.ts`
- `constants.ts`
- `utils.ts(x)`
- `components/`

改功能时应先在对应页面目录内找完整上下文，而不是只在全局 `api` 或 `components` 里搜索。

### 2. 业务接口经常通过中转接口转发

在 `src/api/modules/auth.ts` 中有：

- `taskComponentApi`
- `taskCenterApi`
- `residentApi`
- `contentApi`

它们本质上是把真实请求包装后发给 relay 接口，例如：

- `/api/sundry/chunan/relay-task`
- `/api/sundry/chunan/relay-center`
- `/api/sundry/chunan/relay-idc`
- `/api/sundry/chunan/relay-content`

这意味着有些前端调用看到的 URL 不是最终业务服务地址，而是平台中转层。

### 3. 登录、病种、加密是全局级关注点

后续新增页面或接口时，默认要考虑：

- 是否需要白名单放行
- 是否依赖 token
- 是否会被自动注入病种参数
- 是否受加密拦截器影响

### 4. 项目有明显 H5 / 微信生态适配痕迹

从以下信息可以确认：

- 使用 Hash 路由
- 有微信登录
- 有 `wechat.ts`
- 有 `VITE_APP_WECHAT_APPID`
- 有 `eruda` / `vconsole`

因此不要把它当作普通桌面 Web 项目来理解，很多交互和调试方式都是移动端优先。

### 5. 接口调用与全局 Toast

请求封装会在接口返回 `code !== 200` 或网络异常时统一调用 `showFailToast`。业务代码如果在接口调用外层使用 `try/finally`、`Promise.finally()` 或 `catch` 后再执行 `closeToast()`，会把请求层刚展示的失败提示立刻关闭。

新增或调整接口调用时应遵循：

- 不要为了关闭 loading toast，把接口请求包进 `try/finally` 后在 `finally` 中调用 `closeToast()`
- 不要在接口请求失败的 `catch` 中先 `closeToast()` 再重新抛错
- `closeToast()` 只应放在接口成功返回后的同步流程中；失败提示交给 `src/utils/request` 统一处理
- 如需控制页面局部 loading，优先使用组件内的 `loading` 状态，不要依赖全局 `closeToast()` 覆盖请求错误提示

## 后续协作建议

如果后面要继续维护这个仓库，建议优先按下面顺序理解问题：

1. 先确认问题属于哪个业务域：`Home / User / MedicalHistory / HealthProfile / HealthRemind`
2. 再看该页面目录下是否有自己的 `server.ts / utils.ts / constants.ts / components`
3. 如果接口行为异常，检查 `src/utils/request` 两层拦截器
4. 如果登录态异常，检查 `routerGuard + user store`
5. 如果病种数据不对，检查 `diseaseParams` 来源、URL query、请求自动注入
6. 如果样式尺寸异常，检查是否进入老人模式主题
7. 如果基础组件行为异常，同时检查 `packages/standard-mobile`
8. 写入UTF-8编码，避免中文写入乱码

## 本文档说明

本文档基于对当前仓库目录、关键配置、入口文件、路由、状态管理、请求封装和部分代表性页面的通读整理而成，目标是帮助后续协作者快速建立项目心智模型，而不是替代逐文件源码阅读。
