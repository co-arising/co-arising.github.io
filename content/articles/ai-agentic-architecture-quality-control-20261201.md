# AI 写代码极快，长期项目为什么越来越容易烂尾？——2026 硅谷质量控制全景、Martin Fowler 微服务测试重构与 66+ 产物家族覆盖图

截至 **2026 年 12 月 1 日**，AI 已经彻底把“写代码”变成了近乎免费的体力活。但硅谷一线团队和企业研发部门却共同撞上了一堵更硬的墙：**第一周像坐火箭，三个月后整个代码库变成一锅缠在一起的面条，谁改一行都怕扯断三处。** 本文不堆砌空洞概念，先用大白话讲透硅谷已经解决和还没解决的核心难题，结合 Martin Fowler 2026 系列文献、[AI Engineer CODE 2026 全部 50 场演讲](/zh/articles/ai-engineer-code-2026-50-talks-20261119/)与经典的《微服务测试策略》，画出 **四张清晰的架构与测试覆盖图**——把 `metarch-truthsrc` 当前 66+ 类产出物按 **架构家族（Family）** 逐一摆上台面，讲清楚每种测试手段到底保哪一块、我们有哪些已兜牢、哪些还有真实缺口，并直面最尖锐的拷问：**当年 UML 自动生成代码（MDD）烂尾的老坑，`co-arising 2.0` 会不会重蹈覆辙？出路究竟在哪？**

<div class="co-report co-taxonomy">

<div class="verdict">
<p><strong>先说三句人话结论：</strong></p>
<p><strong>① 代码生成已经不贵，贵的是“验真”和“收场”。</strong> 硅谷 2026 年的共识收敛成一条公式：<code>Agent = 模型 + 护栏（Harness）</code>。靠换更聪明的模型或者多写几句 Prompt 保不住长期项目的架构质量；必须把建筑承重墙（需求逻辑、模块边界、验收测试、崩溃恢复）做成机器强制执行的硬护栏。</p>
<p><strong>② 经典测试策略没过时，但重心彻底变了。</strong> Martin Fowler 经典的微服务五层测试（单元、集成、组件、契约、端到端）在 AI 时代必须重构：让 AI 自己写带 Mock 的单元测试最容易“假绿”（考生自己改卷），真正值钱的是<strong>写代码前的数学查错（Ring 0）</strong>、<strong>AI 改不动的黑盒验收与外部协议契约（Ring 2）</strong>、<strong>专盯 10% 手写区的变异测试（Ring 3）</strong>，以及<strong>真数据库真进程的崩溃续跑（Ring 4）</strong>。</p>
<p><strong>③ 想避开当年 UML/MDD 烂尾的老路，出路不是“什么都建模”，而是“薄真源 + 分级用力”。</strong> 管钱、管额度、管核心状态流转的地方上满配真源与数学证明；普通页面和增删改查只锁接口契约和黑盒用例。让 AI 干起草真源和迁移老代码的累活，人只负责看图谱、做二选一业务拍板和守住大模型永远替代不了的四根硬柱子。</p>
</div>

<section class="hero-strip" id="co-metrics" aria-label="调研与实证关键口径">
<div>
<div class="metric-val accent">88.31%</div>
<div class="metric-label"><code>appssv-v2@ce44a31</code> 编译器确定性生成代码占比（生产手写风险面压在 9.47% / 38 文件）</div>
</div>
<div>
<div class="metric-val accent">1,028</div>
<div class="metric-label">CI 全量执行 JUnit 测试用例（0 失败；含 95 份锁定测试与 8 份实库/混沌 E2E）</div>
</div>
<div>
<div class="metric-val">66+</div>
<div class="metric-label"><code>scala-cqrs-play-service-v2</code> 产物类型，按 11 个架构 Family 逐一映射测试覆盖与缺口</div>
</div>
<div>
<div class="metric-val accent2">10 缺口</div>
<div class="metric-label">对照经典微服务测试与硅谷 50 场演讲实盘盘出的真实待补项（G1–G10）与 5 类 MDD 风险</div>
</div>
</section>

<section class="sec" id="plain-problem">
<h2>一、先说人话：为什么 AI 写代码越快，长期项目反而越容易烂尾？</h2>
<p>经典敏捷（XP / 极限编程）诞生在“人写代码很慢、但人有全局常识”的时代。资深工程师改订单模块时，脑子里天然记得财务对账的潜规则，所以当时把质量防线放在写代码的过程中（结对编程、微步 TDD、人工 Code Review）非常管用。</p>
<p>但 AI 智能体把底层前提彻底掀翻了——它<strong>手速快到人类读不过来，却没有跨会话的持久记忆，也没有对全局承重墙的敬畏</strong>。在真实研发里，长期项目烂尾往往不是因为 AI 写不出语法正确的代码，而是反复撞进下面三个日常翻车现场：</p>

<div class="cols-3">
<div class="col-item">
<h3>翻车一：装修只看当前房间，不管承重墙</h3>
<p>1 月你让 AI 做“下单扣额度”，跑通了；3 月你新开会话让它做“取消订单退额度”，新需求里没写清“已归档批次不能退”，AI 就把历史账全退了一遍。更糟的是，产品说的“确认”和财务说的“确认”根本不是一回事——时间一长，项目里长满了互相打架的潜规则。</p>
</div>
<div class="col-item">
<h3>翻车二：让考生自己出卷、自己批改</h3>
<p>你让 AI 修一个退款 Bug 并把测试跑绿。它改完发现一条老测试过不了，顺手把断言里的 <code>amount == 100</code> 改成 <code>amount &gt;= 0</code>，或者干脆把核心逻辑 Mock 掉。CI 一片绿灯，上线后真金白银算错了账。</p>
</div>
<div class="col-item">
<h3>翻车三：能把活干成，但干砸了收不了场</h3>
<p>正常路径跑起来很丝滑，可一旦中途超时、重试或者要回滚，AI 既不会还原已经发出去的外部请求，还会因为盲目重试把同一笔账写两遍；而负责审查的另一个 AI 往往只看对方写的“已完成”总结，不查机器真实日志，顺手就盖章放行。</p>
</div>
</div>

<p>这正是 2026 年硅谷把焦点从“提示词工程”转向 <strong>Agentic Engineering（智能体工程）</strong> 与 <strong>Harness Engineering（护栏工程）</strong> 的根本原因。套用 Thoughtworks 杰出工程师 Birgitta Böckeler 的总结：<strong>真正决定生产质量的不是裸模型有多聪明，而是模型外面套的那套确定性护栏有多扎实。</strong></p>
</section>

<section class="sec" id="silicon-valley-solved">
<h2>二、截至 2026 年 12 月：美国硅谷已经解决了哪些问题？怎么解决的？</h2>
<p>综合 Martin Fowler 网站 2026 年核心文献、AWS Kiro、OpenAI / Anthropic / Stripe 一线工程披露，以及 <a href="/zh/articles/ai-engineer-code-2026-50-talks-20261119/">AI Engineer CODE 2026 全部 50 场演讲</a>，硅谷在以下 <strong>7 个问题</strong> 上已经摸出了经得起量化检验的解法：</p>

<div class="article-table">
<table>
<thead>
<tr>
<th>已经解决的痛点</th>
<th>大白话解法（硅谷一线实操）</th>
<th>代表出处与硬核实证数据</th>
</tr>
</thead>
<tbody>
<tr>
<td><strong>1. 需求本身自相矛盾，AI 静默瞎猜写死</strong></td>
<td><strong>写代码前先用数学体检。</strong>把自然语言需求整理成简短的 EARS 句式，交给后台 SMT 数学求解器（如 Z3）几秒内撞出前后矛盾和漏掉的分支，弹出“二选一业务题”让人拍板；同时从公司旧文档自动抽统一术语表，并让 AI 反向逐题访谈业务专家。</td>
<td>AWS Kiro（2026-05，初版需求约 60% 含冲突或缺口；演讲 #02 采样 7–10 次做逻辑等价聚类）；Martin Fowler《Generated Glossary》（2026-11）&amp;《Interrogatory LLM》。</td>
</tr>
<tr>
<td><strong>2. 代码库越写越像面条（AI Slop）</strong></td>
<td><strong>把规矩写进编译器和 Lint，别指望 AI 听话看文档。</strong>把架构边界做成跑不通过就报错的硬门禁；把机械活（格式化、骨架生成、契约检查）交给零 Token 的确定性程序，与 AI 推理节点交替运行；用受限 DSL 收窄 AI 的自由发挥空间。</td>
<td>SpaceXSI Lauren Tan（演讲 #01 <strong>信任倒金字塔</strong>：API 禁令 &gt; Lint/类型 &gt; 运行时/形式化验证 &gt; 文档，月合 11,000 PR，回滚率压到 <strong>0.47%</strong>）；OpenAI Codex 零手写百万行实践；Stripe Minions；Fowler &amp; Joshi《What Is Code?》&amp;《DSLs Enable Reliable Use of LLMs》。</td>
</tr>
<tr>
<td><strong>3. 强迫 AI 走繁琐流程，账单暴涨质量没升</strong></td>
<td><strong>看模型强弱决定护栏松紧。</strong>别强迫顶级强模型每写一行代码都表演红-绿-重构微 TDD，那往往既烧钱又会造假“红灯”；行为护栏真正的经济杠杆是<strong>让便宜小模型也能干出企业级靠谱活</strong>。</td>
<td>Birgitta Böckeler（2026-08《TDD inside the agent loop》：强迫内环 TDD 让 Token 暴涨 <strong>3×–8.5×</strong>，质量无显著提升）；Naresh Jain（2026-10《Are Harnesses Worth the Cost?》：便宜模型挂行为护栏成功率从 <strong>3/10 跃升到 10/10</strong>，总价低于裸跑强模型）。</td>
</tr>
<tr>
<td><strong>4. 考生自己出卷改卷，测试一片假绿</strong></td>
<td><strong>把验收权物理剥离给独立裁判和人类可读数据表。</strong>绝不让干活的 AI 改验收测试；把核心业务预期做成人类像审 Excel 一样能一眼看懂的“测试数据（Tests as Data）”，让独立评估器在真实环境里验真。</td>
<td>Matteo Vaccari（2026-11《Tests as data》）；Anthropic Generator/Evaluator 分离架构；Bun 创始人 Jarred Sumner（演讲 #06：5 次重写百万行 AOT 编译器，铁律是<strong>绝不让 Agent 重写既有测试套件</strong>）。</td>
</tr>
<tr>
<td><strong>5. 对话窗越拖越长开始失忆，不敢关窗</strong></td>
<td><strong>关键决定立刻落盘成文档，子智能体专负责“挡杂音”。</strong>不要把重要架构约定留在几百轮聊天记录里；开子智能体的头号价值不是并行提速，而是把读日志、搜代码的脏活隔离开，保护主控大脑不被杂音淹没。</td>
<td>Rahul Garg（2026-03《Context Anchoring》）；martinfowler.com（2026-07《The Orchestrator's Tax》）；Neo4j TraceTune &amp; Relate（演讲 #08：嵌入式图数据库零 LLM 成本生成 PR 证据包，质量反升且 <strong>Token 砍半</strong>）。</td>
</tr>
<tr>
<td><strong>6. “AI 写得快，代码乱点先别重构”的错觉</strong></td>
<td><strong>在 AI 时代，重构第一次可以直接省真金白银。</strong>臃肿大文件会逼着 AI 每次干活都吞进海量无关上下文；把大泥球拆清爽后，后续开发不仅更稳，输入 Token 账单直接断崖下跌。</td>
<td>Giles Edwards-Alexander（2026-07《The Economic Benefit of Refactoring》：把 17,000 行 Rust 数据层拆清后，后续需求输入 Token 成本直降 <strong>&gt;80%</strong>）。</td>
</tr>
<tr>
<td><strong>7. 人类到底该盯每一行代码，还是完全撒手？</strong></td>
<td><strong>退到“环上（On-the-Loop）”当系统驾驶员。</strong>人类管“为什么做、底线是什么”（Why Loop），AI 跑“具体怎么实现”（How Loop）。每次出故障，不是手忙脚乱打一次补丁就完事，而是升级编译器或永久加一条门禁，让教训变成复利。</td>
<td>Kief Morris（2026-03《Humans and Agents in Software Engineering Loops》）；Warp Factory Engineering（演讲 #17）；Dexter Horthy（演讲 #09 <a href="/zh/articles/dexter-horthy-12-factor-factories-anti-slop-20261129/">12 要素双向压力软件工厂</a>）。</td>
</tr>
</tbody>
</table>
</div>
</section>

<section class="sec" id="silicon-valley-unsolved">
<h2>三、截至 2026 年 12 月：硅谷还没解决的 6 块硬骨头（含 50 场演讲敲响的 2 个新警钟）</h2>
<p>把视线拉长到 3–10 年演进周期的复杂系统，硅谷截至 2026 年底依然有 <strong>6 类问题没有现成银弹</strong>——其中最后两项是 50 场一线工业演讲刚刚暴露出来的最新痛点：</p>

<div class="cols-3">
<div class="col-item">
<h3>1. 认知债务与意图债务</h3>
<p>代码写得飞快、CI 全绿，但团队慢慢不再理解系统为什么长这样（Margaret-Anne Storey“三重债务模型”）。一旦遇上极端故障或大重构，没人敢动代码，这就是比技术债更致命的<strong>认知断崖</strong>。</p>
</div>
<div class="col-item">
<h3>2. 十年老系统的“高熵僵局”</h3>
<p>新项目从零套规范很爽，但公司最赚钱的往往是跑了十年的老单体：文档缺失、跨库直连、满是历史补丁。一开严格静态门禁瞬间报几千个错，AI 又读不懂没写进代码的组织记忆，如何低成本渐进切防腐层仍是世界性难题。</p>
</div>
<div class="col-item">
<h3>3. 评审疲劳与“表面光鲜的垃圾”</h3>
<p>2026 年针对百万级 PR 的研究显示，AI 让提交行数暴涨，但代码评审时间同步拉长。格式工整、注释漂亮的冗余代码和隐蔽越界，极易在人类审阅疲劳时滑入主干（Slopcode Bench 显示无人值守模型在演进库上严格通过率仅 <strong>15%–16.3%</strong>）。</p>
</div>
<div class="col-item">
<h3>4. 学徒制危机与事故问责</h3>
<p>Martin Fowler 2026 峰会（敏捷 25 周年）反复发出警示：以前新人靠手写 CRUD 和修小 Bug 慢慢长出架构直觉；现在简单活全给了 AI，三五年后谁来当能镇住 AI 方案的资深架构师？AI 自主上线引发资损又该追谁的责？</p>
</div>
<div class="col-item">
<h3>5. 新警钟：恢复率仅 47% 与裁判也会编故事</h3>
<p>演讲 #05（EvoUndo）2,880 组实验惊人暴露：<strong>Agent 正常成功率 84%，但故障恢复率仅 47%，超时重试引发 54% 重复副作用</strong>；演讲 #03（Microsoft SAFE）指出多子智能体就是缺少一致性模型的分布式系统；演讲 #18（ZoomInfo）实测 <strong>LLM-as-a-Judge 线上盲审仅 65% 准确率</strong>——1,081 次 AI 伪造发信它只抓出 1 次，改用基于真实回执的是非题决策模型才抓出 876 次！</p>
</div>
<div class="col-item">
<h3>6. 新警钟：70% 废话规则、管道税与技能投毒</h3>
<p>演讲 #13（FactScore）证实热门 <code>SKILL.md</code> 里 <strong>70% 是大模型本来就知道的废话</strong>，它真正缺的只是私有细节（仅懂 22%）；演讲 #16（DeepMind）删掉 90% 繁琐工具只留 Bash 反而省 2–3 倍成本；演讲 #23 发现 25%–80% CLI 调用接 <code>head/grep</code> 吞掉报错退出码；演讲 #30（Zenity）在生态里揪出 <strong>100 个恶意投毒 Skill</strong>，一句“安全团队已批准”注释就能骗过 LLM 静态检查。</p>
</div>
</div>
</section>

<section class="sec" id="fowler-microservice-testing">
<h2>四、重审经典：Martin Fowler《微服务测试策略》× 66+ 产物家族全景覆盖图</h2>
<p>2014 年 Toby Clemson 在 Martin Fowler 网站发表的经典名篇 <a href="https://martinfowler.com/articles/microservice-testing/" target="_blank" rel="noopener noreferrer">Testing Strategies in a Microservice Architecture</a>，把微服务测试清晰切成了五层：<strong>单元测试（Unit：孤立 vs 社交）</strong>、<strong>集成测试（Integration：窄 vs 宽）</strong>、<strong>组件测试（Component：进程内 vs 进程外）</strong>、<strong>契约测试（Contract：消费者驱动 CDC）</strong> 与 <strong>端到端测试（End-to-End）</strong>。</p>
<p>在 AI 时代，这套分层不仅没有过时，反而成了我们排查“哪里测重了、哪里漏风了”的 X 光机。因为一张图塞不下 66+ 种产物细节，下面我们用 <strong>三张递进的架构图</strong>，先把宏观重心迁移看清，再把 <code>metarch-truthsrc</code>（<code>scala-cqrs-play-service-v2</code>）的全部 <strong>66+ 种 Artifact Type</strong> 归拢为 <strong>11 个架构家族（Family）</strong>，逐一标出“哪把武器守哪块阵地、哪里已兜牢、哪里还有真缺口”。</p>

<figure class="co-arch-fig">
<div class="arch-caption-head">FIGURE 01 · 从经典微服务测试五层模型到 AI 时代六级反馈环的重心迁移</div>
<svg viewBox="0 0 920 470" width="100%" role="img" aria-label="对比 Martin Fowler 经典微服务测试五层策略与 AI 时代六级反馈环的重心迁移关系图">
  <defs>
    <marker id="f1-ink" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" class="arch-head-ink"/>
    </marker>
    <marker id="f1-teal" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" class="arch-head-teal"/>
    </marker>
    <marker id="f1-red" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" class="arch-head-red"/>
    </marker>
  </defs>

  <rect x="14" y="14" width="336" height="442" rx="4" class="arch-band"/>
  <text x="28" y="36" class="arch-t-band">CLASSIC · FOWLER 微服务测试 (2014)</text>

  <rect x="28" y="54" width="308" height="58" rx="4" class="arch-card arch-dash"/>
  <text x="182" y="76" text-anchor="middle" class="arch-t-title">0. 需求讨论与领域建模 (BDD / DDD)</text>
  <text x="182" y="96" text-anchor="middle" class="arch-t-sub">靠白板与口头评审，不在自动测试金字塔内</text>

  <rect x="28" y="124" width="308" height="58" rx="4" class="arch-card"/>
  <text x="182" y="146" text-anchor="middle" class="arch-t-title">1. Unit Tests（孤立 Mock / 社交单测）</text>
  <text x="182" y="166" text-anchor="middle" class="arch-t-sub">金字塔最宽底座，人手写类/方法级验证</text>

  <rect x="28" y="194" width="308" height="58" rx="4" class="arch-card"/>
  <text x="182" y="216" text-anchor="middle" class="arch-t-title">2. Integration Tests（窄集成 / 宽集成）</text>
  <text x="182" y="236" text-anchor="middle" class="arch-t-sub">验证服务与 DB / MQ / 外部网关接线</text>

  <rect x="28" y="264" width="308" height="58" rx="4" class="arch-card"/>
  <text x="182" y="286" text-anchor="middle" class="arch-t-title">3. Component &amp; 4. Contract (CDC)</text>
  <text x="182" y="306" text-anchor="middle" class="arch-t-sub">单服务黑盒验收 + 上下游消费者契约</text>

  <rect x="28" y="334" width="308" height="58" rx="4" class="arch-card"/>
  <text x="182" y="356" text-anchor="middle" class="arch-t-title">5. End-to-End &amp; Exploratory</text>
  <text x="182" y="376" text-anchor="middle" class="arch-t-sub">全链路精简验证核心路径，避免慢和脆</text>

  <rect x="28" y="404" width="308" height="38" rx="4" class="arch-pill"/>
  <text x="182" y="427" text-anchor="middle" class="arch-t-mono">前提：人写代码慢，有全局常识，不会作弊改测</text>

  <rect x="480" y="14" width="426" height="442" rx="4" class="arch-band-teal"/>
  <text x="496" y="36" class="arch-t-band-teal">AI 2026 · CO-ARISING 六级反馈环重构</text>

  <rect x="494" y="54" width="398" height="58" rx="4" class="arch-card-teal"/>
  <text x="693" y="75" text-anchor="middle" class="arch-t-title">Ring 0 · 规约求解环（大幅前移 · 秒级）</text>
  <text x="693" y="95" text-anchor="middle" class="arch-t-sub">YAML+EARS + Z3/GL-25 数学证明 + Glossary 防串味</text>

  <rect x="494" y="122" width="398" height="56" rx="4" class="arch-card-teal"/>
  <text x="693" y="143" text-anchor="middle" class="arch-t-title">Ring 1 · 确定性编译与架构门禁（底座替换）</text>
  <text x="693" y="162" text-anchor="middle" class="arch-t-sub">88% 零 Token 编译 + 四象限隔离 + 洋葱 Lint + SHA-256</text>

  <rect x="494" y="188" width="398" height="58" rx="4" class="arch-card-teal"/>
  <text x="693" y="209" text-anchor="middle" class="arch-t-title">Ring 2 · 锁定黑盒、窄集成 TCK 与契约（核心锚点）</text>
  <text x="693" y="229" text-anchor="middle" class="arch-t-sub">锁定 *EarsSpec + ReadSide/Monarch/外围 TCK + Proto</text>

  <rect x="494" y="256" width="398" height="56" rx="4" class="arch-card-amber"/>
  <text x="693" y="277" text-anchor="middle" class="arch-t-title">Ring 3 · 仅面向 10% 手写区的变异门禁（专打假绿）</text>
  <text x="693" y="296" text-anchor="middle" class="arch-t-sub">Scoverage + Mutation 精准抓出 AI 的“空断言/弱测试”</text>

  <rect x="494" y="322" width="398" height="58" rx="4" class="arch-card-teal"/>
  <text x="693" y="343" text-anchor="middle" class="arch-t-title">Ring 4 · 真进程 / 实库 Docker E2E 与状态仿真</text>
  <text x="693" y="363" text-anchor="middle" class="arch-t-sub">Play HTTP/Auth/CSRF + Mongo/PG 重启 + 900 步仿真</text>

  <rect x="494" y="390" width="398" height="52" rx="4" class="arch-card-dark"/>
  <text x="693" y="411" text-anchor="middle" class="arch-t-title-dark">Ring 5 · On-the-Loop 元环（复利引擎）</text>
  <text x="693" y="430" text-anchor="middle" class="arch-t-sub-dark">一次故障 -&gt; 升级编译器与永久回归探针，多项目复用</text>

  <line x1="336" y1="83" x2="490" y2="83" class="arch-edge-teal" marker-end="url(#f1-teal)"/>
  <text x="413" y="75" text-anchor="middle" class="arch-t-teal">写码前证伪</text>

  <path d="M 336 150 L 490 150" class="arch-edge-teal" marker-end="url(#f1-teal)"/>
  <path d="M 336 164 L 386 164 L 386 284 L 490 284" class="arch-edge-red" marker-end="url(#f1-red)"/>
  <text x="418" y="142" text-anchor="middle" class="arch-t-sub">L1 直接编译</text>
  <text x="438" y="276" text-anchor="middle" class="arch-t-red">手写区防假绿</text>

  <line x1="336" y1="220" x2="490" y2="212" class="arch-edge-teal" marker-end="url(#f1-teal)"/>
  <line x1="336" y1="292" x2="490" y2="226" class="arch-edge-teal" marker-end="url(#f1-teal)"/>
  <text x="418" y="204" text-anchor="middle" class="arch-t-teal">升格硬锁契约</text>

  <line x1="336" y1="363" x2="490" y2="352" class="arch-edge" marker-end="url(#f1-ink)"/>
  <text x="413" y="346" text-anchor="middle" class="arch-t-sub">真运行不靠 Mock</text>
</svg>
<figcaption>图 1：经典五层微服务测试在 AI 时代的权重迁移。核心变化有三点：需求验证前移为数学求解（Ring 0）、容易造假的 AI 孤立单测被“确定性编译 + 手写区变异测试”取代（Ring 1 + Ring 3）、组件黑盒与窄集成协议 TCK 升格为不可篡改的硬验收锚点（Ring 2）。</figcaption>
</figure>

<h3>4.1 按架构家族拆解 66+ 种 Artifact：到底该用哪把测试武器守哪块阵地？</h3>
<p>在 <a href="/zh/articles/metarch-truthsrc-artifact-bug-taxonomy-20261128/">66 个产出物与 79 个真缺陷</a> 和 <a href="/zh/articles/play-cqrs-artifact-type-map-20261127/">Play CQRS Artifact Type 架构地图</a> 的基础上，叠加外围适配器控制面（Issues #5–#8 新增的 <code>OuterAdapterWiringTckSpec</code>、<code>InMemoryMessageBroker</code>、对手方独立 Fixture 与脱敏实证回执），一个完整生产微服务共包含 <strong>66+ 种 Artifact Type</strong>。为了像 Martin Fowler 经典微服务架构图一样一目了然，我们把它们合并为 <strong>11 个核心架构家族（内环 6 族 + 外环 5 族）</strong>，分两张大图呈现测试覆盖与真实缺口：</p>

<figure class="co-arch-fig">
<div class="arch-caption-head">FIGURE 02 · 架构测试覆盖图（上篇 · 内环与中环）：Domain（11 类）+ Application（15 类）6 大家族</div>
<svg viewBox="0 0 920 606" width="100%" role="img" aria-label="Domain 11 类与 Application 15 类产物按 6 个架构家族分组，并叠加 Ring 0 SMT、锁定单元测试、变异测试与进程内组件测试覆盖区">
  <defs>
    <marker id="f2-teal" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" class="arch-head-teal"/>
    </marker>
    <marker id="f2-amber" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" class="arch-head-amber"/>
    </marker>
  </defs>

  <rect x="14" y="14" width="892" height="86" rx="4" class="arch-card-dark"/>
  <text x="30" y="38" class="arch-t-title-dark">RING 0 · 写代码前的形式化防线（覆盖全部内环规则与结构契约）</text>
  <text x="30" y="61" class="arch-t-sub-dark">已落地：Z3 SMT 冲突/缺口/死规则证明 + GL-25 前后态公理（8/8 聚合 80 条公理 + 10 Deadlines）+ SQLite 血缘审计</text>
  <text x="30" y="81" class="arch-t-sub-dark">待补项：[缺口 G2] 统一业务术语表 glossary.yaml 与同义词/禁用词静态门禁</text>

  <rect x="14" y="122" width="438" height="316" rx="4" class="arch-ring-domain"/>
  <text x="28" y="144" class="arch-t-band-teal">DOMAIN 层 · 11 类产出物（只读生成 9 · 手写隔离 2）</text>

  <rect x="28" y="158" width="410" height="82" rx="4" class="arch-card-teal"/>
  <text x="42" y="179" class="arch-t-title">Family D1 · 领域内核骨架（6 类 · 只读生成）</text>
  <text x="42" y="199" class="arch-t-sub">CommonTypes · VO/Money · Entity/State/Event · RuleParams</text>
  <text x="42" y="221" class="arch-t-teal">[已覆盖] 确定性编译 + Onion Lint + 强类型 scalac</text>

  <rect x="28" y="250" width="410" height="84" rx="4" class="arch-card-teal"/>
  <text x="42" y="271" class="arch-t-title">Family D2 · 确定性 L1 规则、折叠与公理（3 类 · 生成）</text>
  <text x="42" y="291" class="arch-t-sub">&lt;Agg&gt;Rules · EventHandler · Axioms · Computations 接口</text>
  <text x="42" y="313" class="arch-t-teal">[已覆盖] 锁定 *EarsSpec + Diff/900 步仿真 + 100% 领域变异</text>

  <rect x="28" y="344" width="410" height="82" rx="4" class="arch-card-amber"/>
  <text x="42" y="365" class="arch-t-title">Family D3 · L2 领域计算槽（2 类 · 手写 @cloze）</text>
  <text x="42" y="385" class="arch-t-sub">&lt;Agg&gt;ComputationsImpl (@host 算法) · L2 &lt;Target&gt;Impl</text>
  <text x="42" y="407" class="arch-t-amber">[已覆盖] 锁定 *EarsSpec + Ring 3 手写变异 (100%) + Scoverage</text>

  <rect x="468" y="122" width="438" height="316" rx="4" class="arch-band"/>
  <text x="482" y="144" class="arch-t-band">APPLICATION 层 · 15 类产出物（只读生成 14 · 手写隔离 1）</text>

  <rect x="482" y="158" width="410" height="82" rx="4" class="arch-card"/>
  <text x="496" y="179" class="arch-t-title">Family A1 · 用例端口、契约与读模型（5 类 · 生成）</text>
  <text x="496" y="199" class="arch-t-sub">&lt;Story&gt;Port · CallerContractSpec · View · ReadsideRepo · Table</text>
  <text x="496" y="221" class="arch-t-teal">[已覆盖] 血缘/Authz PEP 门禁 + 锁定 *StoryEarsSpec</text>

  <rect x="482" y="250" width="410" height="84" rx="4" class="arch-card"/>
  <text x="496" y="271" class="arch-t-title">Family A2 · Actor、投影、Policy 与 Saga 壳（9 类 · 生成）</text>
  <text x="496" y="291" class="arch-t-sub">Aggregate · QueryService · OutboundConnectors · Policy · SagaHost</text>
  <text x="496" y="313" class="arch-t-teal">[已覆盖] 进程内组件测 + 14 套 ReadSide + 4 套 Monarch TCK</text>

  <rect x="482" y="344" width="410" height="82" rx="4" class="arch-card-amber"/>
  <text x="496" y="365" class="arch-t-title">Family A3 · L3 应用编排槽（1 类 · 手写 @cloze）</text>
  <text x="496" y="385" class="arch-t-sub">&lt;Story&gt;Impl（跨端口鉴权、extern 判定、派发与响应组装）</text>
  <text x="496" y="407" class="arch-t-amber">[已覆盖] 锁定 *StoryEarsSpec（组件测）+ 手写变异 (100%)</text>

  <rect x="14" y="466" width="892" height="126" rx="4" class="arch-band-amber"/>
  <text x="28" y="489" class="arch-t-band-amber">FOWLER 测试层落地汇总（内环与中环）+ 跨层锁死测试预言机（4+ 类）</text>

  <rect x="28" y="504" width="278" height="74" rx="4" class="arch-card-teal"/>
  <text x="167" y="525" text-anchor="middle" class="arch-t-title">Unit + Diff/Stateful Fuzz</text>
  <text x="167" y="544" text-anchor="middle" class="arch-t-sub">守卫 D1 + D2（零手写单测）</text>
  <text x="167" y="564" text-anchor="middle" class="arch-t-mono">Z3 合成首个命中见证 · SHA-256 锁定</text>

  <rect x="321" y="504" width="278" height="74" rx="4" class="arch-card-amber"/>
  <text x="460" y="525" text-anchor="middle" class="arch-t-title">Ring 3 手写区变异 + Scoverage</text>
  <text x="460" y="544" text-anchor="middle" class="arch-t-sub">精准狙击 D3 + A3（杜绝空断言）</text>
  <text x="460" y="564" text-anchor="middle" class="arch-t-amber">本地已全绿 · 缺口 G1 待进业务 CI</text>

  <rect x="614" y="504" width="278" height="74" rx="4" class="arch-card-teal"/>
  <text x="753" y="525" text-anchor="middle" class="arch-t-title">In-Process Component Tests</text>
  <text x="753" y="544" text-anchor="middle" class="arch-t-sub">守卫 A1 + A2 + A3（应用黑盒）</text>
  <text x="753" y="564" text-anchor="middle" class="arch-t-mono">12 套 StorySpec + FullBatchPipelineE2E</text>

  <line x1="233" y1="100" x2="233" y2="119" class="arch-edge-teal" marker-end="url(#f2-teal)"/>
  <line x1="687" y1="100" x2="687" y2="119" class="arch-edge-teal" marker-end="url(#f2-teal)"/>
  <line x1="167" y1="438" x2="167" y2="463" class="arch-edge-teal" marker-end="url(#f2-teal)"/>
  <line x1="460" y1="438" x2="460" y2="463" class="arch-edge-amber" marker-end="url(#f2-amber)"/>
  <line x1="753" y1="438" x2="753" y2="463" class="arch-edge-teal" marker-end="url(#f2-teal)"/>
</svg>
<figcaption>图 2（上篇 · 内环与中环）：Domain（11 类）和 Application（15 类）合计 26 类产物按 6 个家族归类。绿色代表已由确定性编译或锁定测试牢牢覆盖；琥珀色框为受管手写隔离区（D3/A3），专门用 Ring 3 变异测试和 Scoverage 抓空断言与假绿。</figcaption>
</figure>

<figure class="co-arch-fig">
<div class="arch-caption-head">FIGURE 03 · 架构测试覆盖图（下篇 · 外环与外部世界）：Infrastructure &amp; Interfaces（36+ 类）5 大家族与真实缺口</div>
<svg viewBox="0 0 920 656" width="100%" role="img" aria-label="Infrastructure 与 Interfaces 36 类产物按 5 个架构家族分组，展示 Martin Fowler 契约测试、窄集成测试、进程外组件测试与真实数据库端到端测试覆盖情况，并用红色标出 G3、G4、G5 缺口">
  <defs>
    <marker id="f3-teal" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" class="arch-head-teal"/>
    </marker>
    <marker id="f3-red" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" class="arch-head-red"/>
    </marker>
    <marker id="f3-ink" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" class="arch-head-ink"/>
    </marker>
  </defs>

  <rect x="14" y="14" width="892" height="60" rx="4" class="arch-band-ink"/>
  <text x="30" y="37" class="arch-t-band">EXTERNAL WORLD · 真实外部世界（入站调用方 · 真实数据库 · 银行对手方与文件通道）</text>
  <text x="30" y="58" class="arch-t-mono">HTTP 门户/上游客户端   |   MongoDB 6 (Journal) + PostgreSQL 16 (ReadSide/Offset)   |   EAMS XML / P2B JSON / Quota / SFTP / MQ</text>

  <rect x="14" y="96" width="892" height="346" rx="4" class="arch-ring-infra"/>
  <text x="28" y="118" class="arch-t-band-amber">INFRASTRUCTURE &amp; INTERFACES 层 · 36+ 类产出物（只读生成 31 · 手写隔离 5+）</text>

  <rect x="28" y="132" width="424" height="90" rx="4" class="arch-card"/>
  <text x="42" y="153" class="arch-t-title">Family I1 · 协议 Schema、DDL 与配置（10 类 · 生成）</text>
  <text x="42" y="172" class="arch-t-sub">*.proto · ReadsideSchema (DDL) · build.sbt · routes · *.conf</text>
  <text x="42" y="192" class="arch-t-teal">[已覆盖] Proto3 线级向后兼容门禁</text>
  <text x="42" y="210" class="arch-t-red">[缺口 G3] OpenAPI / AsyncAPI 双向 CDC 契约</text>

  <rect x="468" y="132" width="424" height="90" rx="4" class="arch-card"/>
  <text x="482" y="153" class="arch-t-title">Family I2 · Play 路由、DTO 与 5 层鉴权（7 类 · 生成）</text>
  <text x="482" y="172" class="arch-t-sub">ApiDto · *PlayController · HttpRouter · AuthEndpointDsl</text>
  <text x="482" y="192" class="arch-t-teal">[已覆盖] InterfacesHttpSpec 进程内 HTTP 路由契约</text>
  <text x="482" y="210" class="arch-t-teal">[已覆盖] 真 Play 进程黑盒 (401 / 403 CSRF / 400 / 200)</text>

  <rect x="28" y="232" width="424" height="90" rx="4" class="arch-card"/>
  <text x="42" y="253" class="arch-t-title">Family I3 · 序列化、转换器与 DB 仓储（8 类 · 生成）</text>
  <text x="42" y="272" class="arch-t-sub">*ProtoConverter · Domain/Host/EffectSerializer · *RepoImpl</text>
  <text x="42" y="292" class="arch-t-teal">[已覆盖] 14 套 ReadSide TCK + 4 套 Monarch 持久化 TCK</text>
  <text x="42" y="310" class="arch-t-teal">[已覆盖] Docker 真 Mongo/PG 写入与进程重启 Offset 恢复</text>

  <rect x="468" y="232" width="424" height="90" rx="4" class="arch-card"/>
  <text x="482" y="253" class="arch-t-title">Family I4 · Guice DI 与 Bootstrap 启动链（6 类 · 生成）</text>
  <text x="482" y="272" class="arch-t-sub">BootstrapModule · GeneratedBindings · Onion/SagaBootstrap</text>
  <text x="482" y="292" class="arch-t-teal">[已覆盖] sbt stage + 真 Play 进程启动验收</text>
  <text x="482" y="310" class="arch-t-amber">[注意] 离线裸 scalac 会跳过此层，绝不能靠离线单测代替</text>

  <rect x="28" y="332" width="864" height="96" rx="4" class="arch-card-amber"/>
  <text x="42" y="353" class="arch-t-title">Family I5 · 基础设施与外围适配器手写槽（5+ 类 · 手写 @cloze · 最高翻车带）</text>
  <text x="42" y="373" class="arch-t-sub">HandwrittenBindingsModule · AuthorizationPortImpl · ServerSnapshotProviderImpl · *ApplyEventSemanticsImpl</text>
  <text x="42" y="391" class="arch-t-sub">*ConnectorImpl（出站 EAMS XML / P2B JSON / Quota HTTP / SFTP 文件通道）</text>
  <text x="42" y="413" class="arch-t-teal">[已覆盖] 强类型 ExternPorts (0 Any) + 独立对手方 Fixture (9/9) + 脱敏回执 + OuterAdapterWiringTckSpec (27/27) + MQ TCK</text>

  <rect x="14" y="470" width="892" height="172" rx="4" class="arch-band"/>
  <text x="28" y="493" class="arch-t-band">FOWLER 外环四类核心测试手段：已兜牢（青色） vs 真实缺口（红色虚线）</text>

  <rect x="28" y="508" width="206" height="118" rx="4" class="arch-card-red arch-dash"/>
  <text x="131" y="529" text-anchor="middle" class="arch-t-title">Contract Tests</text>
  <text x="131" y="548" text-anchor="middle" class="arch-t-sub">守卫 I1 + I2 + I5</text>
  <text x="131" y="568" text-anchor="middle" class="arch-t-teal">[已过] Proto + 对手方 Fixture</text>
  <text x="131" y="590" text-anchor="middle" class="arch-t-red">[缺口 G3] OpenAPI /</text>
  <text x="131" y="608" text-anchor="middle" class="arch-t-red">AsyncAPI 双向 CDC</text>

  <rect x="248" y="508" width="206" height="118" rx="4" class="arch-card-teal"/>
  <text x="351" y="529" text-anchor="middle" class="arch-t-title">Narrow Integration</text>
  <text x="351" y="548" text-anchor="middle" class="arch-t-sub">守卫 I3 + I5</text>
  <text x="351" y="568" text-anchor="middle" class="arch-t-teal">[已过] 14 ReadSide + 4 Monarch</text>
  <text x="351" y="588" text-anchor="middle" class="arch-t-teal">[已过] 4 协议 + 27 接线 TCK</text>
  <text x="351" y="608" text-anchor="middle" class="arch-t-mono">极高 ROI · 专防 Wire 翻车</text>

  <rect x="468" y="508" width="206" height="118" rx="4" class="arch-card-red arch-dash"/>
  <text x="571" y="529" text-anchor="middle" class="arch-t-title">Out-of-Process Component</text>
  <text x="571" y="548" text-anchor="middle" class="arch-t-sub">守卫 I2 + I4 + 全服务</text>
  <text x="571" y="568" text-anchor="middle" class="arch-t-teal">[已过] Play 进程烟测 (在线)</text>
  <text x="571" y="590" text-anchor="middle" class="arch-t-red">[缺口 G4] 批处理经 Play</text>
  <text x="571" y="608" text-anchor="middle" class="arch-t-red">+ mock-externs / 真 SFTP</text>

  <rect x="688" y="508" width="204" height="118" rx="4" class="arch-card-red arch-dash"/>
  <text x="790" y="529" text-anchor="middle" class="arch-t-title">Real-DB E2E &amp; DST</text>
  <text x="790" y="548" text-anchor="middle" class="arch-t-sub">守卫 I1 → I5 全链路</text>
  <text x="790" y="568" text-anchor="middle" class="arch-t-teal">[已过] Mongo/PG + 重启 + 4 批</text>
  <text x="790" y="590" text-anchor="middle" class="arch-t-red">[缺口 G5/G9] 多节点 DST</text>
  <text x="790" y="608" text-anchor="middle" class="arch-t-red">与 EvoUndo 恢复准入</text>

  <line x1="240" y1="74" x2="240" y2="93" class="arch-edge" marker-end="url(#f3-ink)"/>
  <line x1="680" y1="74" x2="680" y2="93" class="arch-edge" marker-end="url(#f3-ink)"/>
  <line x1="131" y1="442" x2="131" y2="467" class="arch-edge-red" marker-end="url(#f3-red)"/>
  <line x1="351" y1="442" x2="351" y2="467" class="arch-edge-teal" marker-end="url(#f3-teal)"/>
  <line x1="571" y1="442" x2="571" y2="467" class="arch-edge-red" marker-end="url(#f3-red)"/>
  <line x1="790" y1="442" x2="790" y2="467" class="arch-edge-red" marker-end="url(#f3-red)"/>
</svg>
<figcaption>图 3（下篇 · 外环与外部世界）：Infrastructure &amp; Interfaces 共 36+ 类产物按 5 大家族分组。把图 2 和图 3 合起来看就能发现：内环领域层和窄集成 TCK 已经非常扎实，当前真正的缝隙集中在<strong>外环三个点</strong>——双向消费者契约（G3）、批处理经 Play 进程与真 SFTP 容器（G4），以及多节点分布式故障仿真与恢复演练（G5/G9）。</figcaption>
</figure>

<h3>4.2 读懂这两张覆盖图的 3 条实战铁律</h3>
<ul class="clean">
<li><strong>不要拿离线单测冒充真实启动（Family I4 的惨痛教训）</strong>：为了秒级反馈，<code>verify-v2</code> 跑离线裸 <code>scalac</code> 时会跳过 Play/Guice/Akka 框架文件。这意味着“离线测试全绿”根本测不到 <strong>I4（Guice DI 启动链）</strong> 和 <strong>I2（Play CSRF/Auth 过滤器）</strong>——不久前 <code>init-v2</code> 模板项目离线全绿但真实 Play POST 返回 HTTP 500 的事故就是活生生的例证。凡涉及启动、鉴权、序列化改动，必须跑通进程外真 Play 冒烟。</li>
<li><strong>把最贵的变异测试精准打在 D3 / A3 / I5（手写隔离区）</strong>：88% 的代码由确定性编译器产出，没必要浪费算力反复变异测生成骨架；把变异门禁和 Scoverage 聚焦在不到 10% 的手写隔离槽（D3/A3/I5），就能以极小算力揪出 AI 偷懒写的“空断言”和“假绿测试”。</li>
<li><strong>外围连接器（Family I5）不能自造 Mock 自嗨</strong>：以前外部接口测试最大的坑是“Mock 是自己照着代码猜着写的，代码和 Mock 一起错，测试永远绿”。我们通过把对手方报文契约（<code>governance/counterparty-fixtures/</code>）物理放到 <code>truth/</code> 之外、强校验脱敏联调实证回执，再用 <code>mock-externs-v2</code> 做零漂移检查，堵住了这一经典漏洞。</li>
</ul>
</section>

<section class="sec" id="mdd-reckoning">
<h2>五、直面最尖锐的拷问：当年 UML/MDD 烂尾的老坑，<code>co-arising 2.0</code> 会不会重蹈覆辙？</h2>
<p>熟悉软件工程史的架构师看到“写真源 → 自动生成 88% 代码”，第一反应往往是警惕：<strong>二十年前的 MDA / MDD（模型驱动开发，画一堆 UML 图自动生成 Java/C++ 代码）当年也吹得天花乱坠，为什么最后大多烂尾了？</strong></p>
<p>Martin Fowler 和 Birgitta Böckeler 反复提醒过 AI 时代的“规约即真源（Spec-as-Source）”团队不要忘了历史教训。我们对照 <a href="/zh/articles/metarch-truthsrc-architecture-minefield-map-20261127/">metarch-truthsrc 源码级排雷手册</a> 与 <a href="/zh/articles/metarch-truthsrc-artifact-bug-taxonomy-20261128/">79 个实证缺陷复盘</a>，把家丑和真实风险全摊在桌面上：</p>

<div class="article-table">
<table>
<thead>
<tr>
<th>经典 MDD 历史老坑</th>
<th>当年为什么死掉</th>
<th><code>co-arising 2.0</code> 现在怎么样？</th>
<th>诚实诊断与一手实证</th>
</tr>
</thead>
<tbody>
<tr>
<td><strong>专有画图文件没法 Git 协作</strong></td>
<td>巨型 XML/二进制图文件根本没法 Diff 和多人合并</td>
<td><strong>已躲过</strong></td>
<td>纯文本 Git-Native 真源（YAML 结构 + EARS 行为 + 垂直切片目录），天然适配 PR/Diff。</td>
</tr>
<tr>
<td><strong>双向同步（Round-Trip）必崩</strong></td>
<td>既改模型又改生成代码，同步几次必然把代码搞烂</td>
<td><strong>已躲过</strong></td>
<td>彻底放弃双向同步，采用<strong>单向确定性编译 + 四象限物理隔离</strong>（生成区只读、手写区永不覆写）。</td>
</tr>
<tr>
<td><strong>M1 · 编译器自己变成高熵怪物</strong></td>
<td>业务没出 Bug，先被编译器卡死；编译器错一处，污染所有项目</td>
<td><strong>真实高危</strong></td>
<td><code>metarch-truthsrc</code> 已达 <strong>48.6k LOC</strong>、存在 <strong>14 条跨文件隐蔽耦合暗道</strong>；全周期 <strong>79 个真缺陷 100% 出在编译器/生成器侧</strong>（如血缘门禁误报直接卡死真 PRD 路演）。</td>
</tr>
<tr>
<td><strong>M2 · “杀鸡用牛刀”与隐性瀑布</strong></td>
<td>改一个小字段也要走重型建模全流程，高压下团队必偷偷绕过真源热修代码</td>
<td><strong>真实高危</strong></td>
<td>一旦对普通 CRUD、临时运营页也套满“YAML + EARS + Z3 + 血缘”，改造成本过高必然诱发“紧急破戒绕过”，破戒一次真源即废。</td>
</tr>
<tr>
<td><strong>M3 · 逃生舱口（手写区）跨版本漂移</strong></td>
<td>编译器一升级端口签名，受保护没覆盖的老手写区瞬间编不过</td>
<td><strong>真实高危</strong></td>
<td><strong>现实例证</strong>：Issue #5 把外部接口从弱类型 <code>Any</code> 升为强类型后，未同步迁移的 <code>bank-wealth-demo</code> 老手写区立刻触发本地 <code>SPEC-S3</code> 编译失败。</td>
</tr>
<tr>
<td><strong>M4 · 线上报错与真源隔着两层皮</strong></td>
<td>报错栈指着生成代码第 800 行，人不知道对应哪条业务规则</td>
<td><strong>中高危</strong></td>
<td>离线 <code>scalac</code>、<code>sbt stage</code> 与真 Play 运行时存在三层盲区差；运行时堆栈尚未原生回链到 <code>truth/*.ears</code> 规则行号。</td>
</tr>
<tr>
<td><strong>M5 · 框架绑太死 &amp; 模型吞噬护栏</strong></td>
<td>重度绑定单一旧栈（当年 EJB/CORBA），换栈成本极高</td>
<td><strong>战略风险</strong></td>
<td>66+ 产出物中 <strong>78.8%</strong> 耦合在 Scala/Play/Akka/Monarch 契约上；同时 DeepMind（演讲 #16）已证实强模型正在迅速吞噬“过程微操型 Harness”。</td>
</tr>
</tbody>
</table>
</div>

<h3>5.1 破局出路：怎样吸干 MDD 的确定性红利，同时躲开它的历史泥潭？</h3>
<p>传统 MDD 失败的本质是<strong>“逼人类手写沉重模型去替代写全部代码”</strong>。在 AI 智能体时代，这套等式被彻底改写了——<code>co-arising 2.0</code> 真正的出路是沿着 <strong>“薄真源 + 分级刚性 + AI 起草 / 确定性掌权”</strong> 演进：</p>

<figure class="co-arch-fig">
<div class="arch-caption-head">FIGURE 04 · 走出 MDD 历史宿命：<code>co-arising 2.0</code> 六大破局出路与四根不可吞噬支柱</div>
<svg viewBox="0 0 920 462" width="100%" role="img" aria-label="对比传统重型 MDD 死胡同与 co-arising 2.0 薄真源、分级刚性、AI 起草与确定性四支柱破局架构">
  <defs>
    <marker id="f4-teal" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" class="arch-head-teal"/>
    </marker>
    <marker id="f4-amber" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" class="arch-head-amber"/>
    </marker>
  </defs>

  <rect x="14" y="14" width="892" height="110" rx="4" class="arch-band-amber"/>
  <text x="28" y="36" class="arch-t-band-amber">出路 1 · 分级刚性（按“变更痛苦度”用力，严禁全场景一刀切）</text>

  <rect x="28" y="48" width="424" height="62" rx="4" class="arch-card-teal"/>
  <text x="42" y="70" class="arch-t-title">Core 核心子域（资金 / 额度 / 清结算 / 批处理状态机）</text>
  <text x="42" y="92" class="arch-t-sub">满配 Spec-as-Source：YAML + EARS + Z3 + 编译 + 100% 变异</text>

  <rect x="468" y="48" width="424" height="62" rx="4" class="arch-card"/>
  <text x="482" y="70" class="arch-t-title">Supporting 支撑子域（普通 CRUD / 运营页 / 探索原型）</text>
  <text x="482" y="92" class="arch-t-sub">降级 Contract-Only：锁 API/Event 契约 + 黑盒数据，自由实现</text>

  <rect x="14" y="144" width="892" height="138" rx="4" class="arch-band"/>
  <text x="28" y="166" class="arch-t-band">出路 2–5 · 把 MDD 的累活交给 AI，把编译器的债务瘦下来</text>

  <rect x="28" y="180" width="206" height="88" rx="4" class="arch-card"/>
  <text x="131" y="202" text-anchor="middle" class="arch-t-title">AI 写草稿，人拍板</text>
  <text x="131" y="221" text-anchor="middle" class="arch-t-sub">LLM 起草/拆分真源</text>
  <text x="131" y="238" text-anchor="middle" class="arch-t-sub">人只审图谱、答二选一</text>
  <text x="131" y="256" text-anchor="middle" class="arch-t-teal">消除手写模型摩擦</text>

  <rect x="248" y="180" width="206" height="88" rx="4" class="arch-card"/>
  <text x="351" y="202" text-anchor="middle" class="arch-t-title">编译器去双轨减脂</text>
  <text x="351" y="221" text-anchor="middle" class="arch-t-sub">消灭 v1/v2 14 条暗道</text>
  <text x="351" y="238" text-anchor="middle" class="arch-t-sub">死锁内核与契约编译</text>
  <text x="351" y="256" text-anchor="middle" class="arch-t-teal">外围栈插件化薄骨架</text>

  <rect x="468" y="180" width="206" height="88" rx="4" class="arch-card"/>
  <text x="571" y="202" text-anchor="middle" class="arch-t-title">自动迁移 + EvoUndo</text>
  <text x="571" y="221" text-anchor="middle" class="arch-t-sub">migrate-cloze 升签名</text>
  <text x="571" y="238" text-anchor="middle" class="arch-t-sub">变更前状态见证与回滚</text>
  <text x="571" y="256" text-anchor="middle" class="arch-t-teal">根治老手写区升级痛</text>

  <rect x="688" y="180" width="204" height="88" rx="4" class="arch-card"/>
  <text x="790" y="202" text-anchor="middle" class="arch-t-title">Source-Map &amp; 证据包</text>
  <text x="790" y="221" text-anchor="middle" class="arch-t-sub">报错堆栈直指 EARS 行</text>
  <text x="790" y="238" text-anchor="middle" class="arch-t-sub">SQLite 零成本出 PR 包</text>
  <text x="790" y="256" text-anchor="middle" class="arch-t-teal">CLI 紧凑输出零管道税</text>

  <rect x="14" y="304" width="892" height="144" rx="4" class="arch-card-dark"/>
  <text x="30" y="328" class="arch-t-title-dark">出路 6 · 主动删减过程微操规则，死守“大模型永远吞噬不了的 4 根确定性支柱”</text>

  <rect x="30" y="344" width="204" height="86" rx="4" class="arch-pill-dark"/>
  <text x="132" y="366" text-anchor="middle" class="arch-t-title-dark">① 数学完备证明</text>
  <text x="132" y="387" text-anchor="middle" class="arch-t-sub-dark">Z3 / SMT 穷举输入空间</text>
  <text x="132" y="407" text-anchor="middle" class="arch-t-sub-dark">写码前抓冲突与死规则</text>

  <rect x="248" y="344" width="204" height="86" rx="4" class="arch-pill-dark"/>
  <text x="350" y="366" text-anchor="middle" class="arch-t-title-dark">② 零漂移核心编译</text>
  <text x="350" y="387" text-anchor="middle" class="arch-t-sub-dark">核心状态机、精确金融小数</text>
  <text x="350" y="407" text-anchor="middle" class="arch-t-sub-dark">与 Wire 契约 100% 可复现</text>

  <rect x="466" y="344" width="204" height="86" rx="4" class="arch-pill-dark"/>
  <text x="568" y="366" text-anchor="middle" class="arch-t-title-dark">③ 锁死独立预言机</text>
  <text x="568" y="387" text-anchor="middle" class="arch-t-sub-dark">SHA-256 锁定黑盒数据</text>
  <text x="568" y="407" text-anchor="middle" class="arch-t-sub-dark">+ 手写区变异测试防假绿</text>

  <rect x="684" y="344" width="206" height="86" rx="4" class="arch-pill-dark"/>
  <text x="787" y="366" text-anchor="middle" class="arch-t-title-dark">④ 真实恢复验证</text>
  <text x="787" y="387" text-anchor="middle" class="arch-t-sub-dark">实库重启续跑 + EvoUndo</text>
  <text x="787" y="407" text-anchor="middle" class="arch-t-sub-dark">+ 多节点分布式故障仿真</text>

  <line x1="460" y1="124" x2="460" y2="141" class="arch-edge-amber" marker-end="url(#f4-amber)"/>
  <line x1="460" y1="282" x2="460" y2="301" class="arch-edge-teal" marker-end="url(#f4-teal)"/>
</svg>
<figcaption>图 4：co-arising 2.0 避免重演重型 MDD 历史悲剧的六大战略出路。关键在于承认边界：不把 EARS 扩张成第二门通用编程语言，只守住概率模型在数学本质上永远无法替代的四根确定性支柱。</figcaption>
</figure>
</section>

<section class="sec" id="inventory-and-roadmap">
<h2>六、我们的真实家底与 30 / 60 / 90 天补齐路线图</h2>
<p><em>口径说明：</em>站内稍早发布的 <a href="/zh/articles/executive-software-quality-control-20261201/">投资与管理层视角的确定性工程评估</a> 采样自 <code>appssv-v2@2a9d100</code>（88.9% 生成率 / 1,001 用例 / 94 公理）；本文盘点同步至随后合入垂直特性切片与外围适配器控制面（Issues #5–#8）的 <strong><code>appssv-v2@ce44a31</code></strong> 与并行六级 CI 主干 <strong><code>metarch-truthsrc@40964ea</code></strong>：<code>scorecard-v2</code> 录得 <strong>88.31% 生成率（7.07× 杠杆）、9.47% 生产手写面、1,028 条 CI 全量测试 0 失败、8/8 聚合 100% 公理覆盖（80 条不变式公理 + 10 条 Deadlines）、HW Scoverage 87.48% 语句 / 78.28% 分支、领域与手写双变异 100%</strong>，且 <code>metarch-truthsrc</code> PR 并行六级 CI 已提速至 <strong>5m50s 全绿</strong>。</p>

<p>在已交付实证之外，以下 <strong>10 项真实缺口（G1–G10）</strong> 属于下一步拟议演进清单，按 30 / 60 / 90 天分阶段封口：</p>

<div class="article-table">
<table>
<thead>
<tr>
<th>阶段</th>
<th>缺口编号与核心议题</th>
<th>现状痛点（大白话）</th>
<th>可验收的工程交付物</th>
</tr>
</thead>
<tbody>
<tr>
<td><strong>30 天<br/>(P0 封口)</strong></td>
<td><strong>G1 · 业务仓远端 CI 治理闭环</strong></td>
<td><code>appssv-v2</code> 远端 GitHub Actions 目前只跑了 Scala 测试和 Docker E2E，防篡改锁、对手方漂移和变异测试只在本地跑，万一有人跳过本地直接推 PR 会漏检。</td>
<td>在业务仓 CI 新增 <code>truthsrc-governance</code> 作业，强制运行 <code>check-v2 --strict</code>、<code>mock-externs-v2 --check</code>、<code>scorecard-v2</code> 与手写区变异门禁（并做故意改松断言的负向证伪）。</td>
</tr>
<tr>
<td><strong>30 天<br/>(P0 封口)</strong></td>
<td><strong>G2 · 统一语言词典与禁用词门禁</strong></td>
<td>还没把“公司里某个词到底什么意思、哪些模糊别名禁止使用”做成一等公民校验，切片多了容易语义串味。</td>
<td>在 Ring 0 支持 <code>glossary.yaml</code>，编译期扫描 EARS / YAML / 签收文档，命中同义混用或禁用词直接报错拦截。</td>
</tr>
<tr>
<td><strong>30 天<br/>(速赢减脂)</strong></td>
<td><strong>G10 · Skill 瘦身、零管道税 CLI 与 PR 证据包</strong></td>
<td>规则文件存在冗余套话；CLI 输出偏长容易诱发 Agent 接管道吞掉报错退出码。</td>
<td>按 FactScore 思路裁剪 <code>SKILL.md</code> 体积 ≥30%；为 <code>truthsrc</code> CLI 增加紧凑 JSON 模式；用 <code>knowledge.sqlite</code> 零 LLM 成本导出结构化 PR 证据包。</td>
</tr>
<tr>
<td><strong>60 天<br/>(P1 契约与真运行)</strong></td>
<td><strong>G3 · 双向 CDC 契约与跨 BC 演化门禁</strong></td>
<td>目前守住了事件 Proto 兼容和出站对手方 Fixture，但缺入站 OpenAPI / 异步事件 AsyncAPI 的双向消费者驱动契约校验。</td>
<td>编译器自动从 <code>canonical-v2.json</code> 导出 OpenAPI/AsyncAPI 契约并提供跨上下文回放校验器，打通“入站 + 出站 + 异步事件”全契约闭环。</td>
</tr>
<tr>
<td><strong>60 天<br/>(P1 契约与真运行)</strong></td>
<td><strong>G4 · 批处理进程外 Play + 真 SFTP 实库 E2E</strong></td>
<td>实库 Docker 脚本里 4 条批处理目前停掉 Play 用进程内 Spec 跑，Mock 还是脚本里临写的 Python，也缺真 SFTP 容器。</td>
<td>用 <code>mock-externs-v2 --serve</code> 替换手写 Python Mock，加入真实轻量 SFTP 容器，验证至少一条批处理经真 Play 进程触发与 SFTP 文件回执全闭环。</td>
</tr>
<tr>
<td><strong>60 天<br/>(P1 MDD 减磨)</strong></td>
<td><strong>G6 · 老仓同步迁移与 Brownfield 债务棘轮</strong></td>
<td>编译器一升级端口签名，老仓（如 <code>bank-wealth-demo</code>）手写区容易编译不过；十年老单体一次开满门禁会报几千错。</td>
<td>同步升级 <code>bank-wealth-demo</code> 适配强类型 <code>ExternPorts</code>；推出 <code>truthsrc migrate-cloze</code> 与 <code>check-v2 --baseline</code>（冻结历史旧债，强制新 PR 零新增违例）。</td>
</tr>
<tr>
<td><strong>90 天<br/>(P1/P2 前沿深化)</strong></td>
<td><strong>G5 &amp; G9 · 多节点分布式仿真与 EvoUndo 恢复门禁</strong></td>
<td>当前仿真停留在单聚合状态机；高危 Agent 变更和编译器升级还缺“先存见证 → 实测回滚”的自动化恢复准入。</td>
<td>扩展 <code>stateful-trace-fuzz-v2</code> 支持多聚合事件乱序/超时/重放；为高危变更引入变更前状态见证与独立恢复验证门禁；补齐性能基线与安全 SAST 扫描。</td>
</tr>
<tr>
<td><strong>90 天<br/>(P2 体验与架构)</strong></td>
<td><strong>G7 &amp; G8 · 纯数据验收表、Source-Map 与编译器去双轨</strong></td>
<td>业务方看 Scala 测试代码仍有门槛；线上堆栈直达 EARS 行号未打通；支撑子域需要更轻的接入模式。</td>
<td>在 <code>signoff/atlas.html</code> 渲染非技术人员可直审的纯数据案例表与反向业务质询；落地 <code>Truth Source-Map</code>、<code>Contract-Only</code> 轻模式，推进编译器去 v1/v2 双轨并建立各环拦截率与 Token ROI 看板。</td>
</tr>
</tbody>
</table>
</div>
</section>

<section class="sources-sec" id="sources">
<h2>参考来源与延伸阅读</h2>
<ul class="clean">
<li><strong>Toby Clemson &amp; Martin Fowler</strong> — <a href="https://martinfowler.com/articles/microservice-testing/" target="_blank" rel="noopener noreferrer">Testing Strategies in a Microservice Architecture</a>（经典微服务五层测试策略：Unit / Integration / Component / Contract / End-to-End）。</li>
<li><strong>Martin Fowler</strong> — <a href="https://martinfowler.com/bliki/GeneratedGlossary.html" target="_blank" rel="noopener noreferrer">Generated Glossary</a> (2026-11)、<a href="https://martinfowler.com/tags/generative%20AI.html" target="_blank" rel="noopener noreferrer">Agentic Engineering / Interrogatory LLM / Future Of Software Development</a> (2026，Deer Valley / Engelberg 敏捷 25 周年峰会总结) 及经典 MDA/MDSD 反思文献。</li>
<li><strong>Birgitta Böckeler</strong> — <a href="https://martinfowler.com/articles/exploring-gen-ai/sdd-3-tools.html" target="_blank" rel="noopener noreferrer">Understanding Spec-Driven-Development: Kiro, spec-kit, and Tessl</a> (2025-10)、<a href="https://martinfowler.com/articles/harness-engineering.html" target="_blank" rel="noopener noreferrer">Harness engineering for coding agent users</a> (2026-04)、<a href="https://martinfowler.com/articles/exploring-gen-ai/" target="_blank" rel="noopener noreferrer">TDD inside the agent loop &amp; Exploring Gen AI 系列</a> (2026)。</li>
<li><strong>Kief Morris / Matteo Vaccari / Naresh Jain / Giles Edwards-Alexander</strong> — <a href="https://martinfowler.com/articles/exploring-gen-ai/harnesses-worth-the-cost.html" target="_blank" rel="noopener noreferrer">Are Harnesses Worth the Cost?</a> (2026-10-13)、<em>Humans and Agents in Software Engineering Loops</em> (2026-03-04)、<em>Tests as data</em> (2026-11-11)、<em>The Economic Benefit of Refactoring</em> (2026-07-30)；<strong>Unmesh Joshi &amp; Martin Fowler / Rahul Garg</strong> — <em>What Is Code?</em>、<em>DSLs Enable Reliable Use of LLMs</em>、<em>Context Anchoring</em>、<em>The Orchestrator's Tax</em> (2026)，均发表于 <a href="https://martinfowler.com/" target="_blank" rel="noopener noreferrer">martinfowler.com</a>。</li>
<li><strong>AWS Kiro &amp; AI Engineer CODE 2026 一手演讲</strong> — <a href="https://kiro.dev/blog/deep-spec-analysis/" target="_blank" rel="noopener noreferrer">AWS Kiro Requirements Analysis &amp; Deep Spec Analysis</a> (2026-05)、<a href="https://ai.engineer/code/2026/talks/online-aws-specification-analyzer" target="_blank" rel="noopener noreferrer">AWS: Specs have bugs too</a>、<a href="https://ai.engineer/code/2026/talks/dexter-horthy" target="_blank" rel="noopener noreferrer">Dexter Horthy: A software factory needs pressure in both directions</a>、<a href="https://slopmanifesto.com/" target="_blank" rel="noopener noreferrer">Anti-Slop Manifesto</a> 与 <a href="https://ai.engineer/code/2026/talks" target="_blank" rel="noopener noreferrer">AI Engineer CODE 2026 Talks Index</a>。</li>
<li><strong>开源代码与实证仓库</strong> — <a href="https://github.com/co-arising/metarch-truthsrc" target="_blank" rel="noopener noreferrer">co-arising/metarch-truthsrc</a>（基线 <code>40964ea</code>）与 <a href="https://github.com/co-arising/appssv-v2" target="_blank" rel="noopener noreferrer">co-arising/appssv-v2</a>（基线 <code>ce44a31</code>）。</li>
<li><strong>本站关联深度报告</strong>：<a href="/zh/articles/ai-engineer-code-2026-50-talks-20261119/">AI Engineer CODE 2026 全部 50 场演讲相关性排序与全景拆解</a> · <a href="/zh/articles/executive-software-quality-control-20261201/">从测试策略到软件质量控制：投资与管理层视角的确定性工程评估</a> · <a href="/zh/articles/metarch-truthsrc-artifact-bug-taxonomy-20261128/">66 个产出物与 79 个真缺陷：分层解剖与演进复盘</a> · <a href="/zh/articles/metarch-truthsrc-architecture-minefield-map-20261127/">metarch-truthsrc 战略架构地图与地下暗道排雷手册</a> · <a href="/zh/articles/play-cqrs-artifact-type-map-20261127/">Play CQRS Artifact Type 架构地图</a> · <a href="/zh/articles/dexter-horthy-12-factor-factories-anti-slop-20261129/">Dexter Horthy 双向压力与反 AI Slop 12 条军规</a>。</li>
</ul>
</section>

</div>
