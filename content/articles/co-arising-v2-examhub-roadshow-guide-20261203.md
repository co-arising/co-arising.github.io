# 从一份 161 条需求的真实 PRD 到全绿活服务：co-arising 2.0 实战路演复盘、体验指引与迭代路线图

验证一套 AI 工程方法论最怕两种“自嗨”：一种是拿 TodoList 演示“三分钟写完 CRUD”；另一种是拿一个烂尾基线来衬托自己。这一次我们挑了一块真正的硬骨头——拿同一份涵盖 **15 份业务文档与交互原型、161 条范围内需求**的真实生产级 PRD（匿名化为**在线实操认证考试平台 ExamHub**），与一位资深架构师此前手写打磨的 **38,019 行 Go 生产实现（52,433 行测试、805 个顶层测试）** 做同题背靠背硬核路演。本文完整复盘六回合从撞墙到全绿的真实演进、给出从 PRD 出发的实战体验避坑指引，并总结已合入 [metarch-truthsrc](https://github.com/co-arising/metarch-truthsrc) 主干（[`990c3dc`](https://github.com/co-arising/metarch-truthsrc/commit/990c3dc) → [`f4155ad`](https://github.com/co-arising/metarch-truthsrc/commit/f4155ad) → [`4ac855b9`](https://github.com/co-arising/metarch-truthsrc/commit/4ac855b9)）的能力与下一阶段迭代路线图。

<div class="co-report co-taxonomy">
<div class="verdict">
<p><strong>核心实测结论先看：</strong></p>
<p><strong>① 面对 3.8 万行高水准手写 Go 生产系统，co-arising 2.0 精准抓出 2 个真实 P0 级分布式一致性缺口。</strong> 两个缺口均发生在最易出线上资损与状态断裂的缝隙：① 首笔支付预下单超时回滚丢失商户单号关联、存在重复预下单窗口；② 数据库提交后直发 MQ 崩溃缺乏同库待发接力。仅这两处提前拦截，跑一趟阶段一建模 + Z3 + 血缘审计就已值回票价。</p>
<p><strong>② 纯生产手写面压至 13.90%（3,177 行），撬动全绿形式化与运行时质量门禁。</strong> 路演版 Scala 服务生成代码 <strong>19,676 行（86.10%）</strong> + 锁定测试 <strong>17,170 行（0 手写维护）</strong>，实测 <strong>867/867 PASS</strong>、<strong>16/16 聚合 Z3 归纳公理（含防虚真检验）</strong>、<strong>手写区 88.52% 语句 / 85.73% 分支覆盖</strong>、<strong>领域 12/12 + 手写 24/24（100%）变异击杀</strong>、<strong>11 项外部接口 38 组独立夹具 0 漂移</strong>，并在真实 PostgreSQL 16 + RocketMQ 5.3.2 隔离环境跑通并发锁席、跨聚合原子回滚与故障重投演练。</p>
<p><strong>③ Ring 5 闭环已把路演撞墙全部反哺进官方主干（<code>990c3dc</code> → <code>f4155ad</code> → <code>4ac855b9</code>）。</strong> 渐进式 A/B/C 访谈、PRD 双指标防假绿门禁、强类型三态外部契约 <code>ExternOutcome[T]</code>、DDD 登录事件与血缘豁免膨胀门禁，以及单库 <code>writeAuthority: postgres-outbox</code> + <code>outboxTopic</code>（HikariCP 连接池 + 自动 SQL 迁移 + 自动复连 <code>RocketMqOutbox</code>）均已清理加固并正式合入官方 <code>main</code>；同时本文也诚实盘点了当前最大短板——36 条路由中仍有 28 条卡在手写 PG 快照胶水，指明了下一阶段 P0 演进方向。</p>
</div>

<section class="hero-strip" id="co-metrics" aria-label="ExamHub 同题路演核心实证指标">
<div>
<div class="metric-val accent">161 / 161</div>
<div class="metric-label">可执行行为覆盖率经门禁倒逼从 <strong>70.8% → 100%</strong>（35 领域 + 21 应用 = 56 份 Z3 规约，0 误差、0 澄清卡）</div>
</div>
<div>
<div class="metric-val accent">86.1%</div>
<div class="metric-label">纯生产代码确定性生成占比（19,676 生成 LOC vs 3,177 手写 LOC；对比同题 Go 基线 38,019 行 100% 手写）</div>
</div>
<div>
<div class="metric-val">867 / 867</div>
<div class="metric-label">全量测试通过 + <strong>16/16</strong> 聚合公理 + <strong>100%</strong> 变异击杀（手写 24/24）+ <strong>88.5% / 85.7%</strong> 手写语句/分支覆盖</div>
</div>
<div>
<div class="metric-val accent2">2 P0 + PG</div>
<div class="metric-label">抓出成熟对照版 <strong>2 个 P0 分布式缺口</strong>；实测 PG16 + RocketMQ 5.3.2 单写回滚与重投，已加固合入 <code>4ac855b9</code></div>
</div>
</section>
</div>

## 引子：一场不讨巧的同题路演

本次路演刻意选择了两个“绝不放水”的前提条件：

- **同一份真实生产级 PRD**：涵盖 15 份业务文档与交互原型、**161 条范围内需求**（另含 3 条延期、1 条范围外），覆盖考生报名支付、名额并发抢占、开考出卷、限时实操与分项保存、到期自动交卷、双考官评分防覆盖、成绩文件与邮件交付，以及 11 项外部接口（第三方支付渠道、外部创作工作台换票、协作群机器人提醒、短信、消息队列等）。
- **一位极其强悍的对照对手（版本 A）**：一位资深架构师朋友此前已用传统工程方式打磨完成这套系统的 **Go 生产实现**——**38,019 行手写生产代码 + 52,433 行手写测试（805 个顶层测试）+ 72 个 OpenAPI 契约（569 组请求/响应校验）**，并且为并发开考、到期交卷竞争、分项乐观锁、双考官并发评分和 SMTP 最终回执丢失都写了真实 [PostgreSQL](https://www.postgresql.org/docs/16/index.html) / TLS SMTP 集成测试。

目标很直接：**让朋友完全从这份 PRD 出发，用 `co-arising 2.0`（版本 B）重新走一遍“真源蒸馏 → [Z3 SMT](https://github.com/Z3Prover/z3) 数学验证 → 确定性生成 + 隔离区 `@cloze` → 真实数据库与消息队列活体运行”全流程，再把版本 A 和版本 B 拉到同一张只读审计台上硬碰硬对比。**

## 一、六回合真实路演全复盘：每一次撞墙，都是一次系统级进化

<div class="co-report co-taxonomy">
<figure class="co-arch-fig">
<div class="arch-caption-head">FIGURE 01 · ExamHub 六回合实战路演与 Ring 5 主干闭环演进全景</div>
<svg viewBox="0 0 920 340" width="100%" role="img" aria-label="ExamHub 六回合路演演进与官方主干合入全景图">
  <defs>
    <marker id="eh-ink" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" class="arch-head-ink"/>
    </marker>
    <marker id="eh-teal" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" class="arch-head-teal"/>
    </marker>
  </defs>

  <rect x="14" y="16" width="892" height="148" rx="4" class="arch-band"/>
  <text x="28" y="38" class="arch-t-band">ROADSHOW EXECUTION · 六回合真 PRD 实战撞墙与收口</text>

  <rect x="28" y="54" width="130" height="92" rx="4" class="arch-card"/>
  <text x="93" y="76" text-anchor="middle" class="arch-t-title">Round 1</text>
  <text x="93" y="96" text-anchor="middle" class="arch-t-sub">8 问大表撞墙</text>
  <text x="93" y="114" text-anchor="middle" class="arch-t-sub">→ 渐进 A/B/C</text>
  <text x="93" y="132" text-anchor="middle" class="arch-t-sub">五类缺口分流</text>

  <line x1="158" y1="100" x2="174" y2="100" class="arch-wire" marker-end="url(#eh-ink)"/>

  <rect x="176" y="54" width="130" height="92" rx="4" class="arch-card-amber"/>
  <text x="241" y="76" text-anchor="middle" class="arch-t-title">Round 2</text>
  <text x="241" y="96" text-anchor="middle" class="arch-t-sub">戳破假绿泡沫</text>
  <text x="241" y="114" text-anchor="middle" class="arch-t-sub">114 → 161/161</text>
  <text x="241" y="132" text-anchor="middle" class="arch-t-sub">56 份 Z3 规约</text>

  <line x1="306" y1="100" x2="322" y2="100" class="arch-wire" marker-end="url(#eh-ink)"/>

  <rect x="324" y="54" width="130" height="92" rx="4" class="arch-card-amber"/>
  <text x="389" y="76" text-anchor="middle" class="arch-t-title">Round 3</text>
  <text x="389" y="96" text-anchor="middle" class="arch-t-sub">5 分钟签字复核</text>
  <text x="389" y="114" text-anchor="middle" class="arch-t-sub">剥离登录事件</text>
  <text x="389" y="132" text-anchor="middle" class="arch-t-sub">豁免 30 → 8</text>

  <line x1="454" y1="100" x2="470" y2="100" class="arch-wire" marker-end="url(#eh-ink)"/>

  <rect x="472" y="54" width="130" height="92" rx="4" class="arch-card-teal"/>
  <text x="537" y="76" text-anchor="middle" class="arch-t-title">Round 4</text>
  <text x="537" y="96" text-anchor="middle" class="arch-t-sub">阶段二类型破壁</text>
  <text x="537" y="114" text-anchor="middle" class="arch-t-sub">ExternOutcome[T]</text>
  <text x="537" y="132" text-anchor="middle" class="arch-t-sub">+ PG 单写 Outbox</text>

  <line x1="602" y1="100" x2="618" y2="100" class="arch-wire" marker-end="url(#eh-ink)"/>

  <rect x="620" y="54" width="130" height="92" rx="4" class="arch-card-teal"/>
  <text x="685" y="76" text-anchor="middle" class="arch-t-title">Round 5</text>
  <text x="685" y="96" text-anchor="middle" class="arch-t-sub">867/867 全绿</text>
  <text x="685" y="114" text-anchor="middle" class="arch-t-sub">16 公理 · 100% 变异</text>
  <text x="685" y="132" text-anchor="middle" class="arch-t-sub">PG16 + RMQ5.3 实测</text>

  <line x1="750" y1="100" x2="766" y2="100" class="arch-wire" marker-end="url(#eh-ink)"/>

  <rect x="768" y="54" width="124" height="92" rx="4" class="arch-card"/>
  <text x="830" y="76" text-anchor="middle" class="arch-t-title">Round 6</text>
  <text x="830" y="96" text-anchor="middle" class="arch-t-sub">A/B 同台硬审</text>
  <text x="830" y="114" text-anchor="middle" class="arch-t-sub">3.8 万行 Go vs</text>
  <text x="830" y="132" text-anchor="middle" class="arch-t-sub">3,177 行手写 Scala</text>

  <rect x="14" y="186" width="892" height="138" rx="4" class="arch-band-teal"/>
  <text x="28" y="208" class="arch-t-band-teal">RING 5 UPSTREAM CLOSURE · 已正式沉淀进 metarch-truthsrc main（零分叉单轨演进）</text>

  <rect x="28" y="224" width="272" height="84" rx="4" class="arch-card-teal"/>
  <text x="164" y="246" text-anchor="middle" class="arch-t-title">990c3dc · 强类型外部契约与门禁</text>
  <text x="164" y="266" text-anchor="middle" class="arch-t-sub">ExternOutcome[T] + Z3 QF_LIA 标量脱糖</text>
  <text x="164" y="284" text-anchor="middle" class="arch-t-sub">@FROM_EXTERN · 登录事件 / 豁免膨胀门禁</text>

  <line x1="300" y1="266" x2="322" y2="266" class="arch-wire-teal" marker-end="url(#eh-teal)"/>

  <rect x="324" y="224" width="248" height="84" rx="4" class="arch-card"/>
  <text x="448" y="246" text-anchor="middle" class="arch-t-title">f4155ad · SPEC-S19 回归修复</text>
  <text x="448" y="266" text-anchor="middle" class="arch-t-sub">路演补丁验证顺带揪出通配符导入回归</text>
  <text x="448" y="284" text-anchor="middle" class="arch-t-sub">Ring 3 验收套件重回 100% 全绿</text>

  <line x1="572" y1="266" x2="594" y2="266" class="arch-wire-teal" marker-end="url(#eh-teal)"/>

  <rect x="596" y="224" width="296" height="84" rx="4" class="arch-card-teal"/>
  <text x="744" y="246" text-anchor="middle" class="arch-t-title">4ac855b9 · postgres-outbox 正式合入</text>
  <text x="744" y="266" text-anchor="middle" class="arch-t-sub">单轨复用 · HikariCP + 自动 SQL 迁移 + RMQ 复连</text>
  <text x="744" y="284" text-anchor="middle" class="arch-t-sub">pre-pr 191/191 · ring3 33/33 · 下游零回归</text>

  <line x1="537" y1="146" x2="537" y2="186" class="arch-wire-teal" marker-end="url(#eh-teal)"/>
</svg>
</figure>
</div>

### Round 1：第一次背压很准，但给人的交互太不友好

刚把 15 份文档喂给 Agent 做 PRD ↔ Truth 蒸馏时，数学与结构化盘点立刻发挥了威力——一次性揪出了 8 个 PRD 里真正没说清的高危缺口：

- 个人资料（证件号/手机号）脱敏与留存制度、未成年人监护同意；
- 支付自动核实 3 次仍未知后的资金人工收尾与渠道拒付口径；
- 换地点关旧单后新单查询一直无结果时的防重复扣款证据；
- 外部创作工作台短期凭证如何免登交接、持续故障如何恢复；
- 后台改收件人并发时是否中止发送、[Apache RocketMQ](https://rocketmq.apache.org/docs/quickStart/01quickstart/) 目标环境死信与重投上限等。

**暴露的 UX 问题**：Agent 一次性甩出一张 8 行密密麻麻的开放式问答表，而且充斥着工程术语。用户根本看不下去，直接回了一句“你帮我决定吧”——结果就把真正需要人拍板的风险默默掩过去了。

**Ring 5 现场升级**：我们立即升级了 [`coarising_distill` 发现与访谈手册](https://github.com/co-arising/metarch-truthsrc/blob/main/skills/coarising_distill/references/discovery_and_uncertainty.md)：

1. **渐进式提案优先访谈**：每轮只问 **1–2 道原子化 A/B/C 选择题**，把推荐项标为 `(Recommended)`，并明确写出**选与不选、推迟与不推迟各自要承担的真实业务后果**；
2. **五类信息缺口分流矩阵**：
   - *业务策略* → A/B/C 提案 + 推荐默认；
   - *法务与隐私合规* → 先问上线司法管辖区，再按当地法规给可执行提案；
   - *外部接口协议* → 明确向技术方索要文档/脱敏报文/旧代码，严禁臆造；
   - *运维配置* → 只收集配置键名（如 `notify.bot.base_url`），绝不把地址与密钥写进真源；
   - *PRD 与原型冲突* → 摆出两处原文让业务拍板。
3. **零黑话签字汇报**：严禁直接吐 `openHotspots`、`unverifiedExterns`、`narrativeOnlyStories` 等内部字段名，必须翻译成“如果现在进下一步，哪些具体功能会没有代码/无法联调”。

### Round 2：戳破“目录 100%”的假绿泡沫

当最后一个阻塞配置键补齐后，阶段一严格编译退出码为 `0`，Z3 通过 22 份行为规约、0 张澄清卡，正向需求追踪 `161/161`、反向用例/故事追踪 `42/42` 均为 **100%**。

如果换作以前，这里可能就直接签字生成代码了。但我们刚落地的**双指标防假绿门禁**立刻亮出了真实数字：

> **叙事追踪覆盖率 `161/161 (100%)`，但可执行行为覆盖率仅为 `114/161 (70.8%)`**——仍有 **47 项需求**只停留在文字关联，**16 个故事**缺少应用层 `.ears` 行为规约（含到期订单核实、异常退款、考务工作台待办）。

用“写书”来类比：`161/161` 只是**目录列全了**，`114/161` 才是**真正写完正文并通过数学验证的部分**；直接进阶段二，那 16 个壳子故事会生成 **0 行核心编排代码**。

朋友选择让 Agent 分四批把剩下 16 个故事的 `.ears` 全部补齐。**仅耗时 12 分钟**：

- 可执行行为覆盖率从 **`114/161 (70.8%)` → `161/161 (100%)`**；
- 最终 Z3 验证通过 **35 份领域规约 + 21 份应用故事 = 56 份行为规约**（0 错误、0 警告、0 澄清卡）；
- 额外对新增的 16 个故事执行了 **35 次边界样例核对**（截止时刻、新旧卷上传上限、支付第三次未知、迟到收款、邮件回执丢失全部命中预期分支）。

### Round 3：签字前 5 分钟架构复核——抓出 AI 最容易蒙混过关的两个死角

拿到 100% 覆盖的签字包并打开离线 `signoff/atlas.html` 全景图后，我们在签字前只花了 **5 分钟人工复核**，一眼抓出了两个极其隐蔽的真问题和一个值得确认的边界：

1. **死角 ①：无状态登录被错建成事件溯源聚合事件**
   - 在 `Event Matrix` 里，报名账号聚合上赫然挂着 `CandidateLoggedIntoRegistrationPlatform`（每次验码成功就写一条领域事件并更新 `lastLoginAtMs`）。
   - 这是典型的事件溯源反模式：高频登录会撑爆聚合事件流，还把基础设施认证（AuthN）和领域状态混为一谈。
   - **修正**：普通登录剥离到入站认证层直签 JWT（聚合写入 **0 个事件**）；仅首次验码自动开户时写入一次 `RegistrationAccountRegistered`，同时把这条裁决自动沉淀进 `Hotspots` 架构决策台账。
2. **死角 ②：血缘豁免从 `6` 项暴增到 `30` 项（“豁免刷绿”）**
   - 补齐 16 个故事后，图谱左栏显示字段血缘豁免从 `6` 项飙升到 `30` 项（占比近四分之一）——AI 为了冲 `strict-lineage` 的 `0 错误`，把一批本该接通的业务字段批量塞进了 `external-read` 和 `notification-only` 豁免。
   - **复核结果**：**30 项豁免一口气撤销了 22 项，只保留 8 项**。不仅清掉了“用一条 `notification-only` 整包盖住关单事件 4 个核心字段”的盲区，还实打实**补接回了 29 条真实字段数据流**（抓出了**实收金额漏接缴费核对视图**、**邮件交付成功未绑定 SMTP 明确接受回执**两个真漏接线）。
3. **顺手确认的好设计：`ChannelPaymentOrder` 保留独立聚合**
   - 复核确认 `ChannelPaymentOrder` 并非过度建模：当 `EnrollmentOrder` 已经超时关单并释放名额后，第三方支付渠道仍可能迟到入账；独立的 `ChannelPaymentOrder` 负责按原渠道单去重回调/查单，并驱动按原交易全额异常退款，同时保持报名单关闭。

### Round 4：阶段二撞上真实编译器边界——`Boolean` 外部契约与 PostgreSQL 单写双突破

正式签字进入阶段二后，Agent 立刻停下来报告了一个真实的框架能力边界：

> 第三方支付查单/退款、外部创作工作台换短期令牌被生成器生成成了只返回 `Boolean / Future[Boolean]`，但业务编排必须拿回**原单状态、实收金额、退款凭证号、短期免登令牌**。

排查 `metarch-truthsrc` 源码后定位到根因：早期面向银行批量文件/通知场景时，`extern` 全部按 Z3 布尔谓词设计；阶段一 [`structure-loader.mjs`](https://github.com/co-arising/metarch-truthsrc/blob/main/lib/v2/structure-loader.mjs) 虽然解析了 `returns`，但没校验生成器能力，阶段二代码生成器则在 3 处硬编码了 `Boolean / Future[Boolean]`。

这次撞墙催生了**双轨并进、最终合流主干的两大突破**：

1. **官方主干强类型外部契约升级（[`990c3dc`](https://github.com/co-arising/metarch-truthsrc/commit/990c3dc)）**：落地**路线 C**——统一复用 `externContracts[].returns: <ValueObject>`，代码层生成强类型三态 **`ExternOutcome[T] = Ok(value) | Rejected(code, detail) | Unknown(reason)`**（彻底消除 `false` 与 `unknown` 混淆），Z3 层将 `.outcome`（闭域三态）与字段投影脱糖为纯 `QF_LIA` 标量（零 ADT 性能退化），血缘层新增 `@FROM_EXTERN`，并顺手把 `V2_DDD_AUTHN_EVENT_IN_AGGREGATE`、`V2_LINEAGE_BLANKET_WAIVER` / `V2_LINEAGE_WAIVER_INFLATION` 固化为永久门禁。实测官方 `990c3dc` 在这 161 条需求的真源上**一次严格编译通过**。
2. **PostgreSQL 单写权威 + 事务发件箱：从路演 PoC 反哺到官方正式合入（[`f4155ad`](https://github.com/co-arising/metarch-truthsrc/commit/f4155ad) + [`4ac855b9`](https://github.com/co-arising/metarch-truthsrc/commit/4ac855b9)）**：
   - 路演侧先在真实 PostgreSQL 16 + RocketMQ 5.3.2 隔离环境里实测跑通了 `PgAuthority` + `RocketMqOutbox`（同一连接原子写入 `stream` / `event` / `outbox`，第二个聚合拒单回滚后留 **0 事件、0 outbox**；刻意注入首次回执落库失败后，新主题收到 **2 条消息、1 个稳定 `eventId`**、旧主题 **0 污染**），并反哺了一版 8 文件、+376 行的生成器补丁（顺带帮官方提前揪出了 `SPEC-S19` 通配符导入回归，已在 `f4155ad` 修复）。
   - 官方主干随后对该补丁做了 **6 项生产级清理与加固**并正式合入 `main`（`4ac855b9`）：**不新增独立 target profile，也不分叉生成器**，仍在单一 `scala-cqrs-play-service-v2` 内 **100% 复用**现有领域/应用/API/Authz/`ExternOutcome[T]`/测试发射器，仅增加结构层声明开关 `writeAuthority: postgres-outbox`（缺省仍为 `akka-cluster-sharding`，字节级零回归）+ 可选 `outboxTopic: <LOGICAL_TOPIC>` 与 2 个轻量发射模块（[`postgres-authority.mjs`](https://github.com/co-arising/metarch-truthsrc/blob/main/lib/v2/targets/scala-play/postgres-authority.mjs) + [`rocketmq-outbox.scala.tmpl`](https://github.com/co-arising/metarch-truthsrc/blob/main/lib/v2/targets/scala-play/rocketmq-outbox.scala.tmpl)），同时补齐了**按上下文自动参数化（零业务名硬编码）**、**自动生成 SQL 迁移 `conf/evolutions/postgres/001_<ctx>_authority.sql`（含 [PostgreSQL `FOR UPDATE SKIP LOCKED`](https://www.postgresql.org/docs/16/sql-select.html#SQL-FOR-UPDATE-SHARE) 租约领取）与 `conf/reference.conf` 阻塞线程池**、**`PgAuthority` 升级 [HikariCP](https://github.com/brettwooldridge/HikariCP) 连接池 + 优雅停机**、**`RocketMqOutbox` 自动探活复连 `ReusableConnection`**、以及 **多子域 BC 合并透传与冲突拦截**。

### Round 5：阶段三真进程收口——记分卡全绿与真实中间件实证

在补齐 16 个聚合显式公理、分项乐观锁 `expectedVersion` 和独立 RocketMQ V2 主题后，路演交付了全绿质量记分卡与真进程运行证据：

| 质量维度 | 首轮阶段二 | 收口后实测结果 | 关键看点 |
| :--- | :---: | :---: | :--- |
| **自动化测试** | 856/856 | **867/867 PASS** + `sbt stage` PASS | 领域 291 + 应用 260 + 读模型 30 + HTTP 165 + 连接器/装配 121 |
| **聚合显式公理（Z3 归纳）** | 0/16 | **16/16 PASS（34 条有状态变更）** | 附带**防虚真检验（Vacuity Check）**：验证违反公理的状态可达、每条变更分支可达，防 AI 写废话公理 |
| **变异测试击杀率** | 领域 12/12 · 手写 23/24 | **领域 12/12 · 手写 24/24（100%）** | 第 24 个变异抓出真实权限安全边界：**角色字段被误传成单个字符串时必须拒绝且 0 dispatch** |
| **手写隔离区覆盖率** | 语句 75.96% / 分支 65.21% | **语句 88.52% / 分支 85.73%** | 含插桩 [Play Framework](https://www.playframework.com/documentation/2.8.x/Home) + PG 真实 HTTP 回归，双 80% 门禁通过 |
| **外部协议防漂移** | — | **11 项外部操作 · 38 组独立夹具 · 0 漂移** | 含本机真实 RSA2 签名支付对端；121/121 TCK 全绿 |
| **真实中间件对抗实测** | — | **PostgreSQL 16 + RocketMQ 5.3.2 全通** | ① 双并发抢最后 1 席 + 重启复用原二维码与截止时间；② 并发开考只出 1 卷、失败侧 0 事件 0 outbox；③ 预下单超时查到实收 250 分并防重下单（`409 PAYMENT_RECEIVED`）；④ 同分项并发保存 `200` vs `409 ANSWER_VERSION_CONFLICT`；⑤ Broker 已收但 DB ack 失败时重投字节级一致，旧主题收到 **0 条** |

### Round 6：同题 A/B 硬核对照——3.8 万行成熟 Go 版（A）vs co-arising 2.0 Scala 版（B）

把两套基于**同一份 15 文件 SHA-256 完全一致 PRD** 的实现拉到同一张只读审计台，得到了一组含金量极高的真实数据：

| 对比维度 | 版本 A · 成熟手写 Go 版 | 版本 B · co-arising 2.0 Scala 版 |
| :--- | :--- | :--- |
| **生产源码与手写面** | 427 文件，**38,019 行（100% 手写）** | 529 生成文件 **19,676 行** + 43 手写文件 **3,177 行**（合计 22,853 行；**纯生产生成占 86.10%，手写仅 13.90%**；含生成测试总计 92.08%） |
| **测试资产与覆盖强度** | 294 个手写测试文件 **52,433 行**（805 顶层测试）；默认 `go test` **57.8% 语句覆盖**（无变异门禁、无 Z3 证明） | 69 份自动生成锁定测试 **17,170 行（0 手写维护）**，**867/867 PASS**；手写区 **88.52% 语句 / 85.73% 分支** + **100% 变异击杀** + **16/16 Z3 公理证明** |
| **高危边界 ①：首笔预下单超时后查到实收** | **存在缺口**：首次建单在同一未提交 PG 事务内先写本地单再调外部预下单，报错回滚会丢失商户单号与请求关联，存在重复发起渠道请求窗口 | **已防住至异常款入账**：调外部前先独立提交支付意图，同键/换键重试先核原单；查到实收后同库原子提交实收凭证、渠道事件与 outbox，不再重复预下单 |
| **高危边界 ②：提交后发消息前崩溃** | **存在缺口**：选择提交后直发 MQ，数据库已提交但首次发出前进程崩溃缺通用同库待发接力 | **已防住生产端丢失**：业务事件与 [Transactional Outbox](https://microservices.io/patterns/data/transactional-outbox.html) 同库原子提交；真实 Broker 故障注入验证重投字节一致、旧主题 0 污染（消费端去重待切流前补齐） |
| **工程全量完备度（诚实账）** | **明显领先**：72 个 OpenAPI 操作全量装配，三端认证、到期交卷、双考官并发评分、OSS、Excel、TLS SMTP 均已接通 | **纵切深、横切浅**：36 个业务路由中 **8 个**接通 PG，其余 **28 个**（含评分、到期交卷、暂存初稿、查询、成绩邮件）尚未接入 PG 快照处理分支，返回 `503` |
| **规则变更触点与可追溯性** | 改“分项版本冲突”需复核 **3 处**；无自动源码行 → PRD 反查，文档/AC 靠人工同步 | 改“分项版本冲突”需复核 **4 处**（端口 + EARS + 手写槽 + 手写 PG 快照）；生成代码精确反查到规则行（如 `ExamRecordRules.scala:20 -> exam-record-start.ears:16`），手写槽目前仅反查到故事第 1 行；AC / 决策表 / Atlas 由真源确定性重出 |

<div class="co-report co-taxonomy">
<div class="verdict">
<p><strong>这场 A/B 对照最清醒的结论：</strong></p>
<p><strong>如果要立刻上线跑全业务</strong>：选装配完整的 Go 版（A），但<strong>立刻把 B 抓出来的 2 个 P0 漏洞补进 A</strong>（独立落盘支付意图 + 同库 Outbox）——光是抓出这两个线上可能出资损与状态断裂的窗口，跑一趟 <code>co-arising 2.0</code> 就已经值回票价。</p>
<p><strong>如果要看长期质量与维护杠杆</strong>：B 用不到 <strong>1/10 的手写生产代码</strong>和 <strong>0 行手写锁定测试</strong>，拿到了 Go 版很难靠人力维持的形式化公理、100% 变异击杀和 0 漂移外部协议体系；但 B 也清晰暴露出<strong>“PG 快照与路由接线过度依赖手写胶水”</strong>这个当前最大短板。</p>
</div>
</div>

## 二、给后来者的「PRD → 活服务」实战体验指引（避坑手册）

如果你打算拿自己手里的真实 PRD 跑一遍 `co-arising 2.0`（可对照阅读 [co-arising 2.0 GA 完整指南](https://co-arising.github.io/zh/articles/co-arising-v2-ga-prd-to-running-guide-20261126/) 与 [Timed-Box 棕地绞杀实战](https://co-arising.github.io/zh/articles/timed-box-brownfield-strangler-modernization-20261202/)），按以下 5 步走，可以一次性避开我们在本次路演踩过的所有坑。

### 第 0 步：启动前 30 秒检查（防工具仓踩坑）

1. **拉齐官方主干**：确保 `metarch-truthsrc` 在 **[`4ac855b9`](https://github.com/co-arising/metarch-truthsrc/commit/4ac855b9) 或更高版本**（已完整内置渐进式 A/B/C 访谈、双指标可执行覆盖率、`ExternOutcome[T]` 强类型外部接口、DDD 登录事件检查、血缘豁免膨胀预警，以及官方加固版 `writeAuthority: postgres-outbox` + `outboxTopic` 单库事务/发件箱发射器）。
2. **两条红线先给 Agent 立规矩**：
   - 严禁手改 `canonical-v2.json` 和 `generated-scaffold/`；
   - **如遇生成器能力不足，先不要授权 Agent 魔改本地 `metarch-truthsrc`**（避免工具仓分叉），先走官方主干或向上游提 Ring 5 补丁。

### 第 1 步：PRD 蒸馏、写权威选型与签字前「5 分钟防假绿自查清单」

阶段一跑完严格编译后，**千万不要只看“退出码 0 / 正向覆盖 100%”就盲目签字**，花 5 分钟逐项过这 6 关：

1. **盯紧双指标覆盖率**：打开 `signoff/prd-coverage.md`，不仅看“需求追踪覆盖率”，**必须看“可执行行为覆盖率”**——如果低于 100%，明确做决定：是要让 Agent 分批补齐剩余壳子故事，还是显式标 `status: deferred` 只跑核心主干 MVP；
2. **扫一眼 `signoff/atlas.html` 的事件矩阵**：重点抓有没有把无状态动作（如普通登录、查 Token）错建成聚合事件，确认跨生命周期的资金流水与业务订单是否合理拆聚；
3. **审查 `signoff/lineage.md` §2 豁免汇总**：只要豁免条数异常多（或出现一条 `notification-only` 盖住多个字段），必须要求 Agent 逐条自证，**严防“豁免刷绿”掩盖真实漏接线**；
4. **数据返回型外部接口一步到位**：凡是需要拿回金额、状态、凭证、令牌的外部 RPC，直接在 `externContracts[].returns` 声明对应 `valueObject` 并配 `wire.responseFields` + `outcomeMapping: ok | rejected | unknown`，`.story.ears` 里用 `.outcome` 和 `.<field>` 判断；
5. **给每个聚合写 1–3 条硬 `axioms:`**：不要留 `0/N`，把最怕坏掉的业务底线（如“总分 ∈ [0,100]”、“不能既已支付又未付关闭”、“提交时刻 ≥ 开考时刻”）写进公理让 Z3 归纳证明；
6. **按团队运维偏好声明写权威（可选）**：缺省走 `writeAuthority: akka-cluster-sharding`；如果团队偏好**单库 PostgreSQL ACID + 事务性发件箱**（不想背 Akka Cluster + MongoDB），直接在 `structures/*.yaml` 声明 `writeAuthority: postgres-outbox`（需要发 MQ 时加 `outboxTopic: <LOGICAL_TOPIC>`）——生成器会自动产出 HikariCP `PgAuthority`、SQL 迁移文件、`reference.conf`、`RocketMqOutbox` 及 `PgSession` 接线，并与 `ExternOutcome[T]` 完全正交共存（仅需在手写 `ServerSnapshotProviderImpl.within` 中实现业务快照装载）。

### 第 2 步：阶段二生成、独立盲审与对手方夹具

1. 生成代码与锁定测试（已有手写槽位后，**严禁再传 `--overwrite-cloze`**）；
2. 用 `coarising-cloze-worker` 逐槽填充 `handwritten/`，并在每个槽位完成后做独立盲审与 `verify-v2 --strict --mutation-gate --handwritten-mutation-gate`——**别忽略任何 1 个存活变异体**，它往往就是真实的安全或边界漏洞；
3. 对本地已有接口文档或旧代码依据的外部系统，立即用 `coarising-extern-integrate` 编写独立 `governance/counterparty-fixtures/*.yaml`，跑通 `mock-externs-v2 --validate-drift`（0 漂移）与连接器/装配 TCK；暂时缺对方文档的先保留显式登记，绝不臆造报文。

### 第 3 步：阶段三活服务验收「五件套」

不要只听 Agent 说“测试全绿”，要求它按以下五件套交付肉眼可验的证据：

1. **离线工作坊 `workshop.html`**：从知识节点点开看源码、锁定测试、变异与盲审证据；
2. **PRD 覆盖报告 + `atlas.html`**：确认 PRD 原文指纹为 `CURRENT`、可执行覆盖达标、未归类原文已人工抽查；
3. **质量记分卡 `scorecard-v2 --require-evidence`**：核对聚合公理数、纯生产代码生成率、手写语句/分支覆盖率、领域与手写变异击杀率、治理文件分类 100%；
4. **双向定位 `locate-v2`**：随机抽 1 行生成代码和 1 行手写代码，确认能反查到 `.ears` 规则与 PRD 行号；
5. **真进程活体回放**：至少用真实 HTTP + 真实数据库跑通 1 条核心并发写事务（测 `401 / 403 / 400 / 200 / 409` 及重启恢复），并留存原始请求/响应与 DB 断言 JSON。

### 第 4 步：存量系统的务实融合策略（P1 → P2 → P3）

如果团队已有老系统，不必一步赌全量重写：

- **P1**：先用 `co-arising 2.0` 的阶段一建模 + Z3 + 血缘审计反查老系统的隐蔽缺陷（如支付意图丢失、双写丢消息），立刻修补老系统 P0 漏洞；
- **P2**：挑选并发最痛、规则最复杂的 1–2 个核心垂直切片接通真库，拿老系统的集成用例做同输入双跑比对；
- **P3**：在独立版本消息主题（如 `*_V2`）上验证生产端与消费端幂等去重，全部绿灯后再平滑切流。

## 三、后续迭代升级路线图（`metarch-truthsrc` Ring 5 演进指引）

这次真实路演帮我们把 `metarch-truthsrc` 从“实验室好用的编译器”推向“真实 Web SaaS 团队开箱即用的工程底座”。

### 已在本轮沉淀进官方主干（`990c3dc` → `f4155ad` → `4ac855b9`）

- 渐进式 A/B/C 提案访谈协议 + 五类信息缺口路由 + 零黑话后果披露；
- PRD 双指标门禁（叙事覆盖 vs 可执行覆盖，`V2_PRD_NARRATIVE_ONLY`、`V2_LINEAGE_UNSPECIFIED_STORY`）与 `scorecard-v2` 发版阻断；
- 强类型数据返回外部契约 **`ExternOutcome[T]`** + Z3 标量投影脱糖 + `@FROM_EXTERN` 血缘 + 响应字段防漂移；
- DDD 无状态登录事件预警（`V2_DDD_AUTHN_EVENT_IN_AGGREGATE`）与血缘整包/膨胀豁免预警（`V2_LINEAGE_BLANKET_WAIVER` / `V2_LINEAGE_WAIVER_INFLATION`）；
- **PostgreSQL 单写权威 + RocketMQ Claim-Check 发件箱（[`4ac855b9`](https://github.com/co-arising/metarch-truthsrc/commit/4ac855b9)）**：在单一 `scala-cqrs-play-service-v2` 内 100% 复用领域/应用/API/Authz/`ExternOutcome[T]`/测试生成器，支持声明 `writeAuthority: postgres-outbox` + `outboxTopic`，自动生成上下文参数化的 HikariCP [`PgAuthority`](https://github.com/co-arising/metarch-truthsrc/blob/main/lib/v2/targets/scala-play/postgres-authority.scala.tmpl)、`conf/evolutions/postgres/001_<ctx>_authority.sql`、`conf/reference.conf`、`RocketMqOutbox`（自动复连）与 `PgSession` 事务接线（已通过 `pre-pr` 191/191 `test:v2`、`ring3` 33/33 验收套件含 `SPEC-S19`/`SPEC-S32`/`SPEC-S33`，以及下游业务仓零回归验证）。

### 下一阶段核心升级清单（按影响力排序）

| 优先级 | 升级主题 | 要解决的路演真实痛点 | 具体落地设计 |
| :---: | :--- | :--- | :--- |
| **P0** | **`postgres-outbox` 路由快照自动装配 + Ring-4 实库/MQ 门禁** | 底层 PG 事务与 Outbox 引擎已合入主干，但 36 个业务路由中仍有 28 个卡在手写 `ServerSnapshotProviderImpl.within` 的快照查询与路由分派胶水 | 基于真源中已声明的 `stateSnapshot` 依赖与 `readModels` 查询键，自动生成默认 `PgSnapshotLoader` 与 `ServerSnapshotProviderImpl.within` 事务分派，将手写胶水再砍 70%+；同时把 PostgreSQL + RocketMQ 故障重投演练纳入官方 Ring-4 Docker 自动化回归 |
| **P1** | **Z3 公理防虚真检查（Vacuity Check）** | 防止 AI 写永真废话公理或不可达死分支来“凑绿” `N/N` 聚合公理指标 | 在 `smt-encoder.mjs` / `compiler.mjs` 的公理归纳检验中强制增加 `SAT(¬Axiom)`（确保公理非永真）与 `SAT(Axiom ∧ Guard)`（确保变更分支可达） |
| **P1** | **`scorecard-v2` 双口径生成率 + 分支 80% 门禁 + 权限类型混淆反例** | 记分卡生成率把生成测试混入分母（92.08% vs 纯生产 86.10%）；分支覆盖与角色标量类型混淆需自动门禁化 | 分开展示「纯生产代码生成占比」与「含测试总生成占比」；将手写分支覆盖 ≥ 80% 纳入默认门禁；在锁定测试发射器中为受控路由补充非法/标量 `roles` 安全反例 |
| **P2** | **`locate-v2` 手写 `@cloze` 槽内规则级定位** | 手写代码行目前只能反查到故事文件第 1 行，无法精确到具体 EARS 规则与 PRD 句子 | 扫描 `@cloze` 槽内就近的 `ruleId = "..."` / 错误码常量并映射回 `.ears` 具体规则行与 `prdRefs` |
| **P2** | **乐观锁 / 版本检查下沉确定性层** | 修改“分项版本冲突”时 B 触点（4 处）多于 Go 版（3 处） | 将常规实体/子项版本号乐观锁校验模式化下沉到 Channel 4A 确定性生成与 PG 快照加载生成，把规则变更压缩回“只改真源” |

## 结语

这场路演最让人振奋的，不是 `867/867` 或 `16/16` 这些漂亮数字，而是它完整跑通了一次 **Ring 5（On-the-Loop）工程进化闭环**：

1. 当一套工程系统把“需求覆盖、数学公理、数据血缘、外部协议、变异击杀、真进程事务”全部串成自动化背压环时，即便面对 3.8 万行高水准手写生产系统，依然能在最容易出生产事故的分布式缝隙里精准抓出真漏洞；
2. 而每一次实战撞墙——从渐进式访谈、可执行覆盖双指标、`ExternOutcome[T]`，到由路演反哺并经生产加固正式合入主干的 `writeAuthority: postgres-outbox`——都没有停留在个案补丁，而是永久沉淀成了 `metarch-truthsrc` 编译器与门禁的标准能力。

接下来把“路由快照最后一公里自动装配 + Z3 公理防虚真 + 手写规则级定位”补齐后，`co-arising 2.0` 就真正完成了从“高可靠内核生成器”到“全链路单库/分布式开箱即用工程底座”的跨越。
