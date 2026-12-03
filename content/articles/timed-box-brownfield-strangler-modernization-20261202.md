# 从 113 项技术债到 3.4% 手写代码：用 Z3 形式化编译器“绞杀”一个真实 Play/Akka CQRS 遗留系统的全记录

当业界还在争论“AI 写代码能不能进生产”时，更现实的难题其实躺在每个工程团队的仓库里：**一个跑了多年、123 个业务源文件只有 4 个测试、充满并发状态机与历史补丁的真实棕地（Brownfield）系统，到底该怎么改？** 本文完整记录了我们在真实 Scala / Play 2.8 / Akka 2.6 CQRS+ES 后端（`timed-box-backend`）上的端到端改造实践：用 **co-arising 2.0（EARS 规约 + Z3 SMT 求解 + 确定性编译器 + 六级反馈环）**，在不推倒重来的前提下，先通过债务棘轮把 **113 项架构与可测性债务清零至 0**、靠 Z3 揪出 **7 类潜伏多年的真实安全与并发缺陷**；随后再将 **100% 业务域（15 个聚合、55 条 L1 域规约）** 升格为 **4 个独立全栈 Play/Akka CQRS+ES 微服务**，在 **MongoDB 6 + PostgreSQL 16** 上跑通 **4 JVM 并发 + 跨服务异步事件编排 + 进程冷重启恢复**，并顺手通过 Ring 5 反向修复了编译器 3 处真实边界缺陷。

<div class="co-report co-taxonomy">

<div class="verdict">
<p><strong>先看核心实测结论：</strong></p>
<p><strong>① 棕地改造不需要“大爆炸重写”，也不该赌“AI 盲改代码”。</strong> 先用 <code>truthsrc adopt-v2</code> 拍快照冻结 <strong>113 项</strong>存量债务，再用 <code>check-v2 --baseline</code> 单向棘轮逐批清偿，确保“旧债只减不增、新债零容忍”；11 个增量提交内完成全仓 <strong>113 → 0</strong> 清零，同时把原单体从 4 个测试扩展到 <strong>66 suites / 271 tests PASS</strong>（含真实 Play Guice DI 与 Akka Cluster 路由冒烟）。</p>
<p><strong>② Z3 数学完备性比人肉 Code Review 更擅长揪出历史暗雷。</strong> 把 15 个聚合的状态流转写成声明式 EARS 规约后，SMT 冲突/缺口/不变量求解直接暴露并锁死了 <strong>7 类隐藏多年的真实生产漏洞</strong>：分类积分负数加分、心愿并发重复扣分、已过期 JWT 无限续期、注册忽略确认密码、策略更新超时与幽灵取消事件、家务过滤反转、待办表 <code>busy/stash</code> 并发重入竞态。</p>
<p><strong>③ 全栈 4 微服务实测 96%+ 确定性生成，3.4%–3.8% 手写代码撬动 31,855 行零错生产代码与锁定测试。</strong> 4 个独立 Play 2.8.18 / Akka 2.6.20 微服务（<code>identity</code> / <code>planning</code> / <code>todo</code> / <code>execution</code>）累计通过 <strong>86 suites / 609 tests</strong>，并在真实 Docker MongoDB 6 + PostgreSQL 16 上一次性跑通跨服务异步事件编排（<code>todo-service-v2</code> 完成任务自动经由 Akka Projection 驱动 <code>execution-service-v2</code> 结算并入账，13 条 <code>ObjectIdOffset</code> 实盘落库，冷重启完整重放恢复）。</p>
</div>

<section class="hero-strip" id="co-metrics" aria-label="棕地改造实证关键指标">
<div>
<div class="metric-val accent">113 → 0</div>
<div class="metric-label"><code>timed-box-brownfield</code> 存量架构与可测性债务通过 11 笔提交单向棘轮清零（<code>142/142</code> 覆盖、<code>domainMut=100%</code>）</div>
</div>
<div>
<div class="metric-val accent">96.2%</div>
<div class="metric-label">4 个全栈 <code>scala-cqrs-play-service:2</code> 微服务由编译器确定性生成（31,855 LOC 生成 vs ~1,272 LOC 受控手写）</div>
</div>
<div>
<div class="metric-val">609</div>
<div class="metric-label">4 微服务合计通过 <strong>86 suites / 609 tests</strong>（另加原单体 <strong>66 suites / 271 tests</strong> 全绿）</div>
</div>
<div>
<div class="metric-val accent2">13 Offsets</div>
<div class="metric-label">真实 Docker MongoDB 6 + PostgreSQL 16 四 JVM 并发联调：12 ReadSide 投影 + 1 跨服务 Relay 实时落库 + 冷重启恢复</div>
</div>
</section>

<section class="sec" id="starting-point">
<h2>一、起点：一个非常真实的遗留系统长什么样？</h2>
<p><code>timed-box-backend</code> 不是演示玩具，而是一个持续迭代多年的真实家庭任务与激励后端。它的技术栈属于典型的重型响应式架构：<strong>Scala 2.13 + Play Framework 2.8.18 + Akka Typed 2.6.20 + Akka Persistence (MongoDB) + Akka Projection + Akka Cluster Sharding</strong>。</p>
<p>系统横跨三个限界上下文（Bounded Context）：</p>
<div class="cols-3">
<div class="col-item">
<h3>身份域（<code>identity_context</code>）</h3>
<p>用户注册、登录认证、JWT 会话校验与续期、家庭初始化、户主变更、成员增删与角色管理。</p>
</div>
<div class="col-item">
<h3>规划域（<code>planning_context</code>）</h3>
<p>家庭家务池（Backlog）、日程策略（CalendarStrategy）、公历日期与周期规则绑定，以及法定节假日计算。</p>
</div>
<div class="col-item">
<h3>执行域（<code>execution_context</code>）</h3>
<p>最复杂的核心域：家庭待办表（<code>FamilyTodoTable</code> 与外层 <code>busy/stash</code> 重载协调器）、成员积分与分类余额、心愿清单两阶段兑换、激励策略与每日结算。</p>
</div>
</div>
<p>在动第一行代码之前，我们先对原始遗留基线（<code>068bf72</code>，原始归档仓全程只读）执行 <code>truthsrc adopt-v2</code> 做静态与架构体检：<code>app/</code> 下 <strong>123 个 Scala 源文件</strong>（约 1.3 万行），<code>test/</code> 下仅有 <strong>4 个测试文件</strong>，没有任何 Play Guice 组装或路由冒烟测试；<code>check-v2 --baseline</code> 一举扫出 <strong>113 项架构与可测性债务</strong>——Controller 直接引用 Infrastructure 与 Akka Sharding、领域实体混入 Play JSON 与系统时钟/随机 UUID、ReadSide 投影散落在领域层、核心状态机与异步 <code>stash/unstash</code> 纠缠在数百行 Actor 代码里。</p>
</section>

<section class="sec" id="two-stage-roadmap">
<h2>二、总体路线：先“抽骨换髓”（Stage 1），再“全栈孵化”（Stage 2）</h2>
<p>面对这类高熵遗留系统，“推倒重写”容易丢掉多年积累的业务边角，而“让 AI 直接改老代码”又极易改坏隐蔽状态分支并顺手把测试改弱（假绿）。我们采用<strong>两阶段绞杀者模式（Strangler Fig）</strong>，全程在本地<strong>六级反馈环（Ring 0 → Ring 5）</strong>背压下推进：</p>

<figure class="co-arch-fig">
<div class="arch-caption-head">FIGURE 01 · Timed-Box 棕地现代化全景：Legacy (113 Debt) → Stage 1 (0 Debt) → Stage 2 (4 Full-Stack Microservices) → Ring 5 反向演进</div>
<svg viewBox="0 0 920 430" width="100%" role="img" aria-label="Timed-Box 棕地现代化三阶段演进与 Ring 5 反馈闭环架构图">
  <defs>
    <marker id="tb-ink" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" class="arch-head-ink"/>
    </marker>
    <marker id="tb-teal" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" class="arch-head-teal"/>
    </marker>
  </defs>

  <rect x="14" y="16" width="246" height="278" rx="4" class="arch-band"/>
  <text x="28" y="38" class="arch-t-band">LEGACY BASELINE · 068bf72</text>
  <rect x="28" y="54" width="218" height="64" rx="4" class="arch-card arch-dash"/>
  <text x="137" y="78" text-anchor="middle" class="arch-t-title">123 Scala 业务文件</text>
  <text x="137" y="99" text-anchor="middle" class="arch-t-sub">仅 4 个测试文件 · 0 Z3 规约</text>
  <rect x="28" y="132" width="218" height="64" rx="4" class="arch-card-amber"/>
  <text x="137" y="156" text-anchor="middle" class="arch-t-title">113 项架构/可测性债务</text>
  <text x="137" y="177" text-anchor="middle" class="arch-t-sub">Controller 穿层 · 域混 Play JSON/UUID</text>
  <rect x="28" y="210" width="218" height="68" rx="4" class="arch-card arch-dash"/>
  <text x="137" y="235" text-anchor="middle" class="arch-t-title">7 类隐藏生产缺陷</text>
  <text x="137" y="256" text-anchor="middle" class="arch-t-sub">过期续期 · 负数加分 · 并发重入</text>

  <rect x="304" y="16" width="276" height="278" rx="4" class="arch-band-teal"/>
  <text x="318" y="38" class="arch-t-band-teal">STAGE 1 · 单体绞杀 (scala-strict)</text>
  <rect x="318" y="54" width="248" height="64" rx="4" class="arch-card-teal"/>
  <text x="442" y="78" text-anchor="middle" class="arch-t-title">12 切片 · 55/55 L1 Z3 真源</text>
  <text x="442" y="99" text-anchor="middle" class="arch-t-sub">1,409 LOC 真源 · domainMut=100%</text>
  <rect x="318" y="132" width="248" height="64" rx="4" class="arch-card-teal"/>
  <text x="442" y="156" text-anchor="middle" class="arch-t-title">债务棘轮 113 → 0（100% 清零）</text>
  <text x="442" y="177" text-anchor="middle" class="arch-t-sub">142/142 全覆盖 · 0 架构违规</text>
  <rect x="318" y="210" width="248" height="68" rx="4" class="arch-card"/>
  <text x="442" y="235" text-anchor="middle" class="arch-t-title">66 suites / 271 tests PASS</text>
  <text x="442" y="256" text-anchor="middle" class="arch-t-sub">PlayGuiceWiringSpec 真实 DI 冒烟</text>

  <rect x="624" y="16" width="282" height="278" rx="4" class="arch-band-teal"/>
  <text x="638" y="38" class="arch-t-band-teal">STAGE 2 · 全栈 4 微服务 (v2)</text>
  <rect x="638" y="54" width="254" height="52" rx="4" class="arch-card-teal"/>
  <text x="765" y="76" text-anchor="middle" class="arch-t-title">identity-service-v2 (:9101)</text>
  <text x="765" y="94" text-anchor="middle" class="arch-t-sub">5 聚合 · 23 suites / 150 tests</text>
  <rect x="638" y="114" width="254" height="52" rx="4" class="arch-card-teal"/>
  <text x="765" y="136" text-anchor="middle" class="arch-t-title">planning-service-v2 (:9102)</text>
  <text x="765" y="154" text-anchor="middle" class="arch-t-sub">3 聚合 · 18 suites / 119 tests</text>
  <rect x="638" y="174" width="254" height="52" rx="4" class="arch-card-teal"/>
  <text x="765" y="196" text-anchor="middle" class="arch-t-title">todo-service-v2 (:9103)</text>
  <text x="765" y="214" text-anchor="middle" class="arch-t-sub">2 聚合 + Relay · 15 suites / 98 tests</text>
  <rect x="638" y="234" width="254" height="50" rx="4" class="arch-card-teal"/>
  <text x="765" y="255" text-anchor="middle" class="arch-t-title">execution-service-v2 (:9104)</text>
  <text x="765" y="273" text-anchor="middle" class="arch-t-sub">5 聚合 · 30 suites / 242 tests</text>

  <rect x="14" y="328" width="892" height="86" rx="4" class="arch-card-dark"/>
  <text x="460" y="354" text-anchor="middle" class="arch-t-title-dark">RING 5 · On-the-Loop 编译器反向演进（metarch-truthsrc @ 0d2f7bf 已推送 origin/main）</text>
  <text x="460" y="376" text-anchor="middle" class="arch-t-sub-dark">捕获并根治 3 处真实生成器边界缺陷（proto-converter / scala-strict-scalatest 冗余导入 + 零外围 ConnectorBackedOutboundConnectors 缺失）</text>
  <text x="460" y="396" text-anchor="middle" class="arch-t-sub-dark">补齐永久 Wave-9 回归探针 · pre-pr 188/188 PASS · ring4 Play JVM E2E + diff-fuzz + 900-step stateful-trace 全绿</text>

  <line x1="260" y1="155" x2="300" y2="155" class="arch-edge-teal" marker-end="url(#tb-teal)"/>
  <line x1="580" y1="155" x2="620" y2="155" class="arch-edge-teal" marker-end="url(#tb-teal)"/>
  <line x1="765" y1="294" x2="765" y2="324" class="arch-edge-ink" marker-end="url(#tb-ink)"/>
  <line x1="442" y1="328" x2="442" y2="298" class="arch-edge-teal" marker-end="url(#tb-teal)"/>
</svg>
<figcaption>先通过 Stage 1 在单体原位清零 113 项架构债并建立 Z3 域真源，再在 Stage 2 以 3.4%–3.8% 手写代码孵化出 4 个独立全栈 Play/Akka CQRS 微服务，所有边界缺陷通过 Ring 5 反哺编译器。</figcaption>
</figure>
</section>

<section class="sec" id="stage1-bugs">
<h2>三、Stage 1 实战：清零 113 项债务时，Z3 揪出了 7 类潜伏多年的真实 Bug</h2>
<p>当我们把散落在 Scala <code>match / if-else</code> 里的业务逻辑逐个翻译成声明式 EARS 规约，并交给 Z3 SMT 求解器做<strong>冲突检查、完备性（缺口）检查与不变量归纳</strong>时，几乎每个复杂聚合都抖出了肉眼评审极难发现的生产暗雷：</p>

<div class="article-table">
<table>
<thead>
<tr><th>聚合 / 上下文</th><th>潜伏多年的真实遗留缺陷</th><th>Z3 EARS 真源如何从根上封堵</th></tr>
</thead>
<tbody>
<tr>
<td><code>CreditBalanceEntity</code><br/>（执行域）</td>
<td><code>DecreaseWithCategory</code> 校验分类余额时误写 <code>exists(_ &gt; 0)</code>，传入负数扣减值竟能绕过校验变成“反向加分”</td>
<td><code>decrease-category-item.ears</code> 显式约束 <code>change &lt;= 0</code> 必拒 <code>CHANGE_SHOULD_BE_POSITIVE</code>，不足必拒 <code>NOT_ENOUGH_CATEGORY_BALANCE</code></td>
</tr>
<tr>
<td><code>FamilyWishListEntity</code><br/>（执行域）</td>
<td>心愿在 <code>PurchaseRequested</code> 态直接发扣分指令，并发两次点击可同时通过检查导致重复扣分</td>
<td>引入两阶段状态 <code>PurchaseConfirming</code>（<code>BeginPurchaseConfirmation</code> → <code>ConfirmPurchase</code> / <code>CancelPurchaseConfirmation</code>），数学上锁死重入</td>
</tr>
<tr>
<td><code>FamilyEncourageEntity</code><br/>（执行域）</td>
<td><code>UpdatePolicy</code> 在策略不存在时漏回 <code>replyTo</code> 导致前端超时；<code>CancelPolicy</code> 不校验存在性直接写幽灵事件（原代码带多年 <code>FIXME</code>）</td>
<td><code>EncouragePolicyLifecycle</code> 用 <code>registered</code> × <code>status</code> 穷举状态矩阵，消除漏分支与幽灵事件</td>
</tr>
<tr>
<td><code>SessionService</code><br/>（身份域）</td>
<td>会话续期未阻断 <code>nowEpochMs &gt; expiresAt</code> 或 <code>expiresAt == 0</code>，已过期 JWT 可无限自续</td>
<td><code>renew-token.ears</code> 证明仅 <code>expiresAt &gt; 0 &amp;&amp; 0 &lt;= nowEpochMs &lt;= expiresAt &amp;&amp; ttlMs &gt; 0</code> 放行，否则一律 <code>SESSION_EXPIRED</code></td>
</tr>
<tr>
<td><code>RegistrationService</code><br/>（身份域）</td>
<td>前端传了 <code>confirmPassword</code>，后端完全忽略未校验两次密码是否一致</td>
<td><code>RegistrationGate</code> 将 <code>usernameTaken</code> / <code>passwordConfirmed</code> / <code>referralValid</code> / <code>familyCodeValid</code> 纳入 Z3 完备决策树</td>
</tr>
<tr>
<td><code>HouseWorkArrangement</code> &amp;<br/><code>CalendarStrategy</code>（规划域）</td>
<td>空修改误报家务不存在；<code>orderingStrategy</code> 过滤反转；删除不存在策略静默超时</td>
<td>拆分为 3 个正交切片，同时证明 <code>CANNOT_STRATEGY_TO_PAST_DAYS</code>（禁止为过去日期绑定策略）</td>
</tr>
<tr>
<td><code>FamilyTodoTable</code><br/>（执行域 · 最复杂）</td>
<td>外层 <code>busy/stash</code> 重载协调器在 <code>busy == true</code> 时收到并发 <code>RegenerateMemberTodoList</code> 存在覆盖竞态</td>
<td>新增 <code>12-todo-reload-coordinator</code> 切片，收口为纯函数 <code>ReloadDecision</code> ADT，<code>busy == true</code> 确定性拒单 <code>TABLE_BUSY_STASH</code></td>
</tr>
</tbody>
</table>
</div>

<p>在 <code>check-v2 --baseline</code> 单向债务棘轮约束下，我们按“执行域 5 聚合 → 身份域 → 规划域 → 外层 23 项洋葱与 9 个 ReadSide 投影迁移”的顺序，用 9 笔提交把债务从 <strong>113 → 112 → 106 → 102 → 92 → 79 → 47 → 23 → 0</strong> 彻底清空，并补齐了真实拉起 Play 2.8 + Akka Cluster 2.6 的 <code>PlayGuiceWiringSpec</code>。最终单体门禁：<strong><code>55/55</code> L1 确定性、<code>110</code> 份防篡改锁定测试、<code>domainMut=100%</code>、<code>142/142</code> 全覆盖、<code>66 suites / 271 tests PASS</code></strong>。</p>
</section>

<section class="sec" id="stage2-microservices">
<h2>四、Stage 2：100% 业务域升格为 4 个全栈 Play/Akka CQRS+ES 微服务</h2>
<p>Stage 1 完成了领域逻辑的形式化接管，而 <code>co-arising 2.0</code> 的 <code>scala-cqrs-play-service:2</code> 目标引擎与原系统在运行时栈上<strong>100% 二进制同源</strong>（Play <code>2.8.18</code>、Akka <code>2.6.20</code>、Akka Projection <code>1.2.5</code>、ScalikeJDBC <code>3.5.0</code>、ScalaPB <code>0.11.14</code>、Guice）。于是我们将全部 <strong>15 个聚合、55 条 L1 域规约</strong> 拆分为 4 个独立全栈微服务，每个服务补齐端口鉴权（Block B）、ReadSide 视图绑定（Block C）与 Effect 声明（Block D）后一键确定性编译生成 25 个产品家族：</p>

<div class="article-table">
<table>
<thead>
<tr><th>微服务（<code>scala-cqrs-play-service:2</code>）</th><th>真源（文件 / LOC）</th><th>确定性生成（Scala+Proto / LOC）</th><th>锁定测试（套件 / LOC）</th><th>手写隔离区（文件 / LOC / 占比）</th><th>真实 <code>sbt -batch test</code></th></tr>
</thead>
<tbody>
<tr>
<td><code>identity-service-v2</code><br/>（5 聚合 · 4 视图）</td>
<td>23 / 808</td>
<td>183 / 6,665</td>
<td>23 / 2,130</td>
<td>11 / 325（<strong>3.7%</strong>）</td>
<td><strong>23 suites / 150 tests PASS</strong></td>
</tr>
<tr>
<td><code>planning-service-v2</code><br/>（3 聚合 · 3 视图）</td>
<td>19 / 603</td>
<td>131 / 5,066</td>
<td>18 / 1,698</td>
<td>9 / 245（<strong>3.6%</strong>）</td>
<td><strong>18 suites / 119 tests PASS</strong></td>
</tr>
<tr>
<td><code>todo-service-v2</code><br/>（2 聚合 · 2 视图 + Relay）</td>
<td>16 / 450</td>
<td>97 / 3,911</td>
<td>14 / 1,385</td>
<td>9 / ~320（含编排与桩测）</td>
<td><strong>15 suites / 98 tests PASS</strong></td>
</tr>
<tr>
<td><code>execution-service-v2</code><br/>（5 聚合 · 4 视图）</td>
<td>30 / 1,051</td>
<td>183 / 7,555</td>
<td>30 / 3,445</td>
<td>11 / 382（<strong>3.5%</strong>）</td>
<td><strong>30 suites / 242 tests PASS</strong></td>
</tr>
<tr>
<td><strong>全系统 4 微服务合计</strong></td>
<td><strong>88 / 2,912</strong></td>
<td><strong>594 / 23,197</strong></td>
<td><strong>85 / 8,658</strong></td>
<td><strong>40 / ~1,272（~3.8%）</strong></td>
<td><strong>86 suites / 609 tests PASS</strong></td>
</tr>
</tbody>
</table>
</div>

<p>这组数字直接回应了业界对“AI 工程化杠杆率”的核心追问：<strong>不到 3,000 行人类可读的 YAML/EARS 真源 + 约 1,270 行受 <code>@cloze</code> 锁死边界的手写代码，确定性撬动 31,855 行零错编译的生产代码与防篡改锁定测试（含全路由 401/403/CSRF 鉴权矩阵与 13 套 ReadSide Projection TCK）——96% 以上零 Token 确定性产出。</strong></p>
</section>

<section class="sec" id="cross-service-e2e">
<h2>五、Ring-4 终极验收：4 Play JVM + MongoDB 6 + PostgreSQL 16 + 跨服务异步事件编排</h2>
<p>为了验证这 4 个微服务不是“纸面编译通过”，我们在 <code>multi-service-e2e/</code> 组装了完整的 Docker 双库联调环境：<strong>MongoDB 6</strong>（4 个隔离的写侧 Event Journal 库）+ <strong>PostgreSQL 16</strong>（13 张 ReadSide 物化视图表 + <code>akka_projection_offset_store</code>）+ <strong>4 个并发运行的 Play 2.8.18 生产包 JVM（<code>:9101</code>–<code>:9104</code>）</strong>。</p>
<p>同时，我们在 <code>todo-service-v2</code> 的手写隔离区挂载了基于 <strong>Akka Projection JDBC（<code>atLeastOnceAsync</code>）</strong> 的跨服务事件中继 <code>TodoToExecutionRelayBootstrap</code>——持续消费 MongoDB Event Journal 中的 <code>TodoFinished</code> / <code>TodoAccepted</code> 事件，以至少一次语义异步调用 <code>execution-service-v2</code> 完成激励结算与积分入账。</p>

<figure class="co-arch-fig">
<div class="arch-caption-head">FIGURE 02 · 4 微服务并发 + MongoDB 6 / PostgreSQL 16 + 跨服务异步事件编排实库链路</div>
<svg viewBox="0 0 920 390" width="100%" role="img" aria-label="四个微服务并发运行与跨服务异步事件编排实库联调架构图">
  <defs>
    <marker id="e2-teal" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" class="arch-head-teal"/>
    </marker>
    <marker id="e2-ink" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" class="arch-head-ink"/>
    </marker>
  </defs>

  <rect x="14" y="16" width="208" height="114" rx="4" class="arch-card-teal"/>
  <text x="118" y="42" text-anchor="middle" class="arch-t-title">identity-service-v2</text>
  <text x="118" y="62" text-anchor="middle" class="arch-t-mono">:9101 · Artery 25601</text>
  <text x="118" y="84" text-anchor="middle" class="arch-t-sub">注册 U-MOM · 建家 FAM-100</text>
  <text x="118" y="102" text-anchor="middle" class="arch-t-sub">拦截 PASSWORD_MISMATCH</text>
  <text x="118" y="118" text-anchor="middle" class="arch-t-sub">拦截 SESSION_EXPIRED</text>

  <rect x="242" y="16" width="208" height="114" rx="4" class="arch-card-teal"/>
  <text x="346" y="42" text-anchor="middle" class="arch-t-title">planning-service-v2</text>
  <text x="346" y="62" text-anchor="middle" class="arch-t-mono">:9102 · Artery 25602</text>
  <text x="346" y="84" text-anchor="middle" class="arch-t-sub">建家务 · 建策略 · 绑日程</text>
  <text x="346" y="102" text-anchor="middle" class="arch-t-sub">拦截过去日期绑定 400</text>
  <text x="346" y="118" text-anchor="middle" class="arch-t-sub">3 张规划 ReadSide 投影</text>

  <rect x="470" y="16" width="208" height="114" rx="4" class="arch-card-amber"/>
  <text x="574" y="42" text-anchor="middle" class="arch-t-title">todo-service-v2</text>
  <text x="574" y="62" text-anchor="middle" class="arch-t-mono">:9103 · Artery 25603</text>
  <text x="574" y="84" text-anchor="middle" class="arch-t-sub">重载互斥 TABLE_BUSY_STASH</text>
  <text x="574" y="102" text-anchor="middle" class="arch-t-sub">完成 ACC-M-KID::TODO-101</text>
  <text x="574" y="118" text-anchor="middle" class="arch-t-sub">Akka Projection 异步 Relay</text>

  <rect x="698" y="16" width="208" height="114" rx="4" class="arch-card-teal"/>
  <text x="802" y="42" text-anchor="middle" class="arch-t-title">execution-service-v2</text>
  <text x="802" y="62" text-anchor="middle" class="arch-t-mono">:9104 · Artery 25604</text>
  <text x="802" y="84" text-anchor="middle" class="arch-t-sub">初始 100 → 自动 +25 = 125</text>
  <text x="802" y="102" text-anchor="middle" class="arch-t-sub">解锁乐高心愿 (120) → 余额 5</text>
  <text x="802" y="118" text-anchor="middle" class="arch-t-sub">冷重启从 Mongo 恢复余额=5</text>

  <line x1="678" y1="74" x2="694" y2="74" class="arch-edge-teal" marker-end="url(#e2-teal)"/>

  <rect x="14" y="182" width="436" height="90" rx="4" class="arch-band"/>
  <text x="232" y="208" text-anchor="middle" class="arch-t-band">WRITE SIDE · DOCKER MONGODB 6 (:27028)</text>
  <text x="232" y="232" text-anchor="middle" class="arch-t-title">4 个隔离 Event Journal 库（Proto3 + CBOR）</text>
  <text x="232" y="254" text-anchor="middle" class="arch-t-sub">identity_journal · planning_journal · todo_journal · execution_journal</text>

  <rect x="470" y="182" width="436" height="90" rx="4" class="arch-band-teal"/>
  <text x="688" y="208" text-anchor="middle" class="arch-t-band-teal">READ SIDE · DOCKER POSTGRESQL 16 (:5440)</text>
  <text x="688" y="232" text-anchor="middle" class="arch-t-title">13 张物化视图表 + akka_projection_offset_store</text>
  <text x="688" y="254" text-anchor="middle" class="arch-t-sub">13 条持久化 ObjectIdOffset（12 ReadSide + 1 todo_to_execution_relay）</text>

  <line x1="118" y1="130" x2="118" y2="178" class="arch-edge-ink" marker-end="url(#e2-ink)"/>
  <line x1="346" y1="130" x2="346" y2="178" class="arch-edge-ink" marker-end="url(#e2-ink)"/>
  <line x1="574" y1="130" x2="574" y2="178" class="arch-edge-teal" marker-end="url(#e2-teal)"/>
  <line x1="802" y1="130" x2="802" y2="178" class="arch-edge-teal" marker-end="url(#e2-teal)"/>
  <line x1="450" y1="227" x2="466" y2="227" class="arch-edge-teal" marker-end="url(#e2-teal)"/>

  <rect x="14" y="302" width="892" height="72" rx="4" class="arch-card-dark"/>
  <text x="460" y="328" text-anchor="middle" class="arch-t-title-dark">实测结果（bash multi-service-e2e/run-multi-service-e2e.sh → [ALL PASS]）</text>
  <text x="460" y="352" text-anchor="middle" class="arch-t-sub-dark">401/403/CSRF 拦截 + 6 条 Z3 负向守卫 400 + 跨服务异步自动入账 100→125→5 + 13 条 ObjectIdOffset 落盘 + 冷重启恢复全绿</text>
</svg>
<figcaption>测试脚本只向 <code>todo-service-v2</code> 提交任务完成，<code>default-todo_to_execution_relay</code> 自动经由 MongoDB Event Journal 驱动 <code>execution-service-v2</code> 结算并加分，解锁原本被 Z3 余额守卫拦下的 120 积分心愿兑换。</figcaption>
</figure>

<p>整个联调脚本跑完一个极其真实的家庭闭环：孩子初始账户只有 <code>100</code> 分，想提前兑换 <code>120</code> 分的乐高心愿时直接被 <code>execution-service-v2</code> 的 Z3 守卫 <code>HTTP 400 NOT_ENOUGH_BALANCE</code> 拦下；孩子随后在 <code>todo-service-v2</code> 完成任务 <code>ACC-M-KID::TODO-101</code>（脚本对 <code>execution-service-v2</code> 零手动结算调用），<code>default-todo_to_execution_relay</code> 自动异步触发结算并加分 <code>+25</code>，PostgreSQL 视图自动更新为 <code>SETT-TODO-101 = Successful</code> 与 <code>ACC-M-KID = 125</code>，随即解锁乐高心愿两阶段兑换（余额扣至 <code>5</code>）；最后强杀并冷重启 <code>execution-service-v2</code>，写侧聚合直接从 MongoDB 6 Journal 重放恢复 <code>balance=5</code> 与 <code>phase=PurchaseAccepted</code>。</p>
</section>

<section class="sec" id="ring5-evolution">
<h2>六、Ring 5 复利：实战捕获的 3 个真实编译器缺陷全部沉淀回上游</h2>
<p>棕地实战的价值不仅在于把一个业务仓改绿，更在于把真实世界暴露的边界问题永久固话进编译器（Ring 5 On-the-Loop）：</p>
<div class="cols-3">
<div class="col-item">
<h3>1. <code>proto-converter.mjs</code> 冗余导入</h3>
<p>当一个 BC 的所有 ValueObject 全部路由到 <code>application.process.protocol.*</code> 时，<code>domain.values</code> 包根本不存在，原先生成器却仍硬编码发出 <code>import &lt;pkg&gt;.domain.values._</code>。修复后统一交由 <code>renderValueWildcardImports</code> 按真实路由输出。</p>
</div>
<div class="col-item">
<h3>2. <code>scala-strict-scalatest.mjs</code> 过宽判断</h3>
<p>测试生成器此前仅检查 <code>valueObjects.length &gt; 0</code> 即发射 <code>domain.values._</code> 导入，改为按 <code>valueObjectSubpackage(v.name) === 'domain.values'</code> 精确判定。</p>
</div>
<div class="col-item">
<h3>3. 零外围服务的生产桥接缺失</h3>
<p>此前 <code>ConnectorBackedOutboundConnectors</code> 仅在存在外部 <code>externContracts</code> 时才生成，导致纯 CQRS 微服务无法一行绑定 <code>AggregateCommandDispatcher</code>。放宽条件为 <code>distinctPorts.length &gt; 0 || aggsWithCmds.length &gt; 0</code>，实库联调一行生效。</p>
</div>
</div>
<p>上述修复均已在 <code>metarch-truthsrc</code> 补齐永久 Wave-9 回归探针，跑通 <code>pre-pr</code>（<strong><code>test:v2 188/188 PASS</code></strong>）与 <code>ring4</code>（真实 <code>sbt stage</code> + 活体 Play JVM E2E + <code>diff-fuzz</code> + <code>900-step stateful-trace</code>），并推送至 <code>origin/main</code>（<code>ff07371</code>、<code>0d2f7bf</code>）。</p>
</section>

<section class="sec" id="takeaways">
<h2>七、可复制的 4 条棕地现代化工程原则</h2>
<ol>
<li><strong>先冻结旧债，再单向棘轮清偿：</strong>用 <code>adopt-v2</code> 给历史债务拍基线，保证每笔提交“只减旧债、零增新债”，避免大爆炸重写风险。</li>
<li><strong>用 Z3 数学完备性替代“人肉找边角”：</strong>声明式 EARS 规约迫使隐含分支显性化，SMT 求解器天然能抓出多年潜伏的过期续期、负数加分、并发重入与幽灵事件。</li>
<li><strong>把“手写区”压缩到极小并上锁：</strong>当 96% 的路由、鉴权、CSRF、Protobuf、持久化、ReadSide 投影与黑盒测试都由编译器确定性生成时，人机协作就能聚焦在最有价值的 3.4%–3.8% 业务编排与真源决策上。</li>
<li><strong>每次联调故障都变成编译器的永久免疫力（Ring 5）：</strong>不在业务仓打临时补丁，而是升级编译器并加一条永久探针，让后续每个新微服务天生免疫。</li>
</ol>
<p>全部改造代码与一键实库复现脚本已推送至 <a href="https://github.com/zhongdj/timed-box-backend/tree/feat/brownfield-pilot" target="_blank" rel="noopener noreferrer">zhongdj/timed-box-backend (feat/brownfield-pilot)</a>（提交 <code>7e96e8c</code>）；本机安装 Docker + Java 11 + sbt 即可执行 <code>bash multi-service-e2e/run-multi-service-e2e.sh</code> 一键复现四微服务全链路实库联调。</p>
</section>

<section class="sec" id="references">
<h2>八、可复现源码、提交证据与技术参考</h2>
<ul>
<li><a href="https://github.com/zhongdj/timed-box-backend/tree/feat/brownfield-pilot" target="_blank" rel="noopener noreferrer">timed-box-backend · feat/brownfield-pilot 完整试点分支</a>（从遗留基线 <code>068bf72</code> 到 4 微服务与跨服务编排 <code>7e96e8c</code>）</li>
<li><a href="https://github.com/co-arising/metarch-truthsrc" target="_blank" rel="noopener noreferrer">co-arising/metarch-truthsrc</a>（co-arising 2.0 确定性编译器与六级反馈环门禁仓库）</li>
<li><a href="https://github.com/co-arising/metarch-truthsrc/commit/ff073714" target="_blank" rel="noopener noreferrer">metarch-truthsrc @ ff073714</a>（Ring 5 修复：<code>proto-converter</code> 与 <code>scala-strict-scalatest</code> 按实际路由省略不存在的 <code>domain.values._</code> 导入）</li>
<li><a href="https://github.com/co-arising/metarch-truthsrc/commit/0d2f7bfd" target="_blank" rel="noopener noreferrer">metarch-truthsrc @ 0d2f7bfd</a>（Ring 5 修复：为零外围纯 CQRS 服务生成 <code>ConnectorBackedOutboundConnectors</code> 生产桥接）</li>
<li><a href="https://martinfowler.com/bliki/StranglerFigApplication.html" target="_blank" rel="noopener noreferrer">Martin Fowler · Strangler Fig Application</a>（绞杀者模式经典定义）</li>
<li><a href="https://martinfowler.com/articles/microservice-testing/" target="_blank" rel="noopener noreferrer">Toby Clemson &amp; Martin Fowler · Testing Strategies in a Microservice Architecture</a>（微服务五层测试策略参考）</li>
<li><a href="https://github.com/Z3Prover/z3" target="_blank" rel="noopener noreferrer">Microsoft Research · Z3 Theorem Prover</a>（Ring 0 冲突、完备性与不变量归纳 SMT 求解引擎）</li>
<li><a href="https://www.playframework.com/documentation/2.8.x/Home" target="_blank" rel="noopener noreferrer">Play Framework 2.8 Documentation</a>（Guice DI、HTTP Router 与 CSRFFilter 运行时栈）</li>
<li><a href="https://doc.akka.io/docs/akka/2.6/typed/persistence.html" target="_blank" rel="noopener noreferrer">Akka Typed 2.6 Persistence &amp; Cluster Sharding</a>（写侧事件溯源与分片聚合引擎）</li>
<li><a href="https://doc.akka.io/docs/akka-projection/1.2.5/jdbc.html" target="_blank" rel="noopener noreferrer">Akka Projection 1.2.5 JDBC</a>（<code>atLeastOnceAsync</code> ReadSide 投影与跨服务 Relay Offset 持久化）</li>
<li><a href="https://scalapb.github.io/" target="_blank" rel="noopener noreferrer">ScalaPB Protobuf for Scala</a>（事件与快照 Proto3 确定性序列化）</li>
<li><a href="https://scalikejdbc.org/" target="_blank" rel="noopener noreferrer">ScalikeJDBC 3.5</a>（PostgreSQL 16 ReadSide 幂等 Upsert 与投影事务会话）</li>
</ul>
</section>

</div>
