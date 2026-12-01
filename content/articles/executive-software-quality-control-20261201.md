# 从测试策略到软件质量控制：投资与管理层视角的确定性工程评估

站在投资人与管理层视角，衡量工程体系的价值不是单测条数，而是业务预期能否被无损交付、AI 产出是否受控、架构是否免于腐化、研发边际成本是否随迭代递减。本文基于 `appssv-v2`（基线 `f259626`）与 `metarch-truthsrc`（基线 `f90fc1a`）截至 2026-11-30 的实测数据，把技术细节翻译为六个可审计的经营控制维度，并坦诚披露规模化扩产前必须关闭的治理敞口。

<div class="co-report co-taxonomy">

<div class="verdict">
<p><strong>核心判断：</strong>传统研发管理最大的痛点在于“不可承保”——业务签了需求文档却无法证明代码忠实执行，引入 AI 编程后初期提速却在多轮迭代中积累坏味道（AI Slop），将隐性审查与返工成本转嫁给核心团队。<code>metarch-truthsrc</code> 与 <code>appssv-v2</code> 验证了一种不同的资本结构：将业务规则、状态机公理与协议契约前置为机器可求解的单一真源，把 <strong>90.0%</strong> 的生产与验证代码交给确定性编译器产出并加盖防篡改锁，将人工与 AI 的自由发挥严格压缩在不到 <strong>10%</strong> 的受控隔离区内。</p>
<p><strong>尽调结论：</strong>该体系已实测跑出 <strong>11.0×</strong> 的确定性代码杠杆（3,644 行受审业务真源编译出 40,059 行生产与锁定测试代码），证明了低成本、低耦合、可审计的工程可行性；但当前 CI 工作流因 <code>testOnly</code> 过滤仅运行了 <strong>227 / 969</strong> 条既有测试（23.4%），放量扩张前必须优先以小时级成本打通全量门禁。</p>
</div>

<section class="hero-strip" id="co-metrics" aria-label="核心实证指标">
<div>
<div class="metric-val accent">11.0×</div>
<div class="metric-label">确定性代码杠杆：3,644 行业务真源编译产出 40,059 行生产与锁定验证代码</div>
</div>
<div>
<div class="metric-val">90.0%</div>
<div class="metric-label">全库 44,492 行治理代码中由编译器确定性生成、天然免疫 AI Slop 的占比</div>
</div>
<div>
<div class="metric-val accent">9.7%</div>
<div class="metric-label">生产代码手写风险暴露面（23,173 行生产 Scala 中仅 2,237 行 / 38 文件）</div>
</div>
<div>
<div class="metric-val accent2">23.4%</div>
<div class="metric-label">当前 CI 实际放行检验率（227 / 969 用例）——最紧迫且最低成本的治理敞口</div>
</div>
</section>

<section class="sec" id="slop-economics">
<h2>研发成本与无 Slop 控制：把 AI 幻觉关进 10% 的受控隔离区</h2>
<p>AI 时代软件工程的核心经济学矛盾是<strong>“代码生成成本趋近于零，但人类理解与验错成本恒定”</strong>。在 <a href="/zh/articles/dexter-horthy-12-factor-factories-anti-slop-20261129/">Dexter Horthy 的双向压力模型与 Slopcode Bench 实证</a>中，无人值守的前沿模型在多阶段演进代码库上严格通过率仅 15%–16.3%——一旦放任模型在数百个文件里自由编辑，代码库会在 3 到 5 个迭代周期内迅速熵增，技术债吞噬全部提效红利。</p>
<p>在 <code>appssv-v2</code> 的物理四象限隔离结构中，研发团队只需维护 <strong>15 个真源文件（3,644 行）</strong>和 <strong>38 个受管手写文件（2,237 行）</strong>，即可稳定驱动 8 个聚合、59 个命令、85 个事件、14 个读模型与 4 条 Monarch 持久化批处理流水线。其余 492 个生产骨架文件（20,936 行）与 94 个锁定规格测试文件（19,123 行、959 条用例）全部由编译器确定性输出并受 SHA-256 指纹锁保护——AI 既无法篡改测试来“骗过”验收，也无法把领域逻辑污染到框架基础设施层。</p>

<figure class="chart-fig">
<div class="fig-title">每 1 行受审真源撬动 11 行确定性代码，将人工与 AI 风险面压缩至 10%</div>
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
<text x="172" y="106" text-anchor="end" font-size="12" class="chart-mono chart-tick" fill="#686052">truth/ (15 文件)</text>
<rect x="185" y="70" width="64" height="36" fill="#795108"/>
<text x="259" y="93" font-size="14" font-weight="600" class="chart-mono" fill="#795108">3,644 行（需求唯一事实源）</text>

<text x="172" y="168" text-anchor="end" font-size="14" font-weight="600" class="chart-label" fill="#1c1913">生产 Scala 代码</text>
<text x="172" y="186" text-anchor="end" font-size="12" class="chart-mono chart-tick" fill="#686052">530 文件 · 90.3% 生成</text>
<rect x="185" y="150" width="368" height="36" fill="#1e5f54"/>
<rect x="553" y="150" width="39" height="36" fill="#b3371c"/>
<text x="369" y="173" text-anchor="middle" font-size="13" font-weight="600" fill="#ffffff">20,936</text>
<text x="602" y="173" font-size="13" font-weight="600" class="chart-mono" fill="#b3371c">+2,237</text>

<text x="172" y="248" text-anchor="end" font-size="14" font-weight="600" class="chart-label" fill="#1c1913">验证与 E2E 代码</text>
<text x="172" y="266" text-anchor="end" font-size="12" class="chart-mono chart-tick" fill="#686052">102 文件 · 89.7% 锁定</text>
<rect x="185" y="230" width="337" height="36" fill="#1e5f54"/>
<rect x="522" y="230" width="39" height="36" fill="#b3371c"/>
<text x="353" y="253" text-anchor="middle" font-size="13" font-weight="600" fill="#ffffff">19,123</text>
<text x="571" y="253" font-size="13" font-weight="600" class="chart-mono" fill="#b3371c">+2,196</text>

<line x1="185" y1="290" x2="625" y2="290" class="chart-axis" stroke="#1c1913" stroke-width="1.2"/>
<text x="185" y="312" text-anchor="middle" font-size="13" class="chart-mono chart-tick" fill="#686052">0</text>
<text x="295" y="312" text-anchor="middle" font-size="13" class="chart-mono chart-tick" fill="#686052">6,250</text>
<text x="405" y="312" text-anchor="middle" font-size="13" class="chart-mono chart-tick" fill="#686052">12,500</text>
<text x="515" y="312" text-anchor="middle" font-size="13" class="chart-mono chart-tick" fill="#686052">18,750</text>
<text x="625" y="312" text-anchor="middle" font-size="13" class="chart-mono chart-tick" fill="#686052">25,000</text>
<text x="405" y="338" text-anchor="middle" font-size="13" class="chart-mono chart-tick" fill="#686052">代码行数（LOC）</text>
</svg>
<figcaption>数据来源：2026-11-30 对 appssv-v2（基线 f259626）各目录实测统计。验证代码含 generated-tests/scala（19,123 行）、handwritten/test（1,683 行）与 local-e2e（513 行）。</figcaption>
</figure>
</section>

<section class="sec" id="executive-scorecard">
<h2>管理层六维质量控制记分卡：已兑现能力与真实敞口对照</h2>
<p>向董事会或投资委员会汇报软件质量，必须将工程细节翻译成六个可审计的经营控制维度：功能是否准确对齐业务预期、代码是否无 Slop、架构是否剔除不合理耦合、研发成本与周期是否具规模优势，以及质量结果是否充分可期。</p>

<div class="article-table">
<table>
<thead>
<tr>
<th>控制维度</th>
<th>核心控制机制</th>
<th>当前实测证据（appssv-v2）</th>
<th>投资与管理层敞口</th>
</tr>
</thead>
<tbody>
<tr>
<td><strong>功能准确交付</strong></td>
<td>EARS 规约 → Z3 形式化见证 → 自动签收文档与锁定规格测试，消除“需求口头传话”。</td>
<td>71 项行为、345 条业务规则、79 条聚合公理、163 份签收文档一一对应。</td>
<td><strong>中</strong>：<code>PreBatchExecution</code>（35 规则）与 <code>TotalQuota</code>（7 规则）为 0 公理，缺少不变量约束；业务尚未声明 <code>deadlines</code>。</td>
</tr>
<tr>
<td><strong>代码无 Slop</strong></td>
<td>确定性编译替代手写样板；四象限目录隔离；SHA-256 锁定测试防 AI 篡改断言。</td>
<td>90.0% 代码确定性生成；165 份验证产物受哈希锁定；<code>lint:arch</code> 633 文件 0 违例。</td>
<td><strong>低</strong>：38 个手写文件（2,237 行）边界清晰，但缺少面向手写区的持续变异测试防“假通过”。</td>
</tr>
<tr>
<td><strong>架构清晰解耦</strong></td>
<td>洋葱架构硬门禁隔离领域层、编排层与 Play / Monarch / SQL 基础设施层。</td>
<td>527 个受管 Scala 文件按 D1/S1/S2 清晰分层；6 个外部 HTTP/SFTP 连接器独立封装。</td>
<td><strong>低</strong>：边界已物理切断；但 5 个协议 / 外部契约 TCK（101 条用例）尚未接入 CI 自动回归。</td>
</tr>
<tr>
<td><strong>研发成本低</strong></td>
<td>编译器一次投入，跨项目摊销（<code>appssv-v2</code> / <code>bankwealth</code> 同源复用）；手写占比压至 9.7%。</td>
<td>1 行真源撬动 11.0 行生产与测试代码；手写胶水集中在 17 个读模型与 12 个 StoryImpl。</td>
<td><strong>可控</strong>：前期编译器研发属一次性资本支出（CapEx），随着业务切片和下游项目增加，单切片成本快速摊薄。</td>
</tr>
<tr>
<td><strong>研发耗时低</strong></td>
<td>真源变更即重新编译并同步生成配套测试，压缩联调、写单测与回归返工时间。</td>
<td><code>metarch-truthsrc</code> 过去 4 天完成 61 次演进提交，快速打通 Monarch 持久执行与协议 TCK。</td>
<td><strong>中</strong>：真数据库 Docker 冒烟仅覆盖 <code>SalaryPlan</code>，4 条批处理流水线的全链路实库回归仍偏手工触发。</td>
</tr>
<tr>
<td><strong>质量可预期</strong></td>
<td>静态门禁 + 形式化求解 + 崩溃恢复 TCK + 实库 E2E 构成多层纵深防线。</td>
<td>总资产 99 个测试文件 / 969 条用例，测试与生产代码比达 0.92×。</td>
<td><strong>高</strong>：CI 仅运行 227 / 969 条用例（23.4%），742 条被跳过；且缺少 Scoverage 与 <code>mutation-gate</code> 量化仪表盘。</td>
</tr>
</tbody>
</table>
</div>
</section>

<section class="sec" id="unit-economics">
<h2>单位经济学：为什么“重编译、轻手写”决定长期估值与扩张弹性</h2>
<p>从投资视角评估一个技术平台，最关键的问题不是“第一个 Demo 跑得有多快”，而是<strong>“当业务扩张到第 10 个核心模块、第 3 个产品线时，研发组织是否会被维护成本拖垮”</strong>。</p>
<p>传统 AI 辅助开发在切片 1 看起来极省钱，但因为每新增一个功能都会引入新的隐性耦合与测试债，第 4 到第 10 个切片的人工审查、回归定位和架构重构成本会呈非线性攀升。相反，真源编译体系把主要成本前置在编译器与领域模型建设期（一次性固定投入），一旦越过盈亏平衡点，后续每个业务切片的边际成本被锁死在“真源建模 + 10% 隔离胶水”，质量与交付周期不会随系统规模扩大而失控。</p>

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
<text x="618" y="154" text-anchor="end" font-size="14" font-weight="600" fill="#1e5f54">真源编译控制面（10% 隔离区平坦演进）</text>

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
<figcaption>说明：示意经济学模型（非财务审计报表）。曲线形态基于 Slopcode Bench 关于无人值守 AI 多阶段代码库劣化规律，以及 appssv-v2 实测 11.0× 编译杠杆与 9.7% 手写隔离面推导。</figcaption>
</figure>
</section>

<section class="sec" id="structural-governance">
<h2>防资产贬值：用三道架构硬约束把可维护性从“人治”变成“法治”</h2>
<p>软件资产最隐蔽的贬值方式不是偶发宕机，而是<strong>核心人员离职后无人敢改代码</strong>。这套控制体系通过三道不可绕过的结构约束，确保研发资产长期保值：</p>
<ul>
<li><strong>预期对齐前置化（需求即合同）：</strong>业务规则不再散落在会议纪要或个人脑中，而是固化在 15 个真源文件与 163 份签收文档里；任何规则冲突在编译期由 Z3 求解器直接暴露，避免上线后才发现业务口径分歧。</li>
<li><strong>耦合剔除机械化（边界不可逾越）：</strong>领域逻辑、Monarch 持久化编排、Play HTTP 协议与外部 SFTP/API 适配器在编译期物理隔离；不合理的跨层依赖直接触发架构门禁失败，拒绝带病合入。</li>
<li><strong>AI 产出可审计化（防自我作弊）：</strong>生成侧与验收侧彻底解耦，959 条规格测试受 SHA-256 指纹锁定；无论是外包团队还是 AI Agent，都必须通过同一套客观、不可篡改的质量闸门才能交付。</li>
</ul>
</section>

<section class="sec" id="risk-underwriting">
<h2>尽调与风控视角：放量扩张前必须补齐的五项质量控制敞口</h2>
<p>站在投资尽调和 CTO 问责的立场，这套质量控制体系的底层架构已经成型，但目前仍存在明显的<strong>“有武器未通电”</strong>现象。最值得管理层关注的是：风险最高的那项敞口（CI 过滤掉 76.6% 的既有测试），关闭成本反而是最低的。</p>

<figure class="chart-fig">
<div class="fig-title">消除最大质量敞口无需大额投入：解锁全量 CI 门禁仅需小时级改动</div>
<svg viewBox="0 0 700 400" width="100%" role="img" aria-label="五项质量控制敞口的关闭成本与管理层风险敞口四象限图">
<rect x="100" y="46" width="270" height="137" fill="#f3ddd4" fill-opacity="0.55"/>
<rect x="370" y="46" width="270" height="137" fill="#ede8dc" fill-opacity="0.65"/>

<line x1="100" y1="320" x2="640" y2="320" class="chart-axis" stroke="#1c1913" stroke-width="1.2"/>
<line x1="100" y1="46" x2="100" y2="320" class="chart-axis" stroke="#1c1913" stroke-width="1.2"/>
<line x1="370" y1="46" x2="370" y2="320" stroke="#b9b09a" stroke-width="1" stroke-dasharray="4 4"/>
<line x1="100" y1="183" x2="640" y2="183" stroke="#b9b09a" stroke-width="1" stroke-dasharray="4 4"/>

<text x="114" y="68" font-size="13" font-weight="600" fill="#8f2a12">优先立即关闭（低成本 · 高回报）</text>
<text x="626" y="68" text-anchor="end" font-size="13" font-weight="600" fill="#4c463a">纳入下周期立项（高投入 · 高价值）</text>
<text x="114" y="306" font-size="12" class="chart-mono chart-tick" fill="#686052">顺手完善（低成本 · 中低风险）</text>
<text x="626" y="306" text-anchor="end" font-size="12" class="chart-mono chart-tick" fill="#686052">按需演进（高投入 · 长期能力）</text>

<circle cx="148" cy="94" r="9" fill="#b3371c"/>
<text x="164" y="92" font-size="14" font-weight="600" class="chart-label" fill="#1c1913">1. 放开 CI 全量测试</text>
<text x="164" y="109" font-size="12" class="chart-mono chart-tick" fill="#686052">解锁 742 条跳过用例与 5 个协议 TCK（约 0.5 人日）</text>

<circle cx="210" cy="144" r="8" fill="#b3371c"/>
<text x="226" y="142" font-size="14" font-weight="600" class="chart-label" fill="#1c1913">2. 补齐零公理聚合</text>
<text x="226" y="159" font-size="12" class="chart-mono chart-tick" fill="#686052">PreBatchExecution / TotalQuota 补不变量（约 1 人日）</text>

<circle cx="420" cy="112" r="8" fill="#795108"/>
<text x="436" y="110" font-size="14" font-weight="600" class="chart-label" fill="#1c1913">3. 接入变异与覆盖率门禁</text>
<text x="436" y="127" font-size="12" class="chart-mono chart-tick" fill="#686052">盯死 38 个手写文件质量，防“空断言”（约 2–3 人日）</text>

<circle cx="435" cy="162" r="8" fill="#795108"/>
<text x="451" y="160" font-size="14" font-weight="600" class="chart-label" fill="#1c1913">4. 批处理实库 Docker E2E</text>
<text x="451" y="177" font-size="12" class="chart-mono chart-tick" fill="#686052">4 条批处理纳入 CI 实库验证（约 3–5 人日）</text>

<circle cx="230" cy="236" r="7" fill="#1e5f54"/>
<text x="246" y="234" font-size="14" font-weight="600" class="chart-label" fill="#1c1913">5. 补齐超时规则与 GL-25</text>
<text x="246" y="251" font-size="12" class="chart-mono chart-tick" fill="#686052">业务真源启用 deadlines 与后置公理校验（约 1–2 人日）</text>

<text x="100" y="344" text-anchor="start" font-size="13" class="chart-mono chart-tick" fill="#686052">小时级 / 1 人日</text>
<text x="640" y="344" text-anchor="end" font-size="13" class="chart-mono chart-tick" fill="#686052">周级投入</text>
<text x="370" y="372" text-anchor="middle" font-size="13" class="chart-mono chart-tick" fill="#686052">关闭敞口所需工程投入</text>

<text x="86" y="316" text-anchor="end" font-size="13" class="chart-mono chart-tick" fill="#686052">低</text>
<text x="86" y="54" text-anchor="end" font-size="13" class="chart-mono chart-tick" fill="#686052">高</text>
<text x="34" y="183" text-anchor="middle" font-size="13" class="chart-mono chart-tick" fill="#686052" transform="rotate(-90 34 183)">交付确定性与线上事故风险敞口</text>
</svg>
<figcaption>数据依据：appssv-v2 CI 工作流（.github/workflows/ci.yml）、gap-ledger.md 未决项（GL-25 等）及聚合公理审计结果；人日区间为基于既有基础设施的工程估算。</figcaption>
</figure>
</section>

<section class="sec" id="boardroom-takeaway">
<div class="verdict-grid">
<div class="verdict-left">
<h2>给管理层的治理抓手</h2>
<p>不必深入代码细节，管理层只需在每个迭代发版前盯住四项硬指标，即可实现对研发质量与成本的穿透式掌控：<strong>生成占比不低于 85%</strong>（防止手写面反弹引入 Slop）、<strong>CI 有效执行率 100%</strong>（杜绝白名单跳过）、<strong>核心聚合公理覆盖率 100%</strong>（消除业务盲区），以及<strong>手写区变异杀死率达标</strong>（确保测试不是摆设）。</p>
</div>
<div class="verdict-right">
<h2>给投资人的估值叙事</h2>
<p>这套体系的真正护城河，不在于“用了 AI 写代码”，而在于<strong>建立了 AI 时代稀缺的工业级反向背压（Backpressure）</strong>。当竞品因为大量生成不可维护代码而陷入重构泥潭时，拥有真源编译器、形式化求解与防篡改门禁的团队，能以更少的人力、更短的交付周期和可审计的合规证据，持续复制高质量企业级软件。</p>
<blockquote>“在代码生成成本趋近于零的时代，决定软件公司利润率与估值的不再是写代码的速度，而是把业务预期确定性地转化为无 Slop、低耦合、可审计资产的质量控制能力。”</blockquote>
</div>
</div>
</section>
<section class="sources-sec" id="sources">
<h2>参考来源与实证基线</h2>
<ol>
<li><a href="https://github.com/co-arising/appssv-v2">co-arising/appssv-v2</a>（基线 <code>f259626</code>，2026-11-30）：四象限代码行数、99 个测试文件 / 969 条用例、CI <code>testOnly</code> 过滤范围与聚合公理实测来源。</li>
<li><a href="https://github.com/co-arising/metarch-truthsrc">co-arising/metarch-truthsrc</a>（基线 <code>f90fc1a</code>，2026-11-30）：v2.1 确定性编译器、Monarch 持久化桥接、协议 TCK 与 61 次演进提交实证来源。</li>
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
