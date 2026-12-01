# 从测试策略到软件质量控制：投资与管理层视角的确定性工程评估

站在投资人与管理层视角，衡量工程体系的价值不是单测条数，而是业务预期能否被无损交付、AI 产出是否受控、架构是否免于腐化、研发边际成本是否随迭代递减。本文以 `appssv-v2`（初评基线 `f259626` → 2026-12-01 闭环基线 `2a9d100`）与 `metarch-truthsrc`（初评基线 `f90fc1a` → 2026-12-01 闭环基线 `85c4e33`）的实测数据为依据，把技术细节翻译为六个可审计的经营控制维度，并完整记录五项尽调敞口（W1–W5）的关闭实况与 `truthsrc scorecard-v2` 四项管理层 KPI 的全绿验收结果。

<div class="co-report co-taxonomy">

<div class="verdict">
<p><strong>核心判断：</strong>传统研发管理最大的痛点在于“不可承保”——业务签了需求文档却无法证明代码忠实执行，引入 AI 编程后初期提速却在多轮迭代中积累坏味道（AI Slop），将隐性审查与返工成本转嫁给核心团队。<code>metarch-truthsrc</code> 与 <code>appssv-v2</code> 验证了一种不同的资本结构：将业务规则、状态机公理与协议契约前置为机器可求解的单一真源，把 <strong>88.9%</strong> 的治理代码（以及 <strong>90.6%</strong> 的生产 Scala 代码）交给确定性编译器产出并加盖防篡改锁，将人工与 AI 的自由发挥严格压缩在不到 <strong>10%</strong> 的受控隔离区内。</p>
<p><strong>2026-12-01 闭环进展：</strong>初评（<code>f259626</code>）曾如实披露五项放量前治理敞口，其中最紧迫的 CI 白名单限制导致仅运行 23.4%（227 / 969）用例。截至 <code>2a9d100</code> / <code>85c4e33</code>，全部五项敞口（W1–W5）已关闭并实测通过：CI 全量放行率提升至 <strong>100%</strong>（102 套件 / 1,001 用例，0 失败），核心聚合公理覆盖达到 <strong>100%</strong>（8/8 聚合、94 条公理、10 条带参业务 <code>deadlines</code> 与 GL-25 后态 SMT 校验），手写代码防线录得 <strong>87.05% 语句覆盖率</strong>与 <strong>100% 领域/手写双变异击杀率</strong>，且 Docker 真库 E2E 已覆盖全部 8 个聚合与 4 条 Monarch 持久化流水线——<code>truthsrc scorecard-v2</code> 四项管理层 KPI 全部 <strong>PASS</strong>。</p>
<p><strong>3D 交互全景（双视角）：</strong>想直观感受各平面间的真实神经血缘？可进入 <a href="/lotus/"><strong>宏观 6 瓣缘起莲华图谱（83 模块节点 · 业务切片聚光灯 · 4/4 KPI）↗</strong></a>，或深入 <a href="/lotus/micro/"><strong>微观真源之花（Three.js WebGL · 715 原子节点 · 830 条神经连线）↗</strong></a>。</p>
</div>

<section class="hero-strip" id="co-metrics" aria-label="核心实证指标">
<div>
<div class="metric-val accent">88.9%</div>
<div class="metric-label">全库 46,764 行治理代码中由编译器确定性生成、天然免疫 AI Slop 的占比（门禁 ≥ 85%）</div>
</div>
<div>
<div class="metric-val">9.43%</div>
<div class="metric-label">生产代码手写风险暴露面（24,124 行生产 Scala 中仅 2,275 行 / 38 文件；生成占比 90.6%）</div>
</div>
<div>
<div class="metric-val accent">100%</div>
<div class="metric-label">CI 全量放行检验率（102 套件 / 1,001 用例，0 失败；原 23.4% 白名单敞口已清零）</div>
</div>
<div>
<div class="metric-val accent">100%</div>
<div class="metric-label">核心聚合公理覆盖（8/8，10 条超时规则）与领域/手写双变异击杀率（手写语句覆盖 87.05%）</div>
</div>
</section>

<section class="sec" id="slop-economics">
<h2>研发成本与无 Slop 控制：把 AI 幻觉关进 10% 的受控隔离区</h2>
<p>AI 时代软件工程的核心经济学矛盾是<strong>“代码生成成本趋近于零，但人类理解与验错成本恒定”</strong>。在 <a href="/zh/articles/dexter-horthy-12-factor-factories-anti-slop-20261129/">Dexter Horthy 的双向压力模型与 Slopcode Bench 实证</a>中，无人值守的前沿模型在多阶段演进代码库上严格通过率仅 15%–16.3%——一旦放任模型在数百个文件里自由编辑，代码库会在 3 到 5 个迭代周期内迅速熵增，技术债吞噬全部提效红利。</p>
<p>在 <code>appssv-v2</code>（基线 <code>2a9d100</code>）的物理四象限隔离结构中，研发团队只需维护 <strong>86 个真源文件（5,992 行，含 15 份结构/契约 YAML 与 71 份 EARS 行为规约）</strong>和 <strong>38 个受管手写生产文件（2,275 行）</strong>，即可稳定驱动 8 个聚合、59 个命令、85 个事件、14 个读模型、5 个 Akka Typed 超时调度器与 4 条 Monarch 持久化批处理流水线。其余 497 个生产骨架文件（21,849 行）与 94 个锁定规格测试文件（19,726 行、986 条生成用例）全部由编译器确定性输出并受 SHA-256 指纹锁保护（6.94× 全真源编译杠杆，按 15 份结构 YAML 口径达 11.2×）——AI 既无法篡改测试来“骗过”验收，也无法把领域逻辑污染到框架基础设施层。</p>

<figure class="chart-fig">
<div class="fig-title">全库 88.9% 代码确定性编译生成，将生产手写与 AI 风险面锁死在 9.43%</div>
<svg viewBox="0 0 700 350" width="100%" role="img" aria-label="appssv-v2 真源输入与生产、验证代码行数构成对比图">
<line x1="185" y1="44" x2="185" y2="290" class="chart-axis" stroke="#1c1913" stroke-width="1.2"/>
<line x1="295" y1="44" x2="295" y2="290" class="chart-grid" stroke="#d8d1bf" stroke-width="1"/>
<line x1="405" y1="44" x2="405" y2="290" class="chart-grid" stroke="#d8d1bf" stroke-width="1"/>
<line x1="515" y1="44" x2="515" y2="290" class="chart-grid" stroke="#d8d1bf" stroke-width="1"/>
<line x1="625" y1="44" x2="625" y2="290" class="chart-grid" stroke="#d8d1bf" stroke-width="1"/>

<rect x="185" y="10" width="12" height="12" fill="#1e5f54"/>
<text x="203" y="21" font-size="13" class="chart-label" fill="#1c1913">编译器确定性生成（受 SHA-256 / 血缘锁管）</text>
<rect x="495" y="10" width="12" height="12" fill="#b3371c"/>
<text x="513" y="21" font-size="13" class="chart-label" fill="#1c1913">手写 / AI 隔离区</text>

<text x="172" y="88" text-anchor="end" font-size="14" font-weight="600" class="chart-label" fill="#1c1913">业务真源输入</text>
<text x="172" y="106" text-anchor="end" font-size="12" class="chart-mono chart-tick" fill="#686052">truth/ (86 文件)</text>
<rect x="185" y="70" width="94" height="36" fill="#795108"/>
<text x="289" y="93" font-size="14" font-weight="600" class="chart-mono" fill="#795108">5,992 行（15 YAML + 71 EARS）</text>

<text x="172" y="168" text-anchor="end" font-size="14" font-weight="600" class="chart-label" fill="#1c1913">生产 Scala 代码</text>
<text x="172" y="186" text-anchor="end" font-size="12" class="chart-mono chart-tick" fill="#686052">535 文件 · 90.6% 生成</text>
<rect x="185" y="150" width="343" height="36" fill="#1e5f54"/>
<rect x="528" y="150" width="36" height="36" fill="#b3371c"/>
<text x="356" y="173" text-anchor="middle" font-size="13" font-weight="600" fill="#ffffff">21,849</text>
<text x="572" y="173" font-size="13" font-weight="600" class="chart-mono" fill="#b3371c">+2,275</text>

<text x="172" y="248" text-anchor="end" font-size="14" font-weight="600" class="chart-label" fill="#1c1913">验证与 E2E 代码</text>
<text x="172" y="266" text-anchor="end" font-size="12" class="chart-mono chart-tick" fill="#686052">106 文件 · 87.1% 锁定</text>
<rect x="185" y="230" width="310" height="36" fill="#1e5f54"/>
<rect x="495" y="230" width="46" height="36" fill="#b3371c"/>
<text x="340" y="253" text-anchor="middle" font-size="13" font-weight="600" fill="#ffffff">19,726</text>
<text x="549" y="253" font-size="13" font-weight="600" class="chart-mono" fill="#b3371c">+2,914</text>

<line x1="185" y1="290" x2="625" y2="290" class="chart-axis" stroke="#1c1913" stroke-width="1.2"/>
<text x="185" y="312" text-anchor="middle" font-size="13" class="chart-mono chart-tick" fill="#686052">0</text>
<text x="295" y="312" text-anchor="middle" font-size="13" class="chart-mono chart-tick" fill="#686052">7,000</text>
<text x="405" y="312" text-anchor="middle" font-size="13" class="chart-mono chart-tick" fill="#686052">14,000</text>
<text x="515" y="312" text-anchor="middle" font-size="13" class="chart-mono chart-tick" fill="#686052">21,000</text>
<text x="625" y="312" text-anchor="middle" font-size="13" class="chart-mono chart-tick" fill="#686052">28,000</text>
<text x="405" y="338" text-anchor="middle" font-size="13" class="chart-mono chart-tick" fill="#686052">代码行数（LOC）</text>
</svg>
<figcaption>数据来源：2026-12-01 对 appssv-v2（基线 2a9d100）运行 <code>truthsrc scorecard-v2</code> 实测统计（Canonical SHA-256 <code>467b51056b1e</code>）。验证代码含 generated-tests/scala（19,726 行）、handwritten/test（2,352 行）与 local-e2e（562 行）。</figcaption>
</figure>
</section>

<section class="sec" id="executive-scorecard">
<h2>管理层六维质量控制记分卡：已兑现能力与闭环状态对照</h2>
<p>向董事会或投资委员会汇报软件质量，必须将工程细节翻译成六个可审计的经营控制维度：功能是否准确对齐业务预期、代码是否无 Slop、架构是否剔除不合理耦合、研发成本与周期是否具规模优势，以及质量结果是否充分可期。下表同步了 2026-12-01 五项改进工作流（W1–W5）落地后的最新实测状态：</p>

<div class="article-table">
<table>
<thead>
<tr>
<th>控制维度</th>
<th>核心控制机制</th>
<th>最新实测证据（appssv-v2 @ 2a9d100）</th>
<th>闭环与剩余治理态势</th>
</tr>
</thead>
<tbody>
<tr>
<td><strong>功能准确交付</strong></td>
<td>EARS 规约 → Z3 形式化见证（含 GL-25 后态公理）→ 自动签收文档与锁定规格测试。</td>
<td>71 项行为、348 条业务规则、<strong>94 条公理</strong>（8/8 聚合全覆盖）、<strong>10 条带参 <code>deadlines</code></strong> 与 160 份签收产物一一对应。</td>
<td><strong>已闭环（W2/W3）</strong>：<code>PreBatchExecution</code>（11 公理）与 <code>TotalQuota</code>（4 公理）补齐不变量；5 个超时调度器经真实 Akka Timer 验证。</td>
</tr>
<tr>
<td><strong>代码无 Slop</strong></td>
<td>确定性编译替代手写样板；四象限目录隔离；SHA-256 锁定测试 + 手写层变异测试门禁。</td>
<td><strong>88.9%</strong> 治理代码确定性生成；165 份验证产物哈希锁定；领域变异 <strong>12/12 (100%)</strong>、手写变异 <strong>24/24 (100%)</strong>；工具链 637 文件 lint 0 违例。</td>
<td><strong>已闭环（W4）</strong>：手写变异门禁首轮运行即捕获 4 个空洞断言（83.33% → 100%），从工具链层根治 <code>SHALL succeed-empty</code> 弱断言。</td>
</tr>
<tr>
<td><strong>架构清晰解耦</strong></td>
<td>洋葱架构硬门禁隔离领域层、编排层与 Play / Monarch / SQL 基础设施层。</td>
<td><strong>535 / 535</strong> 受管文件覆盖审计 100%（0 诊断）；Onion 489/489、Testability 62/62 全过；5 个协议/外部契约 TCK 全部接入 CI。</td>
<td><strong>低（持续受控）</strong>：边界物理切断且全量回归已自动通电；外部接口契约随 CI 每次提交强制校验。</td>
</tr>
<tr>
<td><strong>研发成本低</strong></td>
<td>编译器一次投入，跨项目摊销（<code>appssv-v2</code> / <code>bankwealth</code> 同源复用）；生产手写占比压至 <strong>9.43%</strong>。</td>
<td>6.94× 全真源杠杆（11.2× 结构 YAML 杠杆）；手写胶水稳定锁定在 38 文件（17 个读模型 + 12 个 StoryImpl 等）。</td>
<td><strong>可控</strong>：编译器能力（GL-25、<code>deadlines.commandArgs</code>、手写变异门禁、<code>scorecard-v2</code>）一次沉淀即自动惠及全部下游仓库。</td>
</tr>
<tr>
<td><strong>研发耗时低</strong></td>
<td>真源变更即重新编译并同步生成配套测试；真库 Docker E2E 脚本一键拉起全栈回归。</td>
<td><code>run-docker-smoke.sh</code> 一键拉起 Play + MongoDB + PostgreSQL，<strong>CASE 1–6 + Stage 4 4 套实库套件（7/7 用例）全通</strong>。</td>
<td><strong>已闭环（W5）</strong>：真数据库 E2E 从单一 <code>SalaryPlan</code> 扩展至全部 8 聚合与 4 条 Monarch 流水线真实崩溃断点续传。</td>
</tr>
<tr>
<td><strong>质量可预期</strong></td>
<td>静态门禁 + Z3 形式化求解 + Scoverage + 双变异门禁 + 崩溃恢复 TCK + 实库 E2E + 四项 KPI 自动看板。</td>
<td>102 个测试套件 / <strong>1,001 条用例</strong>，CI 全量执行（0 失败）；Scoverage 手写层 <strong>87.05% 语句 / 78.17% 分支</strong>；<code>scorecard-v2</code> <strong>4/4 PASS</strong>。</td>
<td><strong>已闭环（W1/W4）</strong>：原 23.4% CI 白名单已彻底移除；仅需在具备 Docker 守护进程的 Runner 上定期触发 <code>run-docker-smoke.sh</code> 即可闭环真库回归。</td>
</tr>
</tbody>
</table>
</div>
</section>

<section class="sec" id="unit-economics">
<h2>单位经济学：为什么“重编译、轻手写”决定长期估值与扩张弹性</h2>
<p>从投资视角评估一个技术平台，最关键的问题不是“第一个 Demo 跑得有多快”，而是<strong>“当业务扩张到第 10 个核心模块、第 3 个产品线时，研发组织是否会被维护成本拖垮”</strong>。</p>
<p>传统 AI 辅助开发在切片 1 看起来极省钱，但因为每新增一个功能都会引入新的隐性耦合与测试债，第 4 到第 10 个切片的人工审查、回归定位和架构重构成本会呈非线性攀升。相反，真源编译体系把主要成本前置在编译器与领域模型建设期（一次性固定投入），一旦越过盈亏平衡点，后续每个业务切片的边际成本被锁死在“真源建模 + &lt;10% 隔离胶水”，质量与交付周期不会随系统规模扩大而失控。</p>

<figure class="chart-fig">
<div class="fig-title">一次性投入编译器后，多切片演进的边际研发与回归成本趋于平坦</div>
<svg viewBox="0 0 700 380" width="100%" role="img" aria-label="传统 AI 自由开发与真源编译工厂在多切片演进中的累计成本对比示意曲线">
<line x1="90" y1="300" x2="630" y2="300" class="chart-axis" stroke="#1c1913" stroke-width="1.2"/>
<line x1="90" y1="236" x2="630" y2="236" class="chart-grid" stroke="#d8d1bf" stroke-width="1"/>
<line x1="90" y1="173" x2="630" y2="173" class="chart-grid" stroke="#d8d1bf" stroke-width="1"/>
<line x1="90" y1="109" x2="630" y2="109" class="chart-grid" stroke="#d8d1bf" stroke-width="1"/>
<line x1="90" y1="46" x2="630" y2="46" class="chart-grid" stroke="#d8d1bf" stroke-width="1"/>

<line x1="270" y1="46" x2="270" y2="300" stroke="#b9b09a" stroke-width="1.5" stroke-dasharray="4 4"/>
<text x="278" y="64" font-size="13" font-weight="600" fill="#1e5f54">appssv-v2 现状（4 切片）</text>

<path d="M 90 272 Q 210 232, 270 194 T 450 108 T 630 48" fill="none" stroke="#b3371c" stroke-width="3"/>
<circle cx="90" cy="272" r="4.5" fill="#b3371c"/>
<circle cx="270" cy="194" r="4.5" fill="#b3371c"/>
<circle cx="630" cy="48" r="5" fill="#b3371c"/>
<text x="618" y="36" text-anchor="end" font-size="14" font-weight="600" fill="#8f2a12">传统 AI 自由开发（Slop 与回归债累积）</text>

<path d="M 90 196 L 270 174 L 630 130" fill="none" stroke="#1e5f54" stroke-width="3"/>
<circle cx="90" cy="196" r="4.5" fill="#1e5f54"/>
<circle cx="270" cy="174" r="4.5" fill="#1e5f54"/>
<circle cx="630" cy="130" r="5" fill="#1e5f54"/>
<text x="618" y="154" text-anchor="end" font-size="14" font-weight="600" fill="#1e5f54">真源编译控制面（&lt;10% 隔离区平坦演进）</text>

<circle cx="305" cy="170" r="6" fill="none" stroke="#795108" stroke-width="2"/>
<line x1="305" y1="178" x2="345" y2="218" stroke="#795108" stroke-width="1.2"/>
<text x="352" y="223" font-size="13" font-weight="600" fill="#795108">跨切片盈亏平衡点</text>
<text x="352" y="240" font-size="12" class="chart-mono chart-tick" fill="#686052">编译器投入在多切片 / 多项目复用中收回</text>

<text x="78" y="304" text-anchor="end" font-size="13" class="chart-mono chart-tick" fill="#686052">低</text>
<text x="78" y="177" text-anchor="end" font-size="13" class="chart-mono chart-tick" fill="#686052">中</text>
<text x="78" y="50" text-anchor="end" font-size="13" class="chart-mono chart-tick" fill="#686052">极高</text>
<text x="28" y="173" text-anchor="middle" font-size="13" class="chart-mono chart-tick" fill="#686052" transform="rotate(-90 28 173)">累计研发、审查与返工成本（示意曲线）</text>

<text x="90" y="324" text-anchor="middle" font-size="13" class="chart-mono chart-tick" fill="#686052">切片 1</text>
<text x="270" y="324" text-anchor="middle" font-size="13" font-weight="600" class="chart-mono" fill="#1c1913">切片 4</text>
<text x="450" y="324" text-anchor="middle" font-size="13" class="chart-mono chart-tick" fill="#686052">切片 7</text>
<text x="630" y="324" text-anchor="middle" font-size="13" class="chart-mono chart-tick" fill="#686052">切片 10+</text>
<text x="360" y="354" text-anchor="middle" font-size="13" class="chart-mono chart-tick" fill="#686052">业务复杂度与增量演进周期</text>
</svg>
<figcaption>说明：示意经济学模型（非财务审计报表）。曲线形态基于 Slopcode Bench 关于无人值守 AI 多阶段代码库劣化规律，以及 appssv-v2（2a9d100）实测 6.94× 全真源杠杆（11.2× 结构 YAML 杠杆）与 9.43% 生产手写隔离面推导。</figcaption>
</figure>
</section>

<section class="sec" id="structural-governance">
<h2>防资产贬值：用三道架构硬约束把可维护性从“人治”变成“法治”</h2>
<p>软件资产最隐蔽的贬值方式不是偶发宕机，而是<strong>核心人员离职后无人敢改代码</strong>。这套控制体系通过三道不可绕过的结构约束，确保研发资产长期保值：</p>
<ul>
<li><strong>预期对齐前置化（需求即合同）：</strong>业务规则不再散落在会议纪要或个人脑中，而是固化在 86 个真源文件、94 条不变量公理与 160 份签收产物里；任何前态与后态（GL-25）规则冲突在编译期由 Z3 求解器直接暴露，避免上线后才发现业务口径分歧。</li>
<li><strong>耦合剔除机械化（边界不可逾越）：</strong>领域逻辑、Monarch 持久化编排、Akka 超时调度、Play HTTP 协议与外部 SFTP/API 适配器在编译期物理隔离；535/535 覆盖审计与洋葱门禁自动拒绝带病合入。</li>
<li><strong>AI 产出可审计化（反向背压防自我作弊）：</strong>生成侧与验收侧彻底解耦，986 条规格测试受 SHA-256 指纹锁定，叠加手写层变异门禁与 Scoverage 手写拆分统计——在 2026-12-01 首次通电运行中，这两道新门禁当场截获了 2 处隐蔽真实缺陷：应用层 <code>SHALL succeed-empty</code> 规则的空洞断言（令 4 个边界变异体逃逸，修复后手写变异击杀率从 83.33% 升至 <strong>100%</strong>），以及 2 个手写快照提供者 0% 覆盖盲区（补测后手写语句覆盖率从 69.25% 跃升至 <strong>87.05%</strong>）。</li>
</ul>
</section>

<section class="sec" id="risk-underwriting">
<h2>尽调闭环实况：五项质量控制敞口全部关闭（5/5 已验证）</h2>
<p>初评报告（2026-11-30）曾指出体系虽有完备设计但存在明显的<strong>“有武器未通电”</strong>现象，并按关闭成本与风险回报绘出五项治理敞口。2026-12-01（<code>appssv-v2 @ 2a9d100</code> + <code>metarch-truthsrc @ 85c4e33</code>），全部五项敞口已逐一通电闭环，并由自动化命令 <code>truthsrc scorecard-v2</code> 沉淀为每次发布前不可绕过的四项硬门禁：</p>

<figure class="chart-fig">
<div class="fig-title">全部五项尽调敞口（W1–W5）已完成通电闭环并经实测验证</div>
<svg viewBox="0 0 700 400" width="100%" role="img" aria-label="五项质量控制敞口闭环状态四象限图（全部已关闭并验证）">
<rect x="100" y="46" width="270" height="137" fill="#dcece6" fill-opacity="0.55"/>
<rect x="370" y="46" width="270" height="137" fill="#e6efe9" fill-opacity="0.55"/>

<line x1="100" y1="320" x2="640" y2="320" class="chart-axis" stroke="#1c1913" stroke-width="1.2"/>
<line x1="100" y1="46" x2="100" y2="320" class="chart-axis" stroke="#1c1913" stroke-width="1.2"/>
<line x1="370" y1="46" x2="370" y2="320" stroke="#b9b09a" stroke-width="1" stroke-dasharray="4 4"/>
<line x1="100" y1="183" x2="640" y2="183" stroke="#b9b09a" stroke-width="1" stroke-dasharray="4 4"/>

<text x="114" y="68" font-size="13" font-weight="600" fill="#1e5f54">高优先级敞口（已全部关闭）</text>
<text x="626" y="68" text-anchor="end" font-size="13" font-weight="600" fill="#1e5f54">深度能力建设（已全部关闭）</text>
<text x="114" y="306" font-size="12" class="chart-mono chart-tick" fill="#686052">规范完善项（已关闭）</text>
<text x="626" y="306" text-anchor="end" font-size="12" class="chart-mono chart-tick" fill="#686052">长期演进区</text>

<circle cx="148" cy="94" r="9" fill="#1e5f54"/>
<text x="164" y="92" font-size="14" font-weight="600" class="chart-label" fill="#1c1913">W1. 放开 CI 全量测试 [已关闭]</text>
<text x="164" y="109" font-size="12" class="chart-mono chart-tick" fill="#1e5f54">23.4% → 100%（102 套件 / 1,001 用例，0 失败）</text>

<circle cx="205" cy="144" r="8" fill="#1e5f54"/>
<text x="221" y="142" font-size="14" font-weight="600" class="chart-label" fill="#1c1913">W2. 补齐零公理聚合 [已关闭]</text>
<text x="221" y="159" font-size="12" class="chart-mono chart-tick" fill="#1e5f54">8/8 聚合全覆盖（94 条公理，0 零公理聚合）</text>

<circle cx="408" cy="112" r="8" fill="#1e5f54"/>
<text x="424" y="110" font-size="14" font-weight="600" class="chart-label" fill="#1c1913">W4. 变异与覆盖率门禁 [已关闭]</text>
<text x="424" y="127" font-size="12" class="chart-mono chart-tick" fill="#1e5f54">手写覆盖 87.05% · 双变异 100% · scorecard-v2</text>

<circle cx="418" cy="162" r="8" fill="#1e5f54"/>
<text x="434" y="160" font-size="14" font-weight="600" class="chart-label" fill="#1c1913">W5. 全链路实库 Docker E2E [已关闭]</text>
<text x="434" y="177" font-size="12" class="chart-mono chart-tick" fill="#1e5f54">8 聚合 + 4 条 Monarch 续传（CASE 1–6 + 7/7）</text>

<circle cx="205" cy="236" r="8" fill="#1e5f54"/>
<text x="221" y="234" font-size="14" font-weight="600" class="chart-label" fill="#1c1913">W3. 超时规则与 GL-25 [已关闭]</text>
<text x="221" y="251" font-size="12" class="chart-mono chart-tick" fill="#1e5f54">10 条带参 deadlines + 后态 Z3 约束 + Timer 实测</text>

<text x="100" y="344" text-anchor="start" font-size="13" class="chart-mono chart-tick" fill="#686052">小时级 / 1 人日</text>
<text x="640" y="344" text-anchor="end" font-size="13" class="chart-mono chart-tick" fill="#686052">多日深度工程</text>
<text x="370" y="372" text-anchor="middle" font-size="13" class="chart-mono chart-tick" fill="#686052">关闭敞口实际工程复杂度</text>

<text x="86" y="316" text-anchor="end" font-size="13" class="chart-mono chart-tick" fill="#686052">低</text>
<text x="86" y="54" text-anchor="end" font-size="13" class="chart-mono chart-tick" fill="#686052">高</text>
<text x="34" y="183" text-anchor="middle" font-size="13" class="chart-mono chart-tick" fill="#686052" transform="rotate(-90 34 183)">原交付确定性与线上事故风险敞口</text>
</svg>
<figcaption>闭环依据：2026-12-01 在 appssv-v2（2a9d100）与 metarch-truthsrc（85c4e33）上执行全量 <code>verify-v2 --strict --mutation-gate --handwritten-mutation-gate</code>、<code>sbt coverage test</code>、<code>scorecard-v2</code> 及 <code>run-docker-smoke.sh</code> 实测通过。</figcaption>
</figure>

<h3>自动化四项管理层 KPI 验收表（<code>truthsrc scorecard-v2</code> 实测输出）</h3>
<div class="article-table">
<table>
<thead>
<tr>
<th>管理层 KPI</th>
<th>验收状态</th>
<th>2026-12-01 实测值（2a9d100）</th>
<th>放行门禁红线</th>
</tr>
</thead>
<tbody>
<tr>
<td><strong>1. 生成代码占比</strong></td>
<td><strong>PASS</strong></td>
<td><strong>88.9%</strong>（全真源杠杆 6.94×；生产手写占比 9.43%）</td>
<td><code>&gt;= 85%</code></td>
</tr>
<tr>
<td><strong>2. CI 有效执行率</strong></td>
<td><strong>PASS</strong></td>
<td>全量 <code>sbt test</code> = true，限制性 <code>testOnly</code> = false（JUnit 1,001 用例，0 失败）</td>
<td><code>100%</code>（禁止白名单）</td>
</tr>
<tr>
<td><strong>3. 核心聚合公理覆盖</strong></td>
<td><strong>PASS</strong></td>
<td><strong>100%</strong>（8/8 聚合，94 条公理，10 条带参 <code>deadlines</code>）</td>
<td><code>100%</code>（0 个零公理聚合）</td>
</tr>
<tr>
<td><strong>4. 手写代码防线指标</strong></td>
<td><strong>PASS</strong></td>
<td>Scoverage 手写层 <strong>87.05% 语句 / 78.17% 分支</strong> · 领域变异 <strong>100%</strong> · 手写变异 <strong>100%</strong></td>
<td>手写语句 <code>&gt;= 80%</code>，领域变异 <code>= 100%</code>，手写变异 <code>&gt;= 85%</code></td>
</tr>
</tbody>
</table>
</div>
</section>

<section class="sec" id="boardroom-takeaway">
<div class="verdict-grid">
<div class="verdict-left">
<h2>给管理层的治理抓手</h2>
<p>不必深入代码细节，管理层只需在每个迭代发版前检查一条命令生成的 <code>signoff/quality-scorecard.md</code>（<code>truthsrc scorecard-v2</code>），即可穿透式掌控研发质量与成本：<strong>生成占比 ≥ 85%</strong>（实测 88.9%）、<strong>CI 有效执行率 100%</strong>（实测 1,001 用例 0 失败）、<strong>核心聚合公理覆盖率 100%</strong>（实测 8/8），以及<strong>手写区覆盖率与变异击杀率双达标</strong>（实测 87.05% / 100%）。</p>
</div>
<div class="verdict-right">
<h2>给投资人的估值叙事</h2>
<p>这套体系的真正护城河，不在于“用了 AI 写代码”，而在于<strong>建立了 AI 时代稀缺且已通电运行的工业级反向背压（Backpressure）</strong>。当竞品因为大量生成不可维护代码而陷入重构泥潭时，拥有真源编译器、形式化求解、双变异门禁与自动化 KPI 看板的团队，能以更少的人力、更短的交付周期和可审计的合规证据，持续复制高质量企业级软件。</p>
<blockquote>“在代码生成成本趋近于零的时代，决定软件公司利润率与估值的不再是写代码的速度，而是把业务预期确定性地转化为无 Slop、低耦合、可审计资产的质量控制能力。”</blockquote>
</div>
</div>
</section>
<section class="sources-sec" id="sources">
<h2>参考来源与实证基线</h2>
<ol>
<li><a href="https://github.com/co-arising/appssv-v2">co-arising/appssv-v2</a>（初评基线 <code>f259626</code>，2026-11-30 → 闭环基线 <code>2a9d100</code>，2026-12-01）：四象限代码行数、102 测试套件 / 1,001 条用例、全量 CI 配置、8/8 聚合公理与 10 条 <code>deadlines</code>、<code>signoff/quality-scorecard.md</code> 及 Docker 真库 E2E 实测来源。</li>
<li><a href="https://github.com/co-arising/metarch-truthsrc">co-arising/metarch-truthsrc</a>（初评基线 <code>f90fc1a</code>，2026-11-30 → 闭环基线 <code>85c4e33</code>，2026-12-01）：v2.1 确定性编译器、GL-25 后态 Z3 见证、<code>deadlines[].commandArgs</code>、手写变异门禁、Scoverage 2.2.2 手写拆分与 <code>truthsrc scorecard-v2</code> 实现来源。</li>
<li><a href="https://ai.engineer/code/2026/talks/dexter-horthy">Dexter Horthy — A software factory needs pressure in both directions (AI Engineer CODE 2026)</a> 与 <a href="https://ai.engineer/talks/-NFMsM2y0Vk-12-rules-software-factory-that-doesnt-ship">12 Rules 完整分章文字稿</a>：双向压力模型与 Slopcode Bench 15%–16.3% 演进基准。</li>
<li><a href="https://slopmanifesto.com">Anti-Slop Manifesto (slopmanifesto.com)</a> 与 <a href="https://github.com/dmmulroy/anti-slop">Dylan Mulroy — anti-slop</a>：AI Slop 的不对称经济学与确定性静态背压规则。</li>
<li><a href="https://www.amazon.science/blog/how-we-built-cedar-with-automated-reasoning-and-differential-testing">Amazon Science — How we built Cedar with automated reasoning and differential testing</a>：形式化求解与差分验证在工业级策略引擎中的实践。</li>
<li><a href="https://nvlpubs.nist.gov/nistpubs/legacy/sp/nistspecialpublication800-142.pdf">NIST SP 800-142 — Practical Combinatorial Testing</a>：组合覆盖率与缺陷检出率的工程统计依据。</li>
<li><a href="https://www.semanticscholar.org/paper/Differential-Testing-for-Software-McKeeman/fc881e8d0432ea8e4dd5fda4979243cac5e4b9e3">McKeeman (1998) — Differential Testing for Software</a>：跨实现差分比对方法论。</li>
<li><a href="https://cs.hku.hk/~tse/Papers/2010s/hlmtCSUR.html">Chen et al. — Metamorphic Testing (ACM CSUR)</a>：无人工预言机（Oracle）场景下的蜕变等价性检验。</li>
<li><a href="https://people.inf.ethz.ch/suz/publications/emi.pdf">Le, Afshari &amp; Su (PLDI 2014) — Compiler Validation via Equivalence Modulo Inputs</a> 与 <a href="https://www.flux.utah.edu/paper/yang-pldi11/">Yang et al. (PLDI 2011) — Finding and Understanding Bugs in C Compilers</a>：编译器正确性验证框架。</li>
<li><a href="https://testsmt.github.io/papers/winterer-zhang-su-pldi20.pdf">Winterer, Zhang &amp; Su (PLDI 2020) — On the Unusual Effectiveness of Type-Aware Operator Mutations for Testing SMT Solvers</a>：SMT 求解器与形式化见证链的变异验证依据。</li>
</ol>
</section>

</div>
