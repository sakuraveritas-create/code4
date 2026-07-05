# Influencer Marketing OS V2.0 — Mission Control - 需求拆解文档

## 产品概述

- **产品类型**: 红人营销管理系统 (Influencer Marketing OS)
- **场景类型**: <scene_type>prototype-app</scene_type>
- **目标用户**: 品牌营销团队、红人运营经理、电商操盘手
- **核心价值**: 以时间轴为核心的全局营销战役指挥与红人资源精细化管理平台
- **界面语言**: en
- **主题偏好**: user_specified (纯白背景 #FFFFFF, Apple+Linear+Notion 极简风)
- **导航模式**: 路径导航
- **导航布局**: Topbar (顶部固定导航栏，高度 56px)

---

## 页面结构总览

> **说明**：本系统为多模块 SaaS 工具，采用 Topbar + SPA 路由架构。所有二级详情页均不在导航中直接展示，通过列表页或时间轴节点跳转进入。

| 页面名称 | 文件名 | 路由 | 页面类型 | 入口来源 |
|---------|-------|------|---------|---------|
| Mission Control (首页) | `TimelinePage.tsx` | `/` | 一级 | 导航 (Timeline) |
| Influencers (红人CRM) | `InfluencersPage.tsx` | `/influencers` | 一级 | 导航 (Influencers) |
| Products (产品中心) | `ProductsPage.tsx` | `/products` | 一级 | 导航 (Products) |
| Videos (视频中心) | `VideosPage.tsx` | `/videos` | 一级 | 导航 (Videos) |
| SEO System | `SeoPage.tsx` | `/seo` | 一级 | 导航 (SEO) |
| Community (私域) | `CommunityPage.tsx` | `/community` | 一级 | 导航 (Community) |
| Analytics | `AnalyticsPage.tsx` | `/analytics` | 一级 | 导航 (Analytics) |
| Command Center | `CommandCenterPage.tsx` | `/command-center` | 一级 | 导航右侧图标 / 首页快捷卡片 |
| Campaign Dashboard | `CampaignDetailPage.tsx` | `/campaigns/:id` | 二级 | TimelinePage → 点击营销节点 |
| Influencer Detail | `InfluencerDetailPage.tsx` | `/influencers/:id` | 二级 | InfluencersPage → 点击达人卡片 |
| Video Detail | `VideoDetailPage.tsx` | `/videos/:id` | 二级 | VideosPage / InfluencerDetailPage → 点击视频 |
| Product Detail | `ProductDetailPage.tsx` | `/products/:id` | 二级 | ProductsPage → 点击产品卡片 |
| Community Category | `CommunityCategoryPage.tsx` | `/community/:categoryId` | 二级 | CommunityPage → 点击分类卡片 |

---

## 页面布局建议

> **说明**：针对核心复杂页面的布局骨架定义，确保生成代码时符合业务操作流。

- **Mission Control (TimelinePage)**:
  - **布局模式**: 垂直分区 (上:年份选择器 + 横向时间轴主体; 下:3列快捷卡片)
  - **视觉重心**: 横向时间轴及悬浮节点 (占据首屏 70% 高度)
  - **结果承载区**: 时间轴即为数据承载区；初始态为 Mock 的 8 个年度营销节点波浪分布；点击节点触发右侧抽屉 (Drawer) 而非跳转

- **Campaign Dashboard (CampaignDetailPage)**:
  - **布局模式**: 左右分栏 (左 60% 垂直子时间轴; 右 40% 关联资源面板)
  - **视觉重心**: 左侧垂直时间轴 (展示 Campaign 全生命周期阶段)
  - **结果承载区**: 右侧面板为多 Tab/多区块聚合 (产品/达人/视频/SEO/Pinterest/社群)，初始态加载该 Campaign 关联的 Mock 数据

- **Influencers (InfluencersPage)**:
  - **布局模式**: 顶部筛选栏 + 网格卡片 (Grid 4-5列)
  - **视觉重心**: Collection Card 网格 (非传统表格)
  - **结果承载区**: 卡片内含 Heat Score、状态流转条、GMV/ROI 摘要；紧急达人 Pin 置顶带红色边框

- **SEO System (SeoPage)**:
  - **布局模式**: 三栏并列 (Google SEO | Pinterest | Blog)
  - **视觉重心**: 中间 Pinterest Board 可视化 & 右侧 Blog Markdown 编辑器
  - **结果承载区**: 右侧 Blog 编辑区含 AI 生成按钮；左侧支持上传排名截图预览

- **Command Center (CommandCenterPage)**:
  - **布局模式**: 看板卡片堆叠 (6 类事项卡片垂直或瀑布流排列)
  - **视觉重心**: 今日待办数字红点 & 紧急事项高亮
  - **结果承载区**: 每个事项卡片可点击跳转至对应实体详情 (达人/样品/视频/Campaign)

---

## 插件规划

| 插件实例名称 | 基于官方插件 | 业务用途 | 输出模式 | 所属页面 |
|------------|-----------|---------|---------|---------|
| seo-blog-generator | ai-text-generate | 根据 SEO 关键词和产品卖点自动生成 Blog 文章草稿 | stream | SeoPage |

---

## 导航配置

- **导航布局**: Topbar (固定顶部, h-14, bg-white, border-b #F0F0F0)
- **导航项**:

| 导航文字 | 路由 | 图标(Lucide) | 备注 |
|---------|------|-------------|------|
| Timeline | `/` | Calendar | 当前选中态下划线动画 |
| Influencers | `/influencers` | Users | |
| Products | `/products` | Box | |
| Videos | `/videos` | PlayCircle | |
| SEO | `/seo` | Search | |
| Community | `/community` | MessageCircle | |
| Analytics | `/analytics` | BarChart3 | |
| (Command Center) | `/command-center` | Bell | 右侧独立图标，带红点 Badge |
| (Avatar) | - | User | 最右侧头像占位 |

---

## 数据来源声明

| 数据/操作 | 来源类型 | 实现要求 | mock 兜底 |
|---|---|---|---|
| 营销节点时间轴数据 | demo-mock | src/data/campaigns.ts const 数组，含年月日坐标/进度/关联数 | ✅ 本身就是 mock (8个节点波浪分布) |
| 红人集合卡片列表 | demo-mock | src/data/influencers.ts const 数组，含 Heat/GMV/ROI/状态流 | ✅ 本身就是 mock (20+条真实感数据) |
| 产品/视频/社群列表 | demo-mock | src/data/products.ts / videos.ts / communities.ts | ✅ 本身就是 mock |
| Analytics 图表数据 | demo-mock | src/data/analytics.ts const，含趋势数组/饼图分布 | ✅ 本身就是 mock |
| Command Center 待办 | demo-mock | src/data/todos.ts const，按今日日期过滤的 6 类事项 | ✅ 本身就是 mock |
| Campaign 状态切换 | local-persist | localStorage key=__imos_campaign_status_{id}，更新后刷新时间轴进度条颜色 | 无 (操作即时反馈即可) |
| 紧急达人 Pin 置顶 | local-persist | localStorage key=__imos_pinned_influencers，存储 id 数组，列表页读取后排序 | 无 |
| SEO Blog AI 生成 | real-plugin | capabilityClient.callStream 调 seo-blog-generator 实例，传入当前选中产品+关键词，流式输出 Markdown 内容到编辑器 | 失败提示 (toast "AI generation unavailable") |
| SEO 排名截图上传 | real-file | File API 读取图片，转 ObjectURL 预览在 Google SEO 栏 | 初始 1 张 placeholder.png 示例 |
| 键盘快捷键 (/ 搜索, Esc 关闭) | demo-mock | window.addEventListener keydown，控制全局 search modal / drawer open state | ✅ 纯前端交互 |

> ⚠️ **自检说明**: 用户明确说"所有数据用 mock 数据填充"，且未提及后端/API/持久化存储，故核心业务数据全部声明为 `demo-mock`。仅"状态切换""Pin 置顶"等用户显式操作产生的状态变更使用 `local-persist` 保证刷新不丢失。SEO AI 生成属于隐性 AI 触发词("AI 生成按钮")，按铁律声明为 `real-plugin`，mock 兜底仅为失败提示，不提供假文案旁路。

---

## 功能列表

### TimelinePage (Mission Control 首页)
- **页面目标**: 全局营销战役鸟瞰与快速进入执行详情
- **功能点**:
  - **年份切换**: 顶部 Select 切换年份，重新渲染时间轴节点位置
  - **悬浮节点交互**: hover 上浮 translateY(-4px) + 阴影加深；click 打开右侧 Drawer 显示 Campaign 摘要（名称/负责人/关联资源预览/状态切换按钮）
  - **Drawer 内状态切换**: 点击状态按钮循环切换 Planning→Active→Completed，更新本地 state + localStorage，进度条颜色实时变化（黄/蓝/绿）
  - **快捷卡片跳转**: 底部 3 张卡片 click 分别跳转 /command-center、锚点到本周节点、筛选出紧急达人列表
  - **当前月份高亮**: July 标签加粗 + 底部圆点填充色区分

### CampaignDetailPage
- **页面目标**: 单场 Campaign 全生命周期执行追踪
- **功能点**:
  - **垂直子时间轴展开**: 每个阶段节点 click 展开详情气泡（含执行人/交付物/备注）
  - **添加新节点**: 时间轴底部 "+ Add Milestone" 按钮，弹出 Dialog 填写日期+标题+负责人，提交后追加到子时间轴数组
  - **关联资源跳转**: 右侧面板各资源项 click 跳转对应详情页（/products/:id, /influencers/:id 等）
  - **状态徽标展示**: 顶部显示当前 Campaign 状态 Badge，与 Drawer 中切换的状态同步

### InfluencersPage
- **页面目标**: 红人资源池可视化筛选与管理
- **功能点**:
  - **多维筛选排序**: 顶部 Select/Search 联动过滤卡片网格，支持 Heat/GMV/ROI/更新时间/粉丝数/最后合作 6 种排序
  - **紧急达人 Pin**: 卡片右上角 📌 图标 click，toggle pin 状态，写入 localStorage，已 pin 卡片自动置顶并显示红色边框
  - **卡片入场动效**: 网格加载时 stagger fade-in 动画
  - **进入主页跳转**: 卡片底部 "Enter Profile →" 按钮 click 跳转 /influencers/:id

### InfluencerDetailPage
- **页面目标**: 单达人全景画像与合作历史追溯
- **功能点**:
  - **核心数据卡片**: 4 宫格展示 GMV/ROI/合作次数/互动率，数字滚动入场动画
  - **合作历史时间轴**: 垂直时间线，每个节点含产品缩略图+视频封面+数据摘要，click 视频封面跳转 /videos/:id
  - **基础信息展示**: 头像/平台/国家/领域/粉丝数/评分星级静态渲染

### VideoDetailPage
- **页面目标**: 单视频效果复盘与发布链路追溯
- **功能点**:
  - **模拟播放器**: 占位图 + 播放按钮 hover 态，不实际播放（mock 约束）
  - **数据指标卡片**: 10 个指标（播放/点赞/评论/收藏/分享/GMV/CTR/CVR/互动率/ROI）网格展示
  - **发布时间线**: 右侧垂直时间轴 7 个节点（寄样→拍摄→发布→24h→72h→7d→30d），每个节点显示当时快照数据

### ProductsPage
- **页面目标**: 产品库检索与表现概览
- **功能点**:
  - **搜索+分类筛选**: 输入框 debounce 过滤 + 分类 Tag 多选筛选
  - **产品卡片网格**: 每张卡显示产品图/名称/类别/总GMV/总曝光/合作达人数，click 跳转 /products/:id

### ProductDetailPage
- **页面目标**: 单品全维度营销数据聚合
- **功能点**:
  - **多 Tab 切换**: 基本信息 / 合作达人 / 合作视频 / 销售图表 / SEO / Pinterest / Campaign 时间轴 7 个 Tab
  - **销售数据图表**: CSS 绘制简易折线图（不引入 chart 库），hover 显示 tooltip
  - **参与 Campaign 时间轴**: 复用垂直时间轴组件，展示该产品被纳入的所有 Campaign 节点

### SeoPage
- **页面目标**: SEO 关键词管理与内容生产工作台
- **功能点**:
  - **产品选择器**: 顶部 Select 选定产品，三栏数据联动刷新
  - **排名截图上传**: Google SEO 栏 "Upload Screenshot" 按钮，File API 读取图片预览
  - **AI Blog 生成**: 右侧 Blog 栏 "AI Generate" 按钮 click，调用 seo-blog-generator 插件实例，流式输出 Markdown 到 textarea，支持中途停止
  - **Markdown 预览**: textarea 旁实时渲染 preview 区域

### CommunityPage
- **页面目标**: 私域社群资产分类索引
- **功能点**:
  - **分类卡片网格**: 9 大分类（TikTok/Instagram/Facebook/Affiliate/Giveaway/公益/VIP/Creator/Brand），每卡显示群数量+总人数，click 跳转 /community/:categoryId

### CommunityCategoryPage
- **页面目标**: 单分类下社群明细管理
- **功能点**:
  - **群列表展示**: Table/List 形式展示群名/人数/管理员/备注/历史活动/关联达人
  - **二维码/链接占位**: 二维码显示 placeholder 图，链接显示 truncated URL + copy 按钮

### AnalyticsPage
- **页面目标**: 全局营销效果数据复盘
- **功能点**:
  - **时间范围选择**: 本周/本月/本季度/本年 4 个 Button Group，切换后所有图表重绘
  - **KPI 大数字卡片**: 曝光/GMV/达人数/ROI/视频数/履约率/回传率 7 个指标，带环比箭头
  - **CSS 图表渲染**: 趋势折线图 + 国家分布饼图 + 产品排行条形图，纯 CSS/SVG 实现，hover tooltip
  - **页面加载淡入**: 整体 container opacity 0→1 transition

### CommandCenterPage
- **页面目标**: 今日待办事项集中处理台
- **功能点**:
  - **6 类事项卡片**: 必须联系达人 / 待寄样品 / 预计发布视频 / 催回传视频 / 数据异常 / 本周节点，每卡显示数量 Badge + 条目列表
  - **条目跳转**: 列表中每一项 click 跳转对应实体详情页
  - **标记完成**: 条目前 checkbox click，strike-through 样式 + 从待办计数中移除（local-persist）

---

## 数据共享配置

| 存储键名 | 数据说明 | 使用页面 |
|---------|---------|---------|
| `__global_imos_campaigns` | 营销节点列表，含状态/进度，类型为 `ICampaign[]` | TimelinePage, CampaignDetailPage, CommandCenterPage |
| `__global_imos_pinned_influencers` | 置顶达人 ID 数组，类型为 `string[]` | InfluencersPage |
| `__global_imos_todo_completed` | 已完成待办 ID 集合，类型为 `Set<string>` | CommandCenterPage |
| `__global_imos_selected_year` | 当前选中年份，类型为 `number` | TimelinePage |

```ts
interface ICampaign {
  id: string;
  name: string;
  date: string; // ISO date
  monthIndex: number; // 0-11 for timeline positioning
  region: string;
  progress: number; // 0-100
  influencerCount: number;
  productCount: number;
  status: 'planning' | 'active' | 'completed';
  owner: string;
  milestones: IMilestone[];
}

interface IMilestone {
  id: string;
  title: string;
  date: string;
  assignee: string;
  completed: boolean;
}

interface IInfluencer {
  id: string;
  name: string;
  avatar: string;
  platform: string;
  country: string;
  niche: string;
  followers: number;
  rating: number; // 1-5
  collaborationCount: number;
  gmv: number;
  roi: number;
  heatScore: number;
  lastUpdated: string;
  tags: string[];
  pipelineStatus: 'sampling' | 'shooting' | 'published' | 'completed';
}

-------

<scene_type>prototype-app</scene_type>

# UI 设计指南

## 1. 设计推导依据

- **参考意图**: Mood Reference —— 提取 Apple/Linear/Notion 的“精密白”气质，不复刻具体组件样式
- **核心情绪 / 应用类型**: 营销作战指挥中心的冷静秩序感；高密度信息流下的零干扰决策环境
- **独特记忆点**: 悬浮波浪时间轴节点与纯白画布的张力关系，用物理连接线隐喻营销节奏的因果链

## 2. Art Direction

- **方向名**: Precision White
- **Design Style**: Swiss Minimalist + Soft Utility —— 以瑞士排版的网格理性承载 SaaS 工具的功能密度，用柔和圆角与微阴影消解机械感
- **DNA 参数**: rounded-xl (12-16px) / shadow-sm (0 1px 3px rgba(0,0,0,0.06)) / spacious (gap-6/p-6) / Neutral Sans / Hairline Borders
- **应用类型**: Tool/Dashboard Hybrid —— 首页强调横向叙事流，详情页回归双栏工作台

## 3. Color System

**色彩关系**: 纯白基底 + 石墨文字层级 + 靛蓝主行动色 + 状态语义色仅在进度条/标签中出现
**配色设计理由**: bg/card 全白迫使层级依赖阴影与边框而非色块；primary 仅用于当前选中态与主 CTA，避免在时间轴密集节点中造成视觉噪声
**主色推导**: Linear 式低饱和靛蓝(hsl 224)，既保持专业克制又区别于默认系统蓝，与纯白背景形成“墨水入纸”的清晰锚点
**使用比例**: 70% 纯白/浅灰中性 / 20% 辅助文字与边框 / 10% primary 与状态色；严禁给所有节点卡片上色

| 角色 | CSS 变量 | Tailwind Class | HSL 值 | 设计说明 |
|---|---|---|---|---|
| bg | `--background` | `bg-background` | hsl(0 0% 100%) | 全局纯白画布，承载时间轴悬浮感 |
| card | `--card` | `bg-card` | hsl(0 0% 100%) | 卡片同白，靠 shadow-sm + border 区分层级 |
| text | `--foreground` | `text-foreground` | hsl(220 15% 15%) | 近黑石墨色，保证长文阅读对比度 |
| textMuted | `--muted-foreground` | `text-muted-foreground` | hsl(220 10% 45%) | 元数据、标签、时间轴月份标记 |
| primary | `--primary` | `bg-primary` / `text-primary` | hsl(224 76% 48%) | 当前月高亮、主按钮、激活态导航下划线 |
| primaryForeground | `--primary-foreground` | `text-primary-foreground` | hsl(0 0% 100%) | primary 上的白色文字 |
| accent | `--accent` | `bg-accent` | hsl(220 14% 96%) | hover/focus 浅底、Skeleton、下拉菜单背景 |
| accentForeground | `--accent-foreground` | `text-accent-foreground` | hsl(220 15% 25%) | accent 上的深灰文字，权重低于 text |
| border | `--border` | `border-border` | hsl(220 13% 91%) | 输入框、卡片边界、时间轴横线 #E8E8E8 |

**语义色提示**: 进度条/状态专用：成功 hsl(152 60% 45%)、警告 hsl(38 92% 50%)、危险 hsl(0 72% 51%)。三态统一为 bg-opacity-10 / border-current / text-current，饱和度与 primary 对齐 ±10%，避免在白底上刺眼

## 4. 字体与节奏

- **font-display**: Inter —— Google Fonts 中最接近 system-ui 的跨平台一致性，数字等宽特性适配 GMV/ROI 数据对齐
- **font-body**: Inter —— 正文 14px/line-height 1.5 确保 CRM 卡片信息密度可读
- **字号**: H1 text-3xl (30px)；H2 text-xl (20px)；body text-sm (14px)；caption text-xs (12px)
- **圆角**: rounded-xl (12px) 卡片 / rounded-lg (8px) 按钮与输入框 / rounded-full 头像与进度条端点

## 5. 全局布局契约

- **Reference Layout Use**: 按需求结构推导；时间轴区域继承 Linear 横向滚动容器范式，CRM 网格沿用 Notion Collection Card 间距节奏
- **Page / Section Order**: 严格遵循需求文档 11 个页面顺序；首页 Timeline 为唯一横向溢出区，其余页面垂直流式
- **Standard Content Zone**: max-w-[1600px] mx-auto px-6 lg:px-8；时间轴区域内部内容区不受此限，允许 overflow-x-auto
- **Shell / Frame Alignment**: 顶部 Nav 与内容区同宽对齐；侧边抽屉独立于 Shell 层叠，宽度 480px 固定
- **Padding & Rhythm**: 页面级 py-8；卡片内 p-5；网格 gap-5；时间轴节点间距 min-w-[240px] 防重叠
- **Full-bleed Zones**: 仅首页时间轴横线可 full-bleed；Hero/Banner 不适用本产品
- **Local Narrowing**: Campaign Detail 左栏 max-w-none，右栏关联面板 sticky top-20 max-h-[calc(100vh-80px)] overflow-y-auto
- **Overflow Strategy**: 时间轴容器 overflow-x-auto + scroll-snap-type: x mandatory；表格页独立 horizontal scroll
- **Flexibility Boundary**: 移动端时间轴改为垂直列表；卡片网格从 4col → 2col → 1col；max-w/shadow/radius 不变

## 6. 视觉与动效

- **装饰**: Hairline borders + Micro-lift；无渐变、无纹理、无图标填充色
- **阴影/边界**: 轻；默认 shadow-sm，hover 时 shadow-md + translateY(-2px)；边框仅 1px solid border
- **动效**: 精致克制；页面切换 fade-in 200ms；抽屉 slide-right 300ms ease-out；节点 hover lift 150ms；导航下划线 scaleX 200ms

## 7. 组件原则

- 所有卡片/按钮/tab 必须实现 Default/Hover/Focus-visible/Active/Disabled 五态；Focus-visible 用 ring-2 ring-primary ring-offset-2 保证键盘可达
- Primary Button 仅用于“新建节点”“保存”“确认合作”等不可逆主行动；次级操作用 Ghost + accent hover
- 时间轴节点卡片 Hover 时阴影加深 + 上浮，但连接线颜色不变；点击后右侧抽屉滑入，节点保持 selected 态边框
- 空状态用 12px muted text + 居中图标，不使用插画；加载态用 Skeleton pulse，色值取 accent

## 8. Image Direction

- **Image Role**: 无强制图片需求；产品图/达人头像/视频缩略图为用户上传内容，非生成素材
- **Image Art Direction**: 若后续需品牌封面，采用“纯白桌面俯拍 + 极简文具 + 柔光阴影”静物摄影风，呼应 Precision White 调性
- **Image Prompt Keywords**: white desk flat lay, minimal stationery, soft directional light, subtle shadow, clean negative space, editorial product photography
- **Image Avoidance**: 科技蓝光效、商务握手、抽象粒子、渐变色块、卡通吉祥物

## 9. Anti-patterns

- **Timeline clutter**: 给每个节点卡片加背景色或边框色以区分状态；应仅通过进度条颜色和文字标签传递状态，卡片本身保持纯白
- **Shadow inflation**: hover 时使用 blur>16px 或 offsetY>8px 的重阴影；本产品阴影上限为 0 4px 12px rgba(0,0,0,0.04)
- **Font fallback failure**: 直接写 font-family: system-ui 而不声明 Google Fonts import；必须在 index.css 首行 @import Inter 并设为首选
- **Status color explosion**: 成功/警告/错误色饱和度远超 primary，导致时间轴像告警面板；语义色饱和度控制在 45-60% 区间
- **Responsive collapse**: 移动端强行保留横向时间轴导致横向滚动失控；应在 md 断点以下切换为垂直时间线布局