# 软件工厂的双向压力与反 AI Slop 12 条军规：Dexter Horthy 演讲精解与 co-arising 79 坑实证对照

精解 Factory（原 HumanLayer CEO）Dexter Horthy 在 AI Engineer CODE 2026 的 S 级演讲《A software factory needs pressure in both directions》：完整拆解“12 要素软件工厂”全部 12 条规则、Slopcode Bench 实证数据与《反垃圾宣言（Anti-Slop Manifesto）》，并与我们在 `metarch-truthsrc` 排查出的 79 个真实缺陷逐项对照，厘清哪些问题已有直接解法、哪些实践值得立刻吸收（截至 2026-11-29）。

<div class="co-report co-taxonomy">

<div class="verdict">
<p><strong>核心判断：</strong>所谓“AI 软件工厂”并不是推翻 30 年软件工程的无人黑箱，而是把传统 SDLC 中“人写代码”这一步换成“Agent 写代码”后，必须同步加厚<strong>反向背压（Backpressure）</strong>。前沿模型擅长从零写一次性 Demo，但在持续增量演进的代码库（Slopcode Bench）上严格通过率仅 <strong>15%–16.3%</strong>。</p>
<p><strong>与 co-arising 79 坑实证的直接交汇：</strong>Dexter Horthy 的第 1、6、7、10、12 条规则几乎精准命中我们在 <code>metarch-truthsrc</code> 里踩出的四类头号病灶——<strong>配置即运行时错觉</strong>（必须靠真进程黑盒验证）、<strong>防御性静默降级偏好</strong>（必须靠确定性 Lint 规则而非 Prompt 祈祷）、<strong>跨阶段语义漂移</strong>（验证买不到现成黑盒，必须自建领域级 6 层背压）以及<strong>真 PRD 路演坑点的复利沉淀</strong>。</p>
</div>

<section class="hero-strip" id="co-metrics" aria-label="核心实证指标">
<div>
<div class="metric-val amber">15–16.3%</div>
<div class="metric-label">Slopcode Bench 多阶段代码演进严格得分（GPT-5.5 15% · Astra 16.3%）</div>
</div>
<div>
<div class="metric-val">30%</div>
<div class="metric-label">Pharos 研究统计的无审查直接合入 PR 占比（伴随事故率与单人 Bug 数齐升）</div>
</div>
<div>
<div class="metric-val teal">12 条</div>
<div class="metric-label">12-Factor Software Factory 军规：前向压力触发工作，反向背压倒逼自愈</div>
</div>
<div>
<div class="metric-val">79 个</div>
<div class="metric-label"><code>metarch-truthsrc</code> 全周期实证真缺陷——100% 验证“背压与人类判断不可外包”</div>
</div>
</section>

<section class="sec" id="bidirectional-pressure">
<h2>为什么“无人黑暗工厂”会量产 Slop：双向压力模型与 Slopcode Bench 警钟</h2>
<p>在 <a href="https://ai.engineer/code/2026/talks/dexter-horthy">AI Engineer CODE 2026 主舞台演讲</a>（<a href="https://www.youtube.com/watch?v=-NFMsM2y0Vk">完整版录像</a> / <a href="https://www.youtube.com/watch?v=y9JtCCZP2MQ&amp;t=29748s">直播回放 8:15:48</a>）中，Dexter Horthy 开宗明义地反驳了盲目追捧“无人值守黑暗软件工厂（Dark Factory）”的潮流。他指出，传统软件工程过去 30 年早就建好了工厂：需求进队列 → 编码与单测 → 提 PR → CI 静态检查与人工审查 → 灰度/Feature Flag 发布 → 线上监控告警回流。</p>
<p>引入 Coding Agent 只是把中间“人来编码”替换成“Agent 编码”。问题在于：<strong>编码耗时从几天压缩到几分钟后，审查与测试耗时并未同步下降</strong>。如果只加大<strong>前向压力（Forward Pressure）</strong>——把所有需求、工单和凌晨三点的生产告警都自动灌给 Agent 疯狂提 PR——却不建设同等强度的<strong>反向背压（Backpressure）</strong>，工厂产出的不是更快的软件，而是把团队审查带宽彻底压垮的垃圾代码山。</p>
<p>与威斯康星大学实验室（Gabe Orlanski）联合发布的 <strong>Slopcode Bench</strong> 首次用硬数据打破了“模型会自动越写越好”的幻想：不同于 SWE-bench 这种单次孤立修 Bug 题（前沿模型已达 ~85%），Slopcode Bench 把模型自己上一轮写的代码原封不动交还给它，连续追加多轮演进需求，并用 <strong>200 条自定义代码质量规则</strong>（含圈复杂度、单符号行数、重复率与库/接口设计）考核。结果显示，顶尖模型严格得分仅 <strong>15%–16.3%</strong>，甚至出现坏味道跨代放大的现象（例如部分新模型在 Python 3 里倒退回 <code>%s</code> 格式化、反复造轮子重写已有库）。</p>

<figure class="chart-fig">
<div class="fig-title">双向压力软件工厂：前向压力启动任务，六层反向背压在人类介入前自主爬坡清雷</div>
<svg viewBox="0 0 700 280" width="100%" role="img" aria-label="软件工厂双向压力闭环图：左侧前向压力输入，中间Agent构建，右侧多层反向背压与人类高杠杆判断">
<rect x="16" y="34" width="150" height="54" rx="4" class="svg-hm-mid" fill="#d9e8e2" stroke="#1e5f54" stroke-width="1.4"/>
<text x="91" y="57" text-anchor="middle" font-size="13" font-weight="600" class="svg-label" fill="#1c1913">前向压力 (Forward)</text>
<text x="91" y="76" text-anchor="middle" font-size="11.5" class="svg-sub" fill="#686052">PRD / 工单 / 3AM 告警</text>

<line x1="166" y1="61" x2="218" y2="61" class="svg-axis" stroke="#1c1913" stroke-width="1.4"/>
<polygon points="218,56 228,61 218,66" fill="#1c1913"/>

<rect x="230" y="24" width="166" height="74" rx="4" class="svg-bar-wave9" fill="#2563eb"/>
<text x="313" y="55" text-anchor="middle" font-size="14" font-weight="700" class="svg-on-bar" fill="#ffffff">Agent 编码 / 生成</text>
<text x="313" y="76" text-anchor="middle" font-size="11.5" class="svg-on-bar" fill="#ffffff">分钟级产出 Diff / 代码</text>

<line x1="396" y1="61" x2="448" y2="61" class="svg-axis" stroke="#1c1913" stroke-width="1.4"/>
<polygon points="448,56 458,61 448,66" fill="#1c1913"/>

<rect x="460" y="24" width="224" height="74" rx="4" class="svg-bar-roadshow" fill="#1e5f54"/>
<text x="572" y="53" text-anchor="middle" font-size="13.5" font-weight="700" class="svg-on-bar" fill="#ffffff">人类高杠杆判断 (Alpha)</text>
<text x="572" y="74" text-anchor="middle" font-size="11.5" class="svg-on-bar" fill="#ffffff">审计划 · 审架构 · 审真实结果</text>

<rect x="230" y="148" width="454" height="104" rx="4" class="svg-hm-low" fill="#ede8dc" stroke="#b45309" stroke-width="1.6"/>
<text x="457" y="173" text-anchor="middle" font-size="13.5" font-weight="700" fill="#b45309">反向背压 (Backpressure)：倒逼 Agent 自主爬坡，清掉低垂问题</text>

<rect x="248" y="188" width="130" height="48" rx="3" class="svg-bar-diff" fill="#b45309"/>
<text x="313" y="209" text-anchor="middle" font-size="12" font-weight="600" class="svg-on-bar" fill="#ffffff">确定性 Lint / 血缘</text>
<text x="313" y="226" text-anchor="middle" font-size="10.5" class="svg-on-bar" fill="#ffffff">anti-slop · proto-compat</text>

<rect x="392" y="188" width="130" height="48" rx="3" class="svg-bar-diff" fill="#b45309"/>
<text x="457" y="209" text-anchor="middle" font-size="12" font-weight="600" class="svg-on-bar" fill="#ffffff">形式化与差分验证</text>
<text x="457" y="226" text-anchor="middle" font-size="10.5" class="svg-on-bar" fill="#ffffff">Z3 · Pairwise · 真 JVM</text>

<rect x="536" y="188" width="130" height="48" rx="3" class="svg-bar-diff" fill="#b45309"/>
<text x="601" y="209" text-anchor="middle" font-size="12" font-weight="600" class="svg-on-bar" fill="#ffffff">真进程黑盒自测</text>
<text x="601" y="226" text-anchor="middle" font-size="10.5" class="svg-on-bar" fill="#ffffff">Play E2E · 浏览器 · curl</text>

<path d="M 313 148 L 313 104" fill="none" stroke="#b45309" stroke-width="1.8" stroke-dasharray="4 3"/>
<polygon points="308,108 313,98 318,108" fill="#b45309"/>
<path d="M 572 98 L 572 142" fill="none" stroke="#1e5f54" stroke-width="1.5"/>
<polygon points="567,138 572,148 577,138" fill="#1e5f54"/>
</svg>
<figcaption>综合 Dexter Horthy《A software factory needs pressure in both directions》双向压力模型与 <code>metarch-truthsrc</code> 六层验证闭环绘制。</figcaption>
</figure>
</section>

<section class="sec" id="twelve-rules">
<h2>12 条软件工厂军规全景拆解：逐条对照 co-arising 79 坑实证</h2>
<p>Dexter Horthy 将“不向用户交付垃圾代码（Slop）”的软件工厂实践浓缩为 <strong>12 条可落地法则</strong>（源自演讲原题 <em>12 Rules for a Software Factory That Doesn't Ship Slop</em>）。下表逐条还原 12 条规则的核心机制，并直接标注每一条与我们在 <code>metarch-truthsrc</code>（66 类产出物、79 个真缺陷）中的对应状态：</p>

<div class="article-table">
<table>
<thead>
<tr>
<th>#</th>
<th>军规原文与中文译名</th>
<th>核心机制与工程要点</th>
<th>与 co-arising 79 坑的对应关系</th>
</tr>
</thead>
<tbody>
<tr>
<td class="num">01</td>
<td><strong>Loops = Forward Pressure + Backpressure</strong><br/>闭环 = 前向压力 + 反向背压</td>
<td>前向压力自动启动任务（需求、3AM 告警直接出修复 PR）；反向背压（Agent Review、CI、Linter、形式化检查）让 Agent 在进入人工审查前自主修复低垂问题。</td>
<td><span class="tag-ears">高度吻合</span> · 我们 79 坑 100% 落在编译器/生成区，仅靠单测挡不住，最终靠“Lint + Z3 + Pairwise + 蜕变 + 真 JVM + Play E2E”六层背压才彻底打穿。</td>
</tr>
<tr>
<td class="num">02</td>
<td><strong>Know your enemy</strong><br/>认清你的对手</td>
<td>认清无人值守模型在增量演进代码库上的真实能力上限（Slopcode Bench 仅 15%–16.3%）；若代码需要维护 3–6 个月以上，团队必须保留对系统结构的理解。</td>
<td><span class="tag-ears">高度吻合</span> · 我们的 66 类产出物将 81.8% 确定性骨架收归只读生成区、仅开放 8 个 <code>@cloze</code> 手写槽，正是为了阻止模型在增量迭代中腐蚀架构边界。</td>
</tr>
<tr>
<td class="num">03</td>
<td><strong>Plan before you build</strong><br/>先规划，再编码</td>
<td>哪怕编码只需几分钟，验证与返工仍要耗费数小时；前置架构评审与规格对齐，是为了在写代码前压低后期返工的概率。</td>
<td><span class="tag-ears">高度吻合</span> · <code>co-arising</code> 用受控 EARS Truth 规约 + Z3 前置可满足性证明，把“口头规划”升级为可机读、可证明的编译前置契约。</td>
</tr>
<tr>
<td class="num">04</td>
<td><strong>Calibrate by Expected Pain</strong><br/>按“预期痛苦度”分配规划预算</td>
<td><code>预期痛苦度 = 变更概率 × 修改难度</code>。不要为一粒按钮颜色写 6 小时 Spec，但数据库 Schema、核心协议和跨服务契约必须重度规划。</td>
<td><span class="tag-ears">直接解释</span> · 精确解释了为何 Proto3、DDL、事件协议与 L1 不变量必须走高严格度 EARS + <code>proto-compat</code> 门禁，而低风险外围页面可轻量迭代。</td>
</tr>
<tr>
<td class="num">05</td>
<td><strong>Align visually</strong><br/>用视觉而非文字墙对齐</td>
<td>人脑进化了数百万年看视觉、读文字仅 5000 年；用开源技能 <code>show-me</code>（约 4 万次安装）输出 HTML 原型、表格和图表，代替冗长的 Markdown 文字墙。</td>
<td><span class="tag-cloze">值得升级</span> · 我们已有 11 张离线图谱 <code>atlas.html</code>，下一步应把可视化数据血缘图与结构 Diff 卡片前置到 PRD → Truth 确认环节。</td>
</tr>
<tr>
<td class="num">06</td>
<td><strong>Help agents test their work</strong><br/>让 Agent 亲眼验证真实运行</td>
<td>给 Agent 接上浏览器、截图、视频、<code>curl</code> 或真实设备编译运行环境，让它面对真实输出自主爬坡，而不是对着文本自以为通过。</td>
<td><span class="tag-ears">直接解药</span> · 根治我们的<strong>“配置即运行时错觉”</strong>：<code>0021</code> 跑真 Play 进程发无 CSRF 请求当场抓出 <code>CSRFFilter</code> 未生效；<code>0017</code> 接真 <code>scalac 2.13</code> 抓出 4 处编译/语义真雷。</td>
</tr>
<tr>
<td class="num">07</td>
<td><strong>Fight slop with deterministic linters</strong><br/>用确定性 Lint 规则反垃圾</td>
<td>不要靠 Prompt 叮嘱模型记住规范；把高频审查意见固化为确定性 Lint（如 <a href="https://github.com/dmmulroy/anti-slop">dmmulroy/anti-slop</a> 100+ Oxlint 规则、Factory ESLint 插件、Slopcode 200 规则）。</td>
<td><span class="tag-ears">直接解药</span> · 根治我们的<strong>“防御性静默降级偏好”</strong>（<code>.getOrElse(Zero)</code>、<code>Try.toOption</code> 吞错、孤儿 <code>app/</code>），也直接呼应刚才 CI 的 9 处 ESLint 拦截。</td>
</tr>
<tr>
<td class="num">08</td>
<td><strong>Slop is a tool</strong><br/>粗糙代码也是一种工具，看场合</td>
<td>一次性原型、Side Project、Feature Flag 后的验证实验允许快速粗糙；只有当粗糙破坏了长期可维护性目标时，它才是有害 Slop。</td>
<td><span class="tag-cloze">值得借鉴</span> · 明确区分“探索性 Demo/实验分支”与“核心生成器主干”，避免用同样的重型门禁拖慢早期概念验证。</td>
</tr>
<tr>
<td class="num">09</td>
<td><strong>Give models a feature flagging system</strong><br/>给模型接入特性开关系统</td>
<td>让模型接入 PostHog、Statsig 或 LaunchDarkly 等 Feature Flag，把实验改动关在开关后面，用真实线上表现决定去留。</td>
<td><span class="tag-cloze">值得借鉴</span> · 针对仍在演进的实验能力（如跨聚合 Saga 桥接、双语 EARS），可在编译器选项与生成服务中引入显式 Feature Flag 隔离。</td>
</tr>
<tr>
<td class="num">10</td>
<td><strong>Compound over time (Eval everything)</strong><br/>复利沉淀：万物皆可 Eval</td>
<td>把过去会话里踩过的每一次失败、每一个绕路坑点，全部固化为自动化回归评测（Eval），让工厂随时间产生复利。</td>
<td><span class="tag-ears">高度吻合</span> · 周五真 PRD 路演 13 坑 → <code>test:wave9</code> 42 例、差分/蜕变 71 例、900 步状态轨迹与活文档复盘，正是把一次性踩坑转成永久护栏。</td>
</tr>
<tr>
<td class="num">11</td>
<td><strong>Unify your forge</strong><br/>统一 Forge，让决策紧贴代码</td>
<td>告别在 Slack 里来回粘贴 AI 回复；把设计文档、决策会话与代码 Diff 汇聚到统一 Forge，让后来的人与 Agent 不仅看到代码，还能看到“为什么”。</td>
<td><span class="tag-ears">架构同构</span> · <code>co-arising</code> 的 <code>@knowledge</code> 双向源码锚定、<code>canonical-v2.json</code> 与 <code>knowledge.sqlite</code> 知识图谱，天然把业务意图钉死在每一行生成代码旁。</td>
</tr>
<tr>
<td class="num">12</td>
<td><strong>You can't buy everything</strong><br/>你买不到一切：验证只能自己建</td>
<td>VM、开发环境、Agent Harness 和控制面都可以采购或拼装，但<strong>验证正确性的体系无法外包买成黑盒</strong>——只有懂业务与领域的团队知道怎样算“对”。</td>
<td><span class="tag-ears">核心共识</span> · 没有任何通用商业工具能替我们验证 <code>EARS → SMT → Scala</code> 语义等价、ReadSide 局部合并覆盖或 <code>lib/v2/lineage.mjs</code> 血缘门禁，必须自建领域验证资产。</td>
</tr>
</tbody>
</table>
</div>
</section>

<section class="sec" id="anti-slop-manifesto">
<h2>《反垃圾宣言（Anti-Slop Manifesto）》：为什么“不再喝 AI Slop”是工程底线</h2>
<p>演讲尾声，Dexter Horthy 联合大会组织者 Swyx、Philipp 以及来自 OpenAI、ZoomInfo 等团队的签署者正式发布了 <a href="https://slopmanifesto.com">slopmanifesto.com</a>。它并没有妖魔化 AI，而是给“Slop（AI 垃圾）”下了一个极其锋利的经济学定义：<strong>“当你投入在生产某样东西上的精力，少于你要求另一端的消费者用来理解它所花费的精力时，它就是 Slop。”</strong></p>

<div class="cols-3">
<div class="col-item">
<h3>两大底层经济学定律</h3>
<ul class="clean">
<li><strong>成本不对称（Asymmetry）</strong>：Agent 产出一个千行 PR 或十页长文只需几秒、成本趋近于零，但人类审查与理解的认知成本恒定不变——未加审查的转发本质上是把成本转嫁给同事。</li>
<li><strong>复利污染（Compounding）</strong>：留在代码库、Slack 和知识库里的每一份烂代码和敷衍绕路，都会被下一个 Agent 读取、模仿并放大；垃圾越多，团队越丧失反抗意志。</li>
</ul>
</div>
<div class="col-item">
<h3>五大核心价值观</h3>
<ul class="clean">
<li><strong>Outcomes over outputs</strong>（真实结果高于产出数量）。</li>
<li><strong>Understanding over speed</strong>（真正理解高于盲目求快）。</li>
<li><strong>Our own thinking over a model's first draft</strong>（独立思考高于模型初稿）。</li>
<li><strong>Better work over easier work</strong>（把事做得更好，而非仅仅更省事）。</li>
<li><strong>Improving the system over patching outputs</strong>（改进系统本身，而非反复给烂产出打补丁）。</li>
</ul>
</div>
<div class="col-item">
<h3>工程师的行动约定</h3>
<ul class="clean">
<li><strong>自己先想清楚</strong>：动工前先读已有代码与前人方案，对交付物的意图、品味和后果负全责。</li>
<li><strong>透明且过筛</strong>：凡是 Agent 写的内容要标明出处，发给别人前自己先审过、改好。</li>
<li><strong>温和但坚定地拒收 Slop</strong>：收到明显未审的 AI 文本墙或巨型 PR 时，善意请对方先自己过一遍再发。</li>
</ul>
</div>
</div>

<blockquote class="pull">
“AI cannot replace human judgment. It can only amplify our judgment, or maybe perhaps our lack of judgment in certain cases.” — Dexter Horthy, AI Engineer CODE 2026
</blockquote>
</section>

<div class="ed-band" id="co-arising-mapping">
<h2>回到我们的 79 个真缺陷：哪些已有直接解法，下一步还该补什么？</h2>
<p>把 Dexter Horthy 的 12 条军规与我们刚刚完成盘点的 <a href="/zh/articles/metarch-truthsrc-artifact-bug-taxonomy-20261128/">66 类产出物与 79 个实证真缺陷</a> 放在同一张工程图纸上，结论非常清晰——<strong>我们踩过的绝大多数坑，本质上正是“高前向压力 + 局部背压缺口”在编译器级工程里的集中爆发</strong>，同时 Horthy 的框架也为我们指出了 4 项立即可落地的增量升级：</p>

<div class="cols-2">
<div class="col-item">
<h3>一、已经精准对上解法的四类顽疾</h3>
<ul class="clean">
<li><strong>配置即运行时错觉 → Rule #6（真运行验证）</strong>：<code>service.conf</code> 写了 <code>CSRFFilter</code> 却在真 Play 进程里放行、<code>strict-saga-module</code> 登记了却产假桩——只有让测试与 Agent 直接拉起真 Play 进程发 <code>curl</code> / 真 <code>scalac 2.13</code> 跑 JVM，才能消灭“看着像对”的幻觉。</li>
<li><strong>防御性静默降级偏好 → Rule #7（确定性反垃圾 Lint）</strong>：AI 天然爱写 <code>.getOrElse(Zero)</code>、<code>Try(...).toOption</code> 把语义错误吞掉。单靠 Prompt 永远拦不住，必须像 <a href="https://github.com/dmmulroy/anti-slop">dmmulroy/anti-slop</a> 一样写成 CI 阻断级静态规则（外加本次修掉的 9 处 ESLint 报错与 <code>proto-compat</code> 二进制门禁）。</li>
<li><strong>跨阶段语义漂移 → Rule #1 + #12（自建领域背压）</strong>：EARS → SMT → Materialize → Scala 五阶段漂移没有现成商用黑盒能测，必须自己建 2-wise Pairwise + 蜕变等价 + 900 步有状态 JVM 差分轨迹。</li>
<li><strong>真 PRD 路演卡点 → Rule #10（每次失败变 Eval）</strong>：周五路演 <code>8950ba3</code> 血缘误报、二维 Map 爆栈和包名重构残留，已全部固化进 <code>test:wave9</code> 与 <code>check-v2 --sync</code>，避免团队重复交学费。</li>
</ul>
</div>
<div class="col-item">
<h3>二、下一步值得直接吸收的 4 项工程升级</h3>
<ul class="clean">
<li><strong>1. 为 JS 生成器与 Scala 产出各建一份 <code>anti-slop</code> 规则集</strong>：借鉴 Dillon Mulroy 把规则直接 vendor 进仓库的做法，专杀 <code>.getOrElse(Zero)</code>、<code>Try.toOption</code> 吞错、嵌套三元、静默 <code>Boolean(val)</code> 和空壳桩方法，让生成区与 8 个手写 <code>@cloze</code> 槽同时受控。</li>
<li><strong>2. 把视觉对齐（Rule #5）前置到 PRD → Truth 评审</strong>：借鉴 <code>show-me</code> 思路，在编译生成 66 类代码前先自动渲染数据血缘流向图、聚合状态转移表与 <code>lineage.mjs</code> 告警摘要，让人类在成本最低的规划期把歧义消灭掉。</li>
<li><strong>3. 为静态门禁强制配套“防假阳性反测”（反制门禁本身变 Slop）</strong>：周五 <code>8950ba3</code> 说明，只测“该拦的拦住”不够，每条 <code>lineage.mjs</code> / <code>proto-compat</code> 规则都必须配合法真实 PRD 回归用例，防止门禁假阳性卡死用户。</li>
<li><strong>4. 死守宣言第 5 条：改进系统，绝不给生成产出打手写补丁</strong>：所有只读生成区缺陷一律回修 <code>metarch-truthsrc</code> 编译器并同步补齐回归 Eval，把实验期能力放进显式 Feature Flag（Rule #8/#9），让系统越跑越稳而不是越补越脏。</li>
</ul>
</div>
</div>
</div>

<section class="sources-sec" id="references">
<h2>参考资料</h2>
<ol class="refs">
<li>Dexter Horthy, Factory (2026-11-12). <a href="https://ai.engineer/code/2026/talks/dexter-horthy">A software factory needs pressure in both directions (Official Reading Edition &amp; Transcript)</a>. <em>AI Engineer CODE 2026</em>.</li>
<li>Dexter Horthy, Factory (2026-11-23). <a href="https://ai.engineer/talks/-NFMsM2y0Vk-12-rules-software-factory-that-doesnt-ship">12 Rules for a Software Factory That Doesn't Ship Slop (Slide Chapters &amp; Video)</a> · <a href="https://www.youtube.com/watch?v=-NFMsM2y0Vk">YouTube 完整录像</a> · <a href="https://www.youtube.com/watch?v=y9JtCCZP2MQ&amp;t=29748s">Day 2 直播回放</a>.</li>
<li>Anti-Slop Manifesto Contributors (2026). <a href="https://slopmanifesto.com">The Anti-Slop Manifesto</a> (<code>slopmanifesto.com</code>).</li>
<li>Dillon Mulroy (2026). <a href="https://github.com/dmmulroy/anti-slop">dmmulroy/anti-slop: Opinionated Oxlint rules for rejecting low-evidence TypeScript and JavaScript patterns</a>. <em>GitHub</em>.</li>
<li>Gauntlet AI (2026-07-29). <a href="https://gauntletai.com/ai-first-org/no-more-slop">No More Slop: Building Trust in an AI-First Organization (feat. Dexter Horthy &amp; SlopCodeBench)</a>.</li>
<li>FalkorDB Blog (2026-11-26). <a href="https://www.falkordb.com/blog/ai-engineer-code-summit-2026-recap/">AI Engineer Code Summit 2026: Software Factories, Best Talks &amp; No AI Slop Manifesto</a>.</li>
<li>co-arising 内部实证对照（2026-11-28）. <a href="/zh/articles/metarch-truthsrc-artifact-bug-taxonomy-20261128/">66 个产出物与 79 个真缺陷：AI 确定性代码生成系统的分层解剖与演进复盘</a>.</li>
</ol>
</section>

</div>
