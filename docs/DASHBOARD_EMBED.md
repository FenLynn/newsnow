# Dashboard 新闻嵌入与鉴权

`?embed=1&parentOrigin=https%3A%2F%2F660415.xyz` 启用浅色紧凑阅读布局，隐藏重复品牌/页脚，保留分类、新闻源、搜索、刷新和关注。独立访问保持原布局。分类切换保留这些参数。

新闻正文和来源搜索仅过滤当前已加载数据；不调用 AI、不新增搜索请求。不新增自动轮询。隐藏页面取消正在进行的列表读取、暂停共享更新时间计时器。消息仅接受固定 Dashboard origin 和实际父窗口。

## 两层登录

- Cloudflare Access 保护站点域名。其跳转到 `cloudflareaccess.com` 的登录流程不适合在 iframe 中完成。
- NewsNow 自己的 GitHub 登录用于账号同步/强制拉取。网络和服务器故障不应被当成账号失效；真正 401/403 只清理账号态，保留 metadata 中的关注、排序。普通刷新无需 GitHub 登录，继续读取服务端公共缓存。

Dashboard 在 15 秒未收到就绪消息，或收到 API 验证要求时，展示“打开验证／重试”。打开新闻自己的顶层窗口完成 Access，新闻启动后发出固定 `auth-complete` 消息，Dashboard 验证 origin 与窗口引用后只重载新闻 iframe。消息不包含 Cookie、JWT、用户资料；不取消 Access，不转发后台凭据。

## 推荐的 Access 配置

同一 Cloudflare 账号不会让两个 Pages 自动同源。现有两个自定义域名是 same-site，但其 Access 登录重定向使用另一站点，iframe 仍可能受限。

若两站本来面向同一用户和相同访问规则，可将 `660415.xyz` 和 `newsnow.660415.xyz` 作为同一个 self-hosted Access 应用的**明确域名**，核对并保留现有 Allow/Require/Exclude、MFA 和会话时长，再开启 Advanced settings → Cookie settings → Eager redirect cookie。在顶层登录时为两个明确域名建立 Cookie。不要扩大到整个通配符域名，也不要用 Bypass 代替。

如果两站访问策略不同，应保留独立应用，使用顶层验证恢复。不要直接合并策略。

## “同账号 Pages 内联”

Pages 的 Service bindings 目标是 Worker，不是把另一个 Pages 的 React 组件直接内联。需要真正同源时，可把新闻前端构建到 Dashboard 的 `/news/`，再给新闻 API 提供经过验证的同源入口；或者迁移为独立 Worker 并设置服务绑定。两种方式都需要同步处理资源基路径、路由、API、OAuth 回调、PWA scope 和预览域保护，不能只修改 iframe URL。当前轻量改造保持独立仓库与发布链路。

官方依据：

- https://developers.cloudflare.com/cloudflare-one/access-controls/applications/http-apps/authorization-cookie/
- https://developers.cloudflare.com/pages/functions/bindings/
