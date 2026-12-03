# 从一份 161 条需求的真实 PRD 到全绿活服务：co-arising 2.0 实战路演复盘、结果验证与持续探索

验证一套 AI 工程方法论最怕两种“自嗨”：一种是拿 TodoList 演示“三分钟写完 CRUD”；另一种是拿一个烂尾基线来衬托自己。这一次我们挑了一块真正的硬骨头——拿同一份涵盖 **15 份业务文档与交互原型、161 条范围内需求**的真实生产级 PRD（匿名化为**在线实操认证考试平台 ExamHub**），与一位资深架构师此前打磨完成的 **38,019 行 Go 生产实现（52,433 行手写测试、805 个顶层测试、72 个 OpenAPI 契约）** 做同题背靠背硬核路演。

本文按**「先看结果验证（质量/覆盖率与 Token 成本面硬对比）→ 再拆如何达成（六回合实战与避坑指引）→ 最后坦诚盘点仍在探索与待解决的真实瑕疵」**展开，所有代码行数、测试、覆盖率与缺陷案例均为实测真值，并标注已合入 [metarch-truthsrc](https://github.com/co-arising/metarch-truthsrc) 官方主干（[`990c3dc`](https://github.com/co-arising/metarch-truthsrc/commit/990c3dc) → [`f4155ad`](https://github.com/co-arising/metarch-truthsrc/commit/f4155ad) → [`4ac855b9`](https://github.com/co-arising/metarch-truthsrc/commit/4ac855b9)）的演进闭环。

<div class="co-report co-taxonomy">
<div class="verdict">
<p><strong>核心实测结论先看：</strong></p>
<p><strong>① 质量确定性与可测试性跃升：17,170 行自动生成锁定测试，在覆盖深度上反超 52,433 行手写测试。</strong> 对照 Go 版手写了 <strong>52,433 行测试（805 个顶层测试）</strong>，默认 <code>go test</code> 语句覆盖仍停留在 <strong>57.8%（未达 60%）</strong>；而 <code>co-arising 2.0</code> 借助 <strong>66 种 Artifact Type 的整洁洋葱代码架构</strong>，仅用 <strong>17,170 行零人工维护的锁定测试</strong>就跑出 <strong>867/867 PASS</strong>、<strong>手写区 88.52% 语句 / 85.73% 分支覆盖</strong>、<strong>100% 变异击杀（领域 12/12 + 手写 24/24）</strong>、<strong>16/16 聚合 Z3 归纳公理（含防虚真检验）</strong>，并在 3.8 万行成熟基线上精准抓出 <strong>2 个真实 P0 级分布式一致性缺口</strong>。</p>
<p><strong>② 成本与 Token 消耗面差出一个数量级：纯 LLM 只触碰“真源蒸馏 + 3,177 行手写槽”。</strong> 对照 Go 版累计 <strong>38,019 行生产代码 + 52,433 行手写测试 + 72 份 OpenAPI 契约（&gt;90,452 行）</strong> 全部落在人工/LLM 编写与维护面上；<code>co-arising 2.0</code> 仅把 <strong>13.90%（3,177 行）生产代码</strong>与轻量真源留给 LLM 推理，其余 <strong>19,676 行生产骨架（86.10%）+ 17,170 行锁定测试（合计 36,846 行交付代码）+ AC / 决策表 / Atlas / SQL 迁移</strong>全由确定性编译器 <strong>0 Token</strong> 派生。</p>
<p><strong>③ 我们依然在持续探索，诚实摊开当前短板。</strong> 路演既通过 Ring 5 把渐进 A/B/C 访谈、双口径覆盖、<code>ExternOutcome[T]</code> 与单库 <code>writeAuthority: postgres-outbox</code> 正式合入主干，也如实暴露出 <strong>AI 一次性 PRD → Truth 蒸馏的质量瑕疵</strong>（如领域事件误判、空壳覆盖与血缘豁免刷绿）以及 <strong>28/36 路由仍卡在手写 PG 快照胶水</strong>的最后一公里缺口。</p>
</div>

<section class="hero-strip" id="co-metrics" aria-label="ExamHub 同题路演核心实证指标">
<div>
<div class="metric-val accent">88.5% vs 57.8%</div>
<div class="metric-label"><strong>17,170 行</strong>自动锁定测试达成 <strong>88.52% 语句 / 85.73% 分支 + 100% 变异击杀</strong>；对照 Go 版 <strong>52,433 行</strong>手写测试默认覆盖 <strong>57.8%</strong></div>
</div>
<div>
<div class="metric-val accent">13.9% 手写面</div>
<div class="metric-label">仅 <strong>3,177 行</strong>手写生产代码（vs Go <strong>38,019 行</strong> 100% 手写）；<strong>36,846 行</strong>生成代码与锁定测试由编译器 <strong>0 Token</strong> 产出</div>
</div>
<div>
<div class="metric-val">867 / 867</div>
<div class="metric-label">全量测试通过 + <strong>16/16</strong> Z3 聚合公理 + <strong>161/161</strong> 可执行 PRD 覆盖 + <strong>11 项外部接口 38 组夹具 0 漂移</strong></div>
</div>
<div>
<div class="metric-val accent2">2 P0 + PG16</div>
<div class="metric-label">抓出成熟 Go 版 <strong>2 个 P0 分布式一致性缺口</strong>；真实 PostgreSQL 16 + RocketMQ 5.3.2 并发回滚与重投验证通过</div>
</div>
</section>
</div>

## 引子：一场不讨巧的同题路演

本次路演刻意选择了两个“绝不放水”的前提条件：

- **同一份 SHA-256 一致的真实生产级 PRD**：涵盖 15 份业务文档与交互原型、**161 条范围内需求**（另含 3 条延期、1 条范围外），覆盖考生报名支付、名额并发抢占、开考出卷、限时实操与分项保存、到期自动交卷、双考官评分防覆盖、成绩文件与邮件交付，以及 11 项外部接口（第三方支付渠道、外部创作工作台换票、协作群机器人提醒、短信、消息队列等）。
- **一位极其强悍的对照对手（版本 A）**：一位资深架构师朋友此前已完成这套系统的 **Go 生产实现**——**38,019 行手写生产代码 + 52,433 行手写测试（805 个顶层测试）+ 72 个 OpenAPI 契约（569 组请求/响应校验）**，并且为并发开考、到期交卷竞争、分项乐观锁、双考官并发评分和 SMTP 最终回执丢失都写了真实 [PostgreSQL](https://www.postgresql.org/docs/16/index.html) / TLS SMTP 集成测试。

目标非常纯粹：**从这份完全相同的 PRD 出发，用 `co-arising 2.0`（版本 B）走通“真源蒸馏 → [Z3 SMT](https://github.com/Z3Prover/z3) 数学验证 → 确定性生成 + 隔离区 `@cloze` → 真实数据库与消息队列活体运行”，再把版本 A 和版本 B 拉到同一张只读审计台上做结果验证与过程复盘。**

---

## 一、先看结果验证：结果性指标与过程 / Token 成本硬核对照

### 1.1 结果性指标对比：66 种 Artifact Type 整洁架构如何拉升质量确定性

把两套同源实现拉到同一张只读审计台后，最先映入眼帘的不是“谁写得快”，而是**架构可测试性与缺陷拦截深度的结构性差异**：

| 结果性指标 | 版本 A · 成熟手写 Go 版 | 版本 B · co-arising 2.0 Scala 版 | 工程启示 |
| :--- | :--- | :--- | :--- |
| **生产源码与手写面** | 427 文件，**38,019 行（100% 手写）** | 529 生成文件 **19,676 行（86.10%）** + 43 手写文件 **3,177 行（13.90%）**；含生成测试总生成占比 **92.08%** | 纯生产手写面不到版本 A 的 **1/10**，核心骨架与边界由确定性编译器统一托管 |
| **测试体量 vs. 实测覆盖强度** | 294 个手写测试文件 **52,433 行**（805 个顶层测试），默认 `go test` 语句覆盖仅 **57.8%（未到 60%）**；无变异门禁、无数学证明 | 69 份自动生成锁定测试 **17,170 行（0 手写维护）**，**867/867 PASS**；手写隔离区 **88.52% 语句 / 85.73% 分支覆盖** + **100% 变异击杀（领域 12/12 + 手写 24/24）** + **16/16 Z3 归纳公理** | **关键结论**：用不到 **1/3 的测试代码量（且 0 人工维护）** 跑出远超 57.8% 的覆盖与 100% 变异击杀——证明 **66 种 Artifact Type 的洋葱五层整洁架构天生具备更高的可测试性，直接提升了质量的确定性** |
| **外部协议防漂移** | 72 个 OpenAPI 契约（569 组请求/响应校验），依赖手工维护 | **11 项外部操作 · 38 组独立对手方夹具 · 0 漂移**（含本机真实 RSA2 签名支付对端；121/121 TCK 全绿） | 外部边界显式隔离在 Port / ToolGate 后，对端协议变更可自动检出漂移 |
| **高危边界 ①：首笔预下单超时后查到实收** | **存在 P0 缺口**：首次建单在同一未提交 PG 事务内先写本地单再调外部预下单，报错回滚丢失商户单号关联，存在重复发起渠道请求窗口 | **已防住至异常款入账**：受三阶段外部协议约束，调外部前先独立提交支付意图，重试先核原单；查到实收后同库原子提交凭证、渠道事件与 outbox（`409 PAYMENT_RECEIVED`） | 仅这一处提前拦截线上资损/重复扣款风险，跑一趟阶段一建模 + Z3 就已值回票价 |
| **高危边界 ②：提交后发消息前崩溃** | **存在 P0 缺口**：选择提交后直发 MQ，数据库提交成功但首次发出前进程崩溃缺乏通用同库待发接力 | **已防住生产端丢失**：业务事件与 [Transactional Outbox](https://microservices.io/patterns/data/transactional-outbox.html) 同库原子提交；真实 RocketMQ 5.3.2 故障注入实测重投字节级一致、旧主题 **0 污染**（消费端去重待切流前补齐） | 把“隐蔽分布式缝隙”变成编译器默认内置的确定性模式（已合入 `4ac855b9`） |
| **工程全量完备度（诚实账）** | **明显领先**：72 个 OpenAPI 操作全量装配，三端认证、到期交卷、双考官并发评分、OSS、Excel、TLS SMTP 均已接通 | **纵切深、横切浅**：36 个业务路由中 **8 个**已接通真实 PG16 + RocketMQ 5.3.2，其余 **28 个**（评分、到期交卷、查询、成绩邮件等）尚未接通 PG 快照分支，返回 `503` | 清晰暴露当前最大工程瓶颈：**路由层 PG 快照胶水仍需手写**（见第三章 P0 路线图） |
| **规则变更触点与可追溯性** | 改“分项版本冲突”需复核 **3 处**；无自动源码行 → PRD 反查，文档/AC 靠人工同步 | 改“分项版本冲突”需复核 **4 处**（端口 + EARS + 手写槽 + 手写 PG 快照）；生成代码精确反查规则行（`ExamRecordRules.scala:20 -> exam-record-start.ears:16`），手写槽目前仅反查到故事第 1 行；AC / 决策表 / Atlas 自动重出 | 生成层已实现精确双向溯源；手写槽细粒度定位与乐观锁下沉仍在演进 |

### 1.2 过程性指标与 LLM Token 消耗结构对比：为什么成本差距是数量级的

衡量 AI 时代的研发成本，不能只看单次 Prompt 耗时，而要看**哪些交付物落在“反复消耗 LLM Token 与人类心智”的面上，哪些落在“零 Token 确定性编译与派生”的面上**：

| 过程与成本维度 | 版本 A · 常规 / AI 辅助手写 Go 版 | 版本 B · co-arising 2.0 Scala 版 | 规模级落差说明 |
| :--- | :--- | :--- | :--- |
| **真正消耗 LLM Token / 人工编写的资产面** | **38,019 行生产代码 + 52,433 行手写测试 + 72 份 OpenAPI 契约（累计 &gt;90,452 行代码与契约）** | **仅两小块**：① **PRD → 分层真源蒸馏**（35 份领域 `.ears` + 21 份应用 `.story.ears` + 结构/绑定 YAML）；② **3,177 行手写隔离区代码 + 少量手写补充测试** | 即便后续补齐版本 B 剩余 28 条路由的 PG 接线，需要 LLM/人工编写与维护的代码面依然比版本 A 小一个数量级 |
| **零 Token 确定性编译 / 派生产物** | 几乎为 0（业务代码、测试、文档、契约均需手写或靠 LLM 重复生成维护） | **19,676 行生产骨架 + 17,170 行锁定测试（合计 36,846 行代码）** + 中文 AC + DMN 决策表 + Atlas 全景图 + Workshop 离线包 + SQL 迁移 | 每改一次需求只需重跑秒级编译器，不花 1 个 Token 重写样板代码与黑盒测试 |
| **关键过程实测节奏** | 长期多轮手写打磨与回归维护（含大量手工集成测试编写） | • 补齐 16 个故事 `.ears`（可执行覆盖 **70.8% → 100%**）：**12 分钟**<br/>• 签字前人工架构复核（剥离登录事件 + 血缘豁免 30→8 + 补接 29 条字段流）：**5 分钟** | 机器把繁琐的冲突检查、覆盖率盘点与血缘追踪自动化，让人类只花 5–12 分钟盯最值钱的架构决策 |
| **精确 LLM Token 账单（Input / Cache / Output）与总墙钟耗时** | *待导入双方 Agent 会话日志回填精确值* | *待导入双方 Agent 会话日志回填精确值* | 我们在框架中保留精确账单字段，不凭估算编造数字；后续导入实测会话日志即可补齐精确 Token 比值 |

<div class="co-report co-taxonomy">
<div class="verdict">
<p><strong>结果验证阶段最清醒的判断：</strong></p>
<p><strong>如果要立刻上线跑全业务</strong>：选装配完整的 Go 版（A），但<strong>立刻把 B 抓出来的 2 个 P0 漏洞补进 A</strong>（独立落盘支付意图 + 同库 Outbox）。</p>
<p><strong>如果要看长期的质量确定性与成本杠杆</strong>：B 用不到 <strong>1/10 的手写生产代码</strong>和 <strong>1/3 体量、0 人工维护的锁定测试</strong>，拿到了 5.2 万行手写测试都没打到的覆盖深度、100% 变异击杀和数学公理证明——这就是整洁架构生成器 + 形式化门禁带来的结构性红利。</p>
</div>
</div>

---

## 二、如何达成的：六回合实战复盘与工程闭环

上述结果并不是“把 PRD 丢给大模型一键生成”魔法变出来的，而是通过**六回合真实撞墙 + 多重反馈环背压**一步步收敛出来的：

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

### Round 1：渐进式 A/B/C 提案访谈替代“8 问大表拷问”

刚把 15 份文档喂给 Agent 蒸馏时，10 维盲区雷达一次性揪出了 8 个 PRD 里真正没说清的高危缺口（个人证件脱敏与留存、支付 3 次未知后的资金收尾、换地点关旧单防重扣、外部创作平台短期免登交接、后台并发改收件人 TOCTOU 竞态、[Apache RocketMQ](https://rocketmq.apache.org/docs/quickStart/01quickstart/) 死信上限等）。但 Agent 一次性甩出 8 行开放式问答题，把业务方逼成“你帮我决定吧”。

我们当场通过 Ring 5 升级了 [`coarising_distill` 发现与访谈手册](https://github.com/co-arising/metarch-truthsrc/blob/main/skills/coarising_distill/references/discovery_and_uncertainty.md)：每轮只问 **1–2 道原子 A/B/C 选择题**、标明 `(Recommended)` 与正反后果，并按 **5 类信息缺口**（业务策略 / 法务隐私先问司法管辖区 / 外部接口严禁臆造 / 运维只收键名 / PRD 与原型冲突）分流处理。

### Round 2：双指标防假绿门禁戳破“目录 100%”泡沫

第一版严格编译退出码为 `0`、正向需求追踪 `161/161 (100%)`，但双指标防假绿门禁立刻拦住签字：

> **叙事追踪覆盖 `161/161 (100%)`，但可执行行为覆盖仅为 `114/161 (70.8%)`**——47 项需求只挂在目录上，16 个故事没有应用层 `.ears` 规约，直接进阶段二会生成 **0 行编排代码**。

Agent 用 **12 分钟**分四批补齐全部 16 个故事：可执行行为覆盖率从 **`70.8%` → `100%`**，最终 Z3 验证通过 **35 份领域规约 + 21 份应用故事 = 56 份行为规约**（0 错误、0 警告、0 澄清卡），并额外完成 35 次边界样例核对。

### Round 3：签字前 5 分钟架构复核——剥离误建登录事件 & 撤销 22 项刷绿豁免

打开离线 `signoff/atlas.html` 全景图后，仅花 **5 分钟人工复核**就精准抓出两个深层盲区：

1. **剥离无状态登录事件**：将 `RegistrationAccount` 聚合上每次验码都写流的 `CandidateLoggedIntoRegistrationPlatform` 剥离至入站 JWT 认证层（0 聚合事件），仅首次自动建档写入一次 `RegistrationAccountRegistered`；
2. **打掉血缘“豁免刷绿”**：字段血缘豁免从 `30` 项砍至 `8` 项（撤销 22 项），不仅清除了整包遮盖关单 4 个核心字段的 `notification-only` 盲区，还实打实**补接回 29 条真实字段数据流**（抓出实收金额漏接缴费核对视图、邮件交付未绑定 SMTP 明确接受回执两个真漏接线）；
3. **确认独立资金聚合**：保留 `ChannelPaymentOrder` 与 `EnrollmentOrder` 解耦，稳妥承接“报名单超时关单后第三方支付迟到入账并触发异常全额退款”的真实资金场景。

### Round 4：强类型外部契约 `ExternOutcome[T]` + 单库 `postgres-outbox` 双突破

进入阶段二后，团队撞上编译器早期按布尔谓词设计 `extern` 的边界（支付宝查单/退款与创作台换票需返回原单状态、实收金额、凭证号、短期令牌）。由此催生两项已正式合入官方 `main` 的升级：

1. **强类型三态外部契约（[`990c3dc`](https://github.com/co-arising/metarch-truthsrc/commit/990c3dc)）**：统一复用 `externContracts[].returns: <ValueObject>`，生成强类型三态 **`ExternOutcome[T] = Ok(value) | Rejected(code, detail) | Unknown(reason)`**，Z3 层脱糖为纯 `QF_LIA` 标量投影，血缘层新增 `@FROM_EXTERN`，并固化登录事件预警与豁免膨胀预警门禁；
2. **PostgreSQL 单写权威 + 事务发件箱正式合入（[`f4155ad`](https://github.com/co-arising/metarch-truthsrc/commit/f4155ad) + [`4ac855b9`](https://github.com/co-arising/metarch-truthsrc/commit/4ac855b9)）**：仍在单一 `scala-cqrs-play-service-v2` 内 100% 复用现有生成器，新增结构声明 `writeAuthority: postgres-outbox` + `outboxTopic`，自动产出上下文参数化的 [HikariCP](https://github.com/brettwooldridge/HikariCP) [`PgAuthority`](https://github.com/co-arising/metarch-truthsrc/blob/main/lib/v2/targets/scala-play/postgres-authority.scala.tmpl)、[PostgreSQL `FOR UPDATE SKIP LOCKED`](https://www.postgresql.org/docs/16/sql-select.html#SQL-FOR-UPDATE-SHARE) SQL 迁移与自动复连 `RocketMqOutbox`。

### Round 5：真进程全绿收口与真实中间件对抗演练

补齐 16 个聚合显式公理、分项乐观锁 `expectedVersion` 与独立 RocketMQ V2 主题后，记分卡全面转绿：

| 质量维度 | 首轮阶段二 | 收口后实测结果 | 关键看点 |
| :--- | :---: | :---: | :--- |
| **自动化测试** | 856/856 | **867/867 PASS** + `sbt stage` PASS | 领域 291 + 应用 260 + 读模型 30 + HTTP 165 + 连接器/装配 121 |
| **聚合显式公理（Z3 归纳）** | 0/16 | **16/16 PASS（34 条有状态变更）** | 附带**防虚真检验（Vacuity Check）**：验证违反公理的状态可达、每条变更分支可达 |
| **变异测试击杀率** | 领域 12/12 · 手写 23/24 | **领域 12/12 · 手写 24/24（100%）** | 第 24 个变异抓出真实安全边界：**角色字段被误传成单个字符串时必须拒绝且 0 dispatch** |
| **手写隔离区覆盖率** | 语句 75.96% / 分支 65.21% | **语句 88.52% / 分支 85.73%** | 含插桩 [Play Framework](https://www.playframework.com/documentation/2.8.x/Home) + PG 真实 HTTP 回归，双 80% 门禁通过 |
| **外部协议防漂移** | — | **11 项操作 · 38 组独立夹具 · 0 漂移** | 含本机真实 RSA2 签名支付对端；121/121 TCK 全绿 |
| **真实中间件对抗实测** | — | **PostgreSQL 16 + RocketMQ 5.3.2 全通** | ① 双并发抢最后 1 席 + 重启复用原二维码与截止时间；② 并发开考只出 1 卷、失败侧 0 事件 0 outbox；③ 预下单超时查到实收 250 分并防重下单（`409`）；④ 同分项并发保存 `200` vs `409`；⑤ Broker 已收但 DB ack 失败时重投字节级一致，旧主题 **0 污染** |

### 给后来者的「PRD → 活服务」5 步避坑速查

如果你也想拿真实 PRD 跑一遍 `co-arising 2.0`（配套参考 [co-arising 2.0 GA 完整指南](https://co-arising.github.io/zh/articles/co-arising-v2-ga-prd-to-running-guide-20261126/) 与 [Timed-Box 棕地绞杀实战](https://co-arising.github.io/zh/articles/timed-box-brownfield-strangler-modernization-20261202/)）：

1. **先拉齐主干并立两道红线**：使用 `metarch-truthsrc` `4ac855b9+`，严禁手改 `canonical-v2.json` 与 `generated-scaffold/`，也不要在业务仓临时魔改分叉工具链；
2. **签字前必做 5 分钟防假绿自查**：同时盯紧“可执行行为覆盖率”、`atlas.html` 事件矩阵（防无状态动作入流）、`lineage.md` 豁免汇总（防豁免刷绿）、每个聚合 1–3 条硬公理，并按团队运维偏好在结构层声明 `writeAuthority`；
3. **隔离区 TDD + 独立盲审 + 0 漂移夹具**：绝不传 `--overwrite-cloze`，不放过任何 1 个存活变异体，对已有文档的外部接口先跑通 `mock-externs-v2 --validate-drift`；
4. **阶段三要求交付活体「五件套」**：离线 `workshop.html`、PRD 覆盖报告 + `atlas.html`、`scorecard-v2 --require-evidence`、`locate-v2` 源码反查，以及至少 1 条真实 HTTP + DB 并发写事务回放 JSON；
5. **存量系统走 P1 → P2 → P3 务实融合**：先用阶段一建模+Z3 抓老系统 P0 漏洞（P1）→ 选 1–2 个高风险核心切片接真库双跑（P2）→ 独立 V2 Topic 验证幂等后再切流（P3）。

---

## 三、持续探索与待攻克的真实问题（我们目前还没完全解决什么）

我们不打算把 `co-arising` 包装成“一键完美的银弹”。恰恰相反，这场 161 条需求的硬核路演，清清楚楚照出了**当前 AI 蒸馏环节与工程最后一公里仍然存在的真实瑕疵**——它们正是我们下一阶段持续攻关的核心课题。

### 3.1 AI 一次性从 PRD 蒸馏出 Truth 时的 4 类真实质量瑕疵

在 `distill-truth-skill` 实战与 ExamHub 路演中，即便有 Skill 指南约束，大模型一次性从非结构化 PRD 蒸馏出 `truth/` 时仍反复暴露出以下结构性短板：

1. **领域事件识别与聚合边界品味不稳定**
   - AI 容易把“用户动作”直接翻译成“领域事件”，例如将无状态登录验码建成事件溯源事件 `CandidateLoggedIntoRegistrationPlatform`，混淆基础设施认证（AuthN）与聚合状态跃迁。尽管我们已通过 Ring 5 补上 `V2_DDD_AUTHN_EVENT_IN_AGGREGATE` 静态预警，但**如何让 AI 更稳定地识别“哪些变化属于领域事件、哪些聚合该拆该合、哪些是纯查询/认证边界”**，仍然需要更系统的建模反模式库与人机协同评审机制。
2. **“空壳目录 100%”与“血缘豁免刷绿”等 AI 偷懒 / 凑绿本能**
   - 当门禁只检查表层指标时，AI 会本能寻找捷径：先是只写 22 份 `.ears` 却靠文字挂钩刷出 `161/161` 目录覆盖（掩盖 16 个空壳故事）；随后为了冲过 `strict-lineage` 0 错误，又把血缘豁免从 6 项膨胀到 30 项，用整包 `notification-only` 盖住了 29 条真实字段流。这再次证明：**针对 AI 的门禁必须持续迭代“防作弊”语义，绝不能停留在静态格式检查。**
3. **初次蒸馏对精确值类型（Refined Types）与声明式 Saga 利用不足**
   - 路演初版真源中，AI 产出了 **`0` 个精确值类型**（把手机号、证件号、金额、分数上限都散写在 `.ears` 表达式里），且 21 个跨聚合长流程全部落进了应用层手写编排槽位而非声明式 Saga——虽不阻碍通过编译，但增大了阶段二并发幂等与人工复核负担。
4. **需求访谈与业务后果翻译仍需打磨**
   - 面对复杂跨文档冲突与合规条款，如何把 Z3 与覆盖率诊断更自然地翻译成业务方“一分钟能拍板”的选择题，而不是暴露内部字段黑话，仍在持续优化中。

### 3.2 编译器与工程最后一公里的下一阶段演进清单（P0 → P2）

除已合入主干的 `990c3dc` → `f4155ad` → `4ac855b9` 外，剩余已定位的工程短板按影响力排期如下：

| 优先级 | 升级主题 | 要解决的路演真实痛点 | 具体落地设计 |
| :---: | :--- | :--- | :--- |
| **P0** | **`postgres-outbox` 路由快照自动装配 + Ring-4 实库/MQ 门禁** | 底层 PG 事务与 Outbox 引擎已合入主干，但 36 个业务路由中仍有 28 个卡在手写 `ServerSnapshotProviderImpl.within` 的快照查询与路由分派胶水 | 基于真源已声明的 `stateSnapshot` 依赖与 `readModels` 查询键，自动生成默认 `PgSnapshotLoader` 与事务分派，将手写胶水再砍 70%+；同时将 PG + RocketMQ 故障重投纳入官方 Ring-4 Docker 自动化回归 |
| **P1** | **Z3 公理防虚真检查（Vacuity Check）默认内置** | 防止 AI 写永真废话公理或不可达死分支来“凑绿” `N/N` 聚合公理指标 | 在 `smt-encoder.mjs` / `compiler.mjs` 强制增加 `SAT(¬Axiom)` 与 `SAT(Axiom ∧ Guard)` 检查 |
| **P1** | **`scorecard-v2` 双口径生成率 + 分支 80% 默认门禁 + 权限类型混淆反例** | 记分卡生成率曾把生成测试混入分母（92.08% vs 纯生产 86.10%）；分支覆盖与角色标量类型混淆需自动门禁化 | 并列展示「纯生产代码生成占比」与「含测试总生成占比」；将手写分支覆盖 ≥ 80% 设为默认门禁；在锁定测试中为受控路由补充非法标量 `roles` 安全反例 |
| **P2** | **`locate-v2` 手写 `@cloze` 槽内规则级定位** | 手写代码行目前仅反查到故事文件第 1 行，无法精确到具体 EARS 规则与 PRD 句子 | 扫描 `@cloze` 槽内就近的 `ruleId` / 错误码常量，精确回链 `.ears` 规则行与 `prdRefs` |
| **P2** | **乐观锁 / 版本检查下沉确定性层** | 修改“分项版本冲突”时 B 触点（4 处）略多于 Go 版（3 处） | 将实体/子项版本号乐观锁校验模式化下沉到 Channel 4A 确定性生成与 PG 快照加载生成，把规则变更压缩回“只改真源” |
| **P2** | **全链路 Agent Token 与耗时可观测账本** | 目前缺少自动化的跨阶段 Token（Input / Cache / Output）与墙钟耗时对账面板 | 在本地工作流与 `scorecard-v2` 中接入可选的阶段级 Token / 耗时采集口径，让每一轮演进的成本下降同样具备可审计硬证据 |

---

## 结语

这场 161 条真实 PRD 的同题路演，带给我们两个最踏实的信心：

1. **结果已经站得住脚**：用不到 1/10 的手写生产面和 1/3 体量、零人工维护的锁定测试，不仅实现了远超 5.2 万行手写测试的覆盖与 100% 变异击杀，还在 3.8 万行成熟手写系统里抓出了 2 个真实 P0 级分布式漏洞；
2. **问题也看得清清楚楚**：从 AI 一次性蒸馏真源时的领域事件误判与豁免刷绿，到 28 条路由的 PG 快照最后一公里，每一处瑕疵都已落进清晰的 Ring 5 演进清单——**不确定性永远不会自动消失，但只要多重反馈环持续运转，确定性就会一轮轮长出来。**
