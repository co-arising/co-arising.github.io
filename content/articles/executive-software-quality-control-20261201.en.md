# From Test Strategy to Software Quality Control: An Executive & Investor Assessment of Deterministic Engineering

From an investor and executive management lens, an engineering platform is not judged by unit-test counts—it is judged by whether business expectations ship intact, whether AI output stays free of slop, whether architecture resists coupling decay, and whether marginal R&D cost flattens as the product scales. Grounded in empirical measurements from `appssv-v2` (commit `f259626`) and `metarch-truthsrc` (commit `f90fc1a`) as of 2026-11-30, this observation translates engineering mechanics into six auditable business control dimensions—and transparently discloses the control exposures that must be closed before scaling.

<div class="co-report co-taxonomy">

<div class="verdict">
<p><strong>Executive Verdict:</strong> Traditional software delivery is fundamentally uninsurable: stakeholders sign PRDs with no proof that code obeys them, and unconstrained AI coding accelerates Day-1 output only to compound hidden review and regression debt (AI Slop) across later iterations. <code>metarch-truthsrc</code> and <code>appssv-v2</code> demonstrate an alternative capital structure: front-loading business rules, state-machine axioms, and protocol contracts into a machine-solvable Single Source of Truth, compiling <strong>90.0%</strong> of production and verification code deterministically under tamper-evident hashes, and confining human and AI edits to a strictly isolated <strong>&lt;10%</strong> surface.</p>
<p><strong>Due-Diligence Reality Check:</strong> The platform already delivers <strong>11.0×</strong> deterministic code leverage (3,644 lines of audited truth compiling into 40,059 lines of production and locked verification code), proving low-cost, low-coupling, auditable delivery. However, <code>appssv-v2</code>'s CI workflow currently executes only <strong>227 of 969</strong> existing tests (23.4%) due to a narrow <code>testOnly</code> filter—the single highest-risk, lowest-cost governance gap to close immediately.</p>
</div>

<section class="hero-strip" id="co-metrics" aria-label="Key empirical metrics">
<div>
<div class="metric-val accent">11.0×</div>
<div class="metric-label">Deterministic leverage: 3,644 lines of audited truth compile into 40,059 lines of production &amp; locked test code</div>
</div>
<div>
<div class="metric-val">90.0%</div>
<div class="metric-label">Share of all 44,492 governed lines deterministically compiled and structurally immune to AI slop</div>
</div>
<div>
<div class="metric-val accent">9.7%</div>
<div class="metric-label">Handwritten production risk surface (only 2,237 lines across 38 files out of 23,173 production Scala lines)</div>
</div>
<div>
<div class="metric-val accent2">23.4%</div>
<div class="metric-label">Current CI test execution rate (227 / 969 cases)—the top governance exposure to unlock before scaling</div>
</div>
</section>

<section class="sec" id="slop-economics">
<h2>R&amp;D Cost &amp; Anti-Slop Control: Containing AI Drift Inside a 10% Quarantine</h2>
<p>The defining economic tension of AI-era software engineering is asymmetric: <strong>code generation cost approaches zero while human comprehension and verification cost remains constant</strong>. As shown in our analysis of <a href="/articles/dexter-horthy-12-factor-factories-anti-slop-20261129/">Dexter Horthy's bidirectional pressure model and Slopcode Bench</a>, unsupervised frontier models score only 15%–16.3% on multi-checkpoint codebase evolution—letting agents freely edit hundreds of files causes rapid entropy that erases initial velocity gains within 3 to 5 sprints.</p>
<p>Under <code>appssv-v2</code>'s physical 4-quadrant isolation, engineers maintain just <strong>15 truth files (3,644 lines)</strong> and <strong>38 governed handwritten files (2,237 lines)</strong> to operate 8 aggregates, 59 commands, 85 events, 14 read models, and 4 Monarch persistent batch pipelines. The remaining 492 production scaffold files (20,936 lines) and 94 locked specification test files (19,123 lines, 959 cases) are deterministically compiled and protected by SHA-256 manifests—preventing AI agents from either weakening assertions to game acceptance or leaking domain logic into infrastructure.</p>

<figure class="chart-fig">
<div class="fig-title">Every 1 line of audited truth drives 11 lines of deterministic code, capping handwritten &amp; AI risk at 10%</div>
<svg viewBox="0 0 700 350" width="100%" role="img" aria-label="appssv-v2 truth input vs generated and handwritten production and test lines of code">
<line x1="185" y1="44" x2="185" y2="290" class="chart-axis" stroke="#1c1913" stroke-width="1.2"/>
<line x1="295" y1="44" x2="295" y2="290" class="chart-grid" stroke="#d8d1bf" stroke-width="1"/>
<line x1="405" y1="44" x2="405" y2="290" class="chart-grid" stroke="#d8d1bf" stroke-width="1"/>
<line x1="515" y1="44" x2="515" y2="290" class="chart-grid" stroke="#d8d1bf" stroke-width="1"/>
<line x1="625" y1="44" x2="625" y2="290" class="chart-grid" stroke="#d8d1bf" stroke-width="1"/>

<rect x="185" y="10" width="12" height="12" fill="#1e5f54"/>
<text x="203" y="21" font-size="13" class="chart-label" fill="#1c1913">Deterministically compiled (SHA-256 / lineage locked)</text>
<rect x="520" y="10" width="12" height="12" fill="#b3371c"/>
<text x="538" y="21" font-size="13" class="chart-label" fill="#1c1913">Handwritten / AI zone</text>

<text x="172" y="88" text-anchor="end" font-size="14" font-weight="600" class="chart-label" fill="#1c1913">Business Truth</text>
<text x="172" y="106" text-anchor="end" font-size="12" class="chart-mono chart-tick" fill="#686052">truth/ (15 files)</text>
<rect x="185" y="70" width="64" height="36" fill="#795108"/>
<text x="259" y="93" font-size="14" font-weight="600" class="chart-mono" fill="#795108">3,644 LOC (single source of truth)</text>

<text x="172" y="168" text-anchor="end" font-size="14" font-weight="600" class="chart-label" fill="#1c1913">Production Scala</text>
<text x="172" y="186" text-anchor="end" font-size="12" class="chart-mono chart-tick" fill="#686052">530 files · 90.3% gen</text>
<rect x="185" y="150" width="368" height="36" fill="#1e5f54"/>
<rect x="553" y="150" width="39" height="36" fill="#b3371c"/>
<text x="369" y="173" text-anchor="middle" font-size="13" font-weight="600" fill="#ffffff">20,936</text>
<text x="602" y="173" font-size="13" font-weight="600" class="chart-mono" fill="#b3371c">+2,237</text>

<text x="172" y="248" text-anchor="end" font-size="14" font-weight="600" class="chart-label" fill="#1c1913">Verification &amp; E2E</text>
<text x="172" y="266" text-anchor="end" font-size="12" class="chart-mono chart-tick" fill="#686052">102 files · 89.7% locked</text>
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
<text x="405" y="338" text-anchor="middle" font-size="13" class="chart-mono chart-tick" fill="#686052">Lines of code (LOC)</text>
</svg>
<figcaption>Source: Empirical audit of appssv-v2 (commit f259626) on 2026-11-30. Verification code combines generated-tests/scala (19,123 LOC), handwritten/test (1,683 LOC), and local-e2e (513 LOC).</figcaption>
</figure>
</section>

<section class="sec" id="executive-scorecard">
<h2>Six-Dimension Executive Quality Control Scorecard</h2>
<p>Reporting software quality to a board or investment committee requires translating engineering internals into six auditable operating controls: accurate functional delivery, zero-slop discipline, architectural purity, R&amp;D cost leverage, lead-time compression, and predictable quality underwriting.</p>

<div class="article-table">
<table>
<thead>
<tr>
<th>Control Dimension</th>
<th>Primary Control Mechanism</th>
<th>Measured Evidence (appssv-v2)</th>
<th>Executive &amp; Investor Exposure</th>
</tr>
</thead>
<tbody>
<tr>
<td><strong>Accurate Delivery</strong></td>
<td>EARS specs → Z3 formal witnesses → auto-generated signoff docs &amp; locked spec tests.</td>
<td>71 behaviors, 345 rules, 79 aggregate axioms, and 163 signoff docs mapped 1:1.</td>
<td><strong>Medium:</strong> <code>PreBatchExecution</code> (35 rules) and <code>TotalQuota</code> (7 rules) declare 0 axioms; 0 business <code>deadlines</code> declared yet.</td>
</tr>
<tr>
<td><strong>Zero AI Slop</strong></td>
<td>Deterministic compilation replaces boilerplate; 4-quadrant isolation; SHA-256 test locks.</td>
<td>90.0% deterministic LOC; 165 hash-locked test artifacts; <code>lint:arch</code> 633 files / 0 issues.</td>
<td><strong>Low:</strong> 38 handwritten files (2,237 LOC) are tightly bounded, but lack continuous mutation gating against weak assertions.</td>
</tr>
<tr>
<td><strong>Clean Decoupling</strong></td>
<td>Onion-architecture gates physically separate domain, orchestration, and Play / Monarch / SQL infra.</td>
<td>527 governed Scala files partitioned across D1/S1/S2; 6 external HTTP/SFTP connectors isolated.</td>
<td><strong>Low:</strong> Boundaries are enforced structurally, but all 5 Protocol / Extern TCKs (101 cases) are currently skipped by CI.</td>
</tr>
<tr>
<td><strong>Low R&amp;D Cost</strong></td>
<td>Upfront compiler CapEx amortized across multiple downstream repos (<code>appssv-v2</code>, <code>bankwealth</code>).</td>
<td>11.0× compiled output per truth line; handwritten glue confined to 17 read models &amp; 12 StoryImpls.</td>
<td><strong>Controlled:</strong> Fixed compiler investment amortizes rapidly as slices and downstream products expand.</td>
</tr>
<tr>
<td><strong>Short Lead Time</strong></td>
<td>Truth edits recompile production code and matching spec tests in one pass, cutting rework.</td>
<td><code>metarch-truthsrc</code> shipped 61 commits in 4 days to land Monarch persistence &amp; protocol TCKs.</td>
<td><strong>Medium:</strong> Real-DB Docker smoke tests cover only <code>SalaryPlan</code>; the 4 batch pipelines still rely on manual triggers for full DB E2E.</td>
</tr>
<tr>
<td><strong>Predictable Quality</strong></td>
<td>Static gates + formal solver + crash-resume TCK + real-DB E2E defense-in-depth.</td>
<td>99 ScalaTest files / 969 test cases total; 0.92× verification-to-production code ratio.</td>
<td><strong>High:</strong> CI runs only 227 / 969 cases (23.4%), skipping 742 cases; no Scoverage or CI <code>mutation-gate</code> dashboard yet.</td>
</tr>
</tbody>
</table>
</div>
</section>

<section class="sec" id="unit-economics">
<h2>Unit Economics: Why Compiler-Heavy, Glue-Light Architecture Drives Valuation Elasticity</h2>
<p>For investors evaluating an engineering platform, the real question is never how fast Slice 1 ships—it is <strong>whether the organization stalls under maintenance drag when scaling to Slice 10 and Product Line 3</strong>.</p>
<p>Unconstrained AI coding looks cheap on Day 1, but each new slice compounds implicit coupling and regression debt, driving nonlinear review and rework costs between Slice 4 and Slice 10. A truth-compiled control plane fronts its fixed capital into the compiler and formal model; past the break-even point, marginal cost per slice flattens to truth modeling plus a bounded 10% glue surface, keeping quality and lead time predictable as complexity grows.</p>

<figure class="chart-fig">
<div class="fig-title">After upfront compiler investment, marginal R&amp;D and regression costs flatten across multi-slice evolution</div>
<svg viewBox="0 0 700 380" width="100%" role="img" aria-label="Illustrative cumulative cost curves comparing unconstrained AI coding vs truth-compiled control plane">
<line x1="90" y1="300" x2="630" y2="300" class="chart-axis" stroke="#1c1913" stroke-width="1.2"/>
<line x1="90" y1="236" x2="630" y2="236" class="chart-grid" stroke="#d8d1bf" stroke-width="1"/>
<line x1="90" y1="173" x2="630" y2="173" class="chart-grid" stroke="#d8d1bf" stroke-width="1"/>
<line x1="90" y1="109" x2="630" y2="109" class="chart-grid" stroke="#d8d1bf" stroke-width="1"/>
<line x1="90" y1="46" x2="630" y2="46" class="chart-grid" stroke="#d8d1bf" stroke-width="1"/>

<line x1="270" y1="46" x2="270" y2="300" stroke="#b9b09a" stroke-width="1.5" stroke-dasharray="4 4"/>
<text x="278" y="64" font-size="13" font-weight="600" fill="#1e5f54">appssv-v2 today (4 slices)</text>

<path d="M 90 272 Q 210 232, 270 194 T 450 108 T 630 48" fill="none" stroke="#b3371c" stroke-width="3"/>
<circle cx="90" cy="272" r="4.5" fill="#b3371c"/>
<circle cx="270" cy="194" r="4.5" fill="#b3371c"/>
<circle cx="630" cy="48" r="5" fill="#b3371c"/>
<text x="618" y="36" text-anchor="end" font-size="14" font-weight="600" fill="#8f2a12">Unconstrained AI coding (slop &amp; regression drag)</text>

<path d="M 90 196 L 270 174 L 630 130" fill="none" stroke="#1e5f54" stroke-width="3"/>
<circle cx="90" cy="196" r="4.5" fill="#1e5f54"/>
<circle cx="270" cy="174" r="4.5" fill="#1e5f54"/>
<circle cx="630" cy="130" r="5" fill="#1e5f54"/>
<text x="618" y="154" text-anchor="end" font-size="14" font-weight="600" fill="#1e5f54">Truth-compiled control plane (10% bounded glue)</text>

<circle cx="305" cy="170" r="6" fill="none" stroke="#795108" stroke-width="2"/>
<line x1="305" y1="178" x2="345" y2="218" stroke="#795108" stroke-width="1.2"/>
<text x="352" y="223" font-size="13" font-weight="600" fill="#795108">Multi-slice break-even</text>
<text x="352" y="240" font-size="12" class="chart-mono chart-tick" fill="#686052">Compiler CapEx amortized across slices &amp; repos</text>

<text x="78" y="304" text-anchor="end" font-size="13" class="chart-mono chart-tick" fill="#686052">Low</text>
<text x="78" y="177" text-anchor="end" font-size="13" class="chart-mono chart-tick" fill="#686052">Med</text>
<text x="78" y="50" text-anchor="end" font-size="13" class="chart-mono chart-tick" fill="#686052">High</text>
<text x="28" y="173" text-anchor="middle" font-size="13" class="chart-mono chart-tick" fill="#686052" transform="rotate(-90 28 173)">Cumulative build, review &amp; rework cost (illustrative)</text>

<text x="90" y="324" text-anchor="middle" font-size="13" class="chart-mono chart-tick" fill="#686052">Slice 1</text>
<text x="270" y="324" text-anchor="middle" font-size="13" font-weight="600" class="chart-mono" fill="#1c1913">Slice 4</text>
<text x="450" y="324" text-anchor="middle" font-size="13" class="chart-mono chart-tick" fill="#686052">Slice 7</text>
<text x="630" y="324" text-anchor="middle" font-size="13" class="chart-mono chart-tick" fill="#686052">Slice 10+</text>
<text x="360" y="354" text-anchor="middle" font-size="13" class="chart-mono chart-tick" fill="#686052">Business complexity &amp; incremental evolution</text>
</svg>
<figcaption>Note: Illustrative unit-economics model (not an audited financial ledger). Curve geometry reflects Slopcode Bench's multi-checkpoint decay pattern paired with appssv-v2's measured 11.0× leverage and 9.7% handwritten surface.</figcaption>
</figure>
</section>

<section class="sec" id="structural-governance">
<h2>Preventing Asset Depreciation: Three Mechanical Constraints Replacing Tribal Knowledge</h2>
<p>The quietest form of software asset depreciation is not an outage—it is <strong>key-person risk where nobody dares modify the codebase after a lead engineer leaves</strong>. This control plane replaces tribal heroics with three enforceable institutional rules:</p>
<ul>
<li><strong>Front-Loaded Alignment (Specs as Executable Contracts):</strong> Business rules live in 15 truth files and 163 signoff docs rather than meeting notes; Z3 exposes logical contradictions at compile time before a single line of production code ships.</li>
<li><strong>Mechanical Decoupling (Enforced Layer Boundaries):</strong> Domain state, Monarch durable orchestration, Play HTTP transport, and external SFTP/API adapters are physically quarantined; forbidden cross-layer imports fail the architecture gate automatically.</li>
<li><strong>Auditable AI Output (Anti-Gaming Verification):</strong> Generation and verification are strictly decoupled, with 959 specification tests sealed under SHA-256 hashes—forcing contractors and AI agents alike through the same tamper-proof acceptance bar.</li>
</ul>
</section>

<section class="sec" id="risk-underwriting">
<h2>Due-Diligence Risk Underwriting: Five Control Exposures to Close Before Scaling</h2>
<p>From a CTO accountability and investor due-diligence perspective, the underlying control architecture is sound, but several <strong>already-built verification weapons are not yet wired into CI</strong>. Encouragingly, the highest-risk exposure (CI skipping 76.6% of existing tests) is also the cheapest to close.</p>

<figure class="chart-fig">
<div class="fig-title">Closing the largest quality exposure requires hours, not quarters: unlocking full CI takes ~0.5 engineer-days</div>
<svg viewBox="0 0 700 400" width="100%" role="img" aria-label="2x2 risk underwriting quadrant plotting five control gaps by remediation effort vs delivery risk">
<rect x="100" y="46" width="270" height="137" fill="#f3ddd4" fill-opacity="0.55"/>
<rect x="370" y="46" width="270" height="137" fill="#ede8dc" fill-opacity="0.65"/>

<line x1="100" y1="320" x2="640" y2="320" class="chart-axis" stroke="#1c1913" stroke-width="1.2"/>
<line x1="100" y1="46" x2="100" y2="320" class="chart-axis" stroke="#1c1913" stroke-width="1.2"/>
<line x1="370" y1="46" x2="370" y2="320" stroke="#b9b09a" stroke-width="1" stroke-dasharray="4 4"/>
<line x1="100" y1="183" x2="640" y2="183" stroke="#b9b09a" stroke-width="1" stroke-dasharray="4 4"/>

<text x="114" y="68" font-size="13" font-weight="600" fill="#8f2a12">Close Immediately (Low Cost · High Impact)</text>
<text x="626" y="68" text-anchor="end" font-size="13" font-weight="600" fill="#4c463a">Next-Cycle Roadmap (Higher Effort · High Value)</text>
<text x="114" y="306" font-size="12" class="chart-mono chart-tick" fill="#686052">Quick Hygiene (Low Cost · Moderate Risk)</text>
<text x="626" y="306" text-anchor="end" font-size="12" class="chart-mono chart-tick" fill="#686052">Longer-Term Capability</text>

<circle cx="148" cy="94" r="9" fill="#b3371c"/>
<text x="164" y="92" font-size="14" font-weight="600" class="chart-label" fill="#1c1913">1. Unlock full CI test suite</text>
<text x="164" y="109" font-size="12" class="chart-mono chart-tick" fill="#686052">Enable 742 skipped cases &amp; 5 Protocol TCKs (~0.5d)</text>

<circle cx="210" cy="144" r="8" fill="#b3371c"/>
<text x="226" y="142" font-size="14" font-weight="600" class="chart-label" fill="#1c1913">2. Add zero-axiom invariants</text>
<text x="226" y="159" font-size="12" class="chart-mono chart-tick" fill="#686052">PreBatchExecution &amp; TotalQuota axioms (~1d)</text>

<circle cx="415" cy="112" r="8" fill="#795108"/>
<text x="431" y="110" font-size="14" font-weight="600" class="chart-label" fill="#1c1913">3. Wire mutation &amp; coverage gates</text>
<text x="431" y="127" font-size="12" class="chart-mono chart-tick" fill="#686052">Guard all 38 handwritten files (~2–3d)</text>

<circle cx="430" cy="162" r="8" fill="#795108"/>
<text x="446" y="160" font-size="14" font-weight="600" class="chart-label" fill="#1c1913">4. Batch real-DB Docker E2E</text>
<text x="446" y="177" font-size="12" class="chart-mono chart-tick" fill="#686052">Cover all 4 batch pipelines in CI (~3–5d)</text>

<circle cx="230" cy="236" r="7" fill="#1e5f54"/>
<text x="246" y="234" font-size="14" font-weight="600" class="chart-label" fill="#1c1913">5. Declare deadlines &amp; GL-25</text>
<text x="246" y="251" font-size="12" class="chart-mono chart-tick" fill="#686052">Activate business deadlines &amp; post-state check (~1–2d)</text>

<text x="100" y="344" text-anchor="start" font-size="13" class="chart-mono chart-tick" fill="#686052">Hours / 1 day</text>
<text x="640" y="344" text-anchor="end" font-size="13" class="chart-mono chart-tick" fill="#686052">Multi-day / 1 week</text>
<text x="370" y="372" text-anchor="middle" font-size="13" class="chart-mono chart-tick" fill="#686052">Engineering effort to close exposure</text>

<text x="86" y="316" text-anchor="end" font-size="13" class="chart-mono chart-tick" fill="#686052">Low</text>
<text x="86" y="54" text-anchor="end" font-size="13" class="chart-mono chart-tick" fill="#686052">High</text>
<text x="34" y="183" text-anchor="middle" font-size="13" class="chart-mono chart-tick" fill="#686052" transform="rotate(-90 34 183)">Delivery certainty &amp; incident risk exposure</text>
</svg>
<figcaption>Basis: Empirical audit of appssv-v2 CI (.github/workflows/ci.yml), open gap-ledger.md items (including GL-25), and aggregate axiom counts; effort bands are engineering estimates on existing infrastructure.</figcaption>
</figure>
</section>

<section class="sec" id="boardroom-takeaway">
<div class="verdict-grid">
<div class="verdict-left">
<h2>Operating Levers for Management</h2>
<p>Executives do not need to read Scala to govern engineering quality. Track four hard release gates before every milestone: <strong>≥85% deterministic generation share</strong> (preventing handwritten slop creep), <strong>100% CI suite execution</strong> (zero allowlist skipping), <strong>100% core aggregate axiom coverage</strong> (no unguarded business state), and <strong>handwritten-zone mutation kill rate</strong> (ensuring tests catch real regressions).</p>
</div>
<div class="verdict-right">
<h2>Valuation Thesis for Investors</h2>
<p>The defensible moat is not "using AI to write code"—it is <strong>industrial-grade backpressure that turns AI speed into auditable enterprise assets</strong>. While competitors accumulate unmaintainable slop across sprints, teams equipped with truth compilers, formal solvers, and tamper-locked verification gates compound margin, delivery speed, and compliance credibility with every new business slice.</p>
<blockquote>"When the marginal cost of generating code falls toward zero, software gross margins and valuation are no longer decided by coding speed—they are decided by the quality control system that deterministically turns business intent into slop-free, decoupled, auditable assets."</blockquote>
</div>
</div>
</section>
<section class="sources-sec" id="sources">
<h2>Sources &amp; Empirical Grounding</h2>
<ol>
<li><a href="https://github.com/co-arising/appssv-v2">co-arising/appssv-v2</a> (commit <code>f259626</code>, 2026-11-30): Empirical source for 4-quadrant LOC counts, 99 test files / 969 cases, CI <code>testOnly</code> scope, and per-aggregate axiom counts.</li>
<li><a href="https://github.com/co-arising/metarch-truthsrc">co-arising/metarch-truthsrc</a> (commit <code>f90fc1a</code>, 2026-11-30): Empirical source for the v2.1 deterministic compiler, Monarch persistence bridge, protocol TCKs, and 61-commit evolution velocity.</li>
<li><a href="https://ai.engineer/code/2026/talks/dexter-horthy">Dexter Horthy — A software factory needs pressure in both directions (AI Engineer CODE 2026)</a> and <a href="https://ai.engineer/talks/-NFMsM2y0Vk-12-rules-software-factory-that-doesnt-ship">12 Rules chapter transcript</a>: Bidirectional pressure model and Slopcode Bench 15%–16.3% evolution benchmark.</li>
<li><a href="https://slopmanifesto.com">Anti-Slop Manifesto (slopmanifesto.com)</a> and <a href="https://github.com/dmmulroy/anti-slop">Dylan Mulroy — anti-slop</a>: Asymmetric economics of AI slop and deterministic static backpressure.</li>
<li><a href="https://www.amazon.science/blog/how-we-built-cedar-with-automated-reasoning-and-differential-testing">Amazon Science — How we built Cedar with automated reasoning and differential testing</a>: Industrial precedent for automated reasoning and differential verification.</li>
<li><a href="https://nvlpubs.nist.gov/nistpubs/legacy/sp/nistspecialpublication800-142.pdf">NIST SP 800-142 — Practical Combinatorial Testing</a>: Empirical basis for combinatorial interaction coverage.</li>
<li><a href="https://www.semanticscholar.org/paper/Differential-Testing-for-Software-McKeeman/fc881e8d0432ea8e4dd5fda4979243cac5e4b9e3">McKeeman (1998) — Differential Testing for Software</a>: Cross-implementation differential oracle methodology.</li>
<li><a href="https://cs.hku.hk/~tse/Papers/2010s/hlmtCSUR.html">Chen et al. — Metamorphic Testing (ACM CSUR)</a>: Metamorphic equivalence verification without manual oracles.</li>
<li><a href="https://people.inf.ethz.ch/suz/publications/emi.pdf">Le, Afshari &amp; Su (PLDI 2014) — Compiler Validation via Equivalence Modulo Inputs</a> and <a href="https://www.flux.utah.edu/paper/yang-pldi11/">Yang et al. (PLDI 2011) — Finding and Understanding Bugs in C Compilers</a>: Compiler verification baselines.</li>
<li><a href="https://testsmt.github.io/papers/winterer-zhang-su-pldi20.pdf">Winterer, Zhang &amp; Su (PLDI 2020) — On the Unusual Effectiveness of Type-Aware Operator Mutations for Testing SMT Solvers</a>: Mutation-testing grounding for SMT-backed witness chains.</li>
</ol>
</section>

</div>
