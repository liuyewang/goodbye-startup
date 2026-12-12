# 每周产品观察入口

核对日期：2026-12-12。沿用现有周检查，不新建调度。

本周交付：`scripts/observe-funnel.sql` 是只读聚合查询，不返回匿名会话标识、项目内容或数值存档。开始定义为第一次成功生成（expected_version=0），完成定义为成功操作中状态为 completed，按 run 去重。操作时间是请求创建时间，可能早于成功返回时间。两列是同一时间窗口的事件量，不能相除当同期开始用户的完成率。

执行：先修改 SQL 内两个 UTC 日期，按已有 Cloudflare 账号和生产数据库配置运行：

```sh
wrangler d1 execute DB --remote --env production --command "$(cat scripts/observe-funnel.sql)" --json
```

只保存匿名聚合回执和窗口，不下载表。记录保留、主动删除和替换模拟都会使历史少计；本工具不补写存档，不进行推理，不恢复已删除记录。

导出由浏览器本地下载完成。D1 SQL 只看开始和完成，导出列始终为 null。按钮动作走下文的独立日志聚合。自愿体验可核对开始、完成及是否实际打开 JSON，只记录通过与否、耗时区间和障碍类别，勿收集想法、对话或 JSON 文件。真实 AI 试用沿现有预算。

每周在原检查点追加：日期/覆盖/测试排除窗口、两列计数与保留缺口、导出观察（未知也明确写未知）、一个已有证据支持的操作改进、验证结果及下次观察。样本不足维持现有入口，不自动扩大获客。

验证：本机 SQLite fixture 包含重复开始、失败、完成与右边界事件，结果 (1,1,null) 通过。生产 D1 首次 --file 回执读取63行、写入0行；该路径不返回 SELECT 数据，不能据其宣称开始或完成次数。--command 首次遇参数解析（SQL 开头注释）后去掉注释，随后返回 fetch failed，未重试任何写入。最终匿名聚合以 docs/observations 回执为准。

最终正式读回：使用同账号官方 D1 query API 执行同一 SELECT 成功，retained_starts=0、retained_completions=0、exports_unobserved=null；rows_read=63、rows_written=0、changed_db=false。回执 docs/observations/2026-12-11-funnel.json。不代表自然人数或全部历史。

## 导出按钮最小计量 · 12-11实施

新增空正文 POST /api/export-event，复用现有签名会话、同源校验与边缘限流（单独key，不占模型预算）。仅在原生下载调用之后异步发起；失败不影响导出、不重试。服务端只记固定事件名 simulation_export_requested，不写D1，不记会话标识、模拟内容或文件名。英中文隐私说明同步。

查询：`node scripts/observe-exports.mjs <UTC起点> <UTC终点>`，使用现有Cloudflare账号/token环境，复用已有Workers日志聚合。没有新增服务、Cookie或数据库。重复点击仍算多次按钮动作；离线、无会话、限流或日志保留会漏记，绝不称为保存成功、独立人数或完成率。部署验收窗口须排除，旧窗口的导出仍未知，不能回填。

脚本从 [发布回执](observations/2026-12-11-export-release.json) 读取已登记的测试窗口。查询跨过该窗口时，只合计窗口前后的结果，输出 `excluded` 方便复核。整个范围都被排除时，`observed` 为 `null` 且不发请求。查询成功但未返回该事件时保留空对象，日志覆盖情况仍需结合回执判断。任一子查询失败时整次报错，避免把部分计数当成完整结果。新增正式探针时先登记窗口，再更新排除输入。时间段排除也会舍弃期间真实动作，不能用来推算全部导出次数。
