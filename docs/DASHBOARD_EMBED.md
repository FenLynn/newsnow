# Dashboard 新闻嵌入与鉴权

`?embed=1&parentOrigin=https%3A%2F%2F660415.xyz` 启用浅色紧凑阅读布局，隐藏重复品牌/页脚，保留分类、新闻源、搜索、刷新和关注。独立访问保持原布局。分类切换保留这些参数。

新闻正文和来源搜索仅过滤当前已加载数据；不调用 AI、不新增搜索请求。不新增自动轮询。隐藏页面取消正在进行的列表读取、暂停共享更新时间计时器。消息仅接受固定 Dashboard origin 和实际父窗口。

嵌入模式的新闻源选择使用浅色分类列表，支持名称/拼音搜索，点击一行即可关注或取消，弹层保持打开方便连续选择；不再加载右侧榜单预览。桌面卡片高度随内容收紧，长榜单最多占 480px（较矮窗口跟随可用高度）并保留内部滚动。高度由 CSS 布局控制，不增加尺寸监听或定时计算。

若用户曾安装独立新闻 PWA，嵌入页启动时只检查已有 Service Worker 的更新，新 worker 接管后重载一次，避免停留在旧界面；嵌入访问不会新建 PWA 注册，不增加后台更新轮询。

## 两层登录

- Cloudflare Access 保护站点域名。其跳转到 `cloudflareaccess.com` 的登录流程不适合在 iframe 中完成。
- NewsNow 自己的 GitHub 登录用于账号同步/强制拉取。网络和服务器故障不应被当成账号失效；真正 401/403 只清理账号态，保留 metadata 中的关注、排序。普通刷新无需 GitHub 登录，继续读取服务端公共缓存。

Dashboard 在 15 秒未收到就绪消息，或收到 API 验证要求时，展示“打开验证／重试”。打开新闻自己的顶层窗口完成 Access，新闻启动后发出固定 `auth-complete` 消息，Dashboard 验证 origin 与窗口引用后只重载新闻 iframe。消息不包含 Cookie、JWT、用户资料；不取消 Access，不转发后台凭据。

## 现有 Access 配置

Dashboard 与新闻已经由同一个泛域名 Access 应用管理，保留现有应用和策略，不需要合并应用或重新分组。

同一应用不代表两个 Pages 同源。新闻子域缺少有效会话时，iframe 中的跨站登录跳转仍可能受限；应通过实际请求区分会话过期、API 错误与旧前端缓存，使用顶层验证恢复，不用 Bypass 代替鉴权。

## 默认频道

Dashboard 新闻入口与新闻站根路径都默认打开“关注”。没有关注源时显示选择新闻源入口，不再自动跳到“最热”。明确访问 `/c/hottest` 等频道仍保持原选择；关注内容与排序沿用现有 metadata，不新增请求或存储。

## “同账号 Pages 内联”

Pages 的 Service bindings 目标是 Worker，不是把另一个 Pages 的 React 组件直接内联。需要真正同源时，可把新闻前端构建到 Dashboard 的 `/news/`，再给新闻 API 提供经过验证的同源入口；或者迁移为独立 Worker 并设置服务绑定。两种方式都需要同步处理资源基路径、路由、API、OAuth 回调、PWA scope 和预览域保护，不能只修改 iframe URL。当前轻量改造保持独立仓库与发布链路。

官方依据：

- https://developers.cloudflare.com/cloudflare-one/access-controls/applications/http-apps/authorization-cookie/
- https://developers.cloudflare.com/pages/functions/bindings/
