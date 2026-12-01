# From Test Strategy to Software Quality Control: An Executive & Investor Assessment of Deterministic Engineering

From an investor and executive management lens, an engineering platform is not judged by unit-test counts—it is judged by whether business expectations ship intact, whether AI output stays free of slop, whether architecture resists coupling decay, and whether marginal R&D cost flattens as the product scales. Grounded in empirical telemetry from `appssv-v2` (initial audit `f259626` → 2026-12-01 closure commit `2a9d100`) and `metarch-truthsrc` (initial audit `f90fc1a` → 2026-12-01 closure commit `85c4e33`), this observation translates engineering mechanics into six auditable business control dimensions—and documents the live closure of all five initial due-diligence exposures (W1–W5) plus a **4/4 PASS** automated executive KPI scorecard.

<div class="co-report co-taxonomy">

<div class="verdict">
<p><strong>Executive Verdict:</strong> Traditional software delivery is fundamentally uninsurable: stakeholders sign PRDs with no proof that code obeys them, and unconstrained AI coding accelerates Day-1 output only to compound hidden review and regression debt (AI Slop) across later iterations. <code>metarch-truthsrc</code> and <code>appssv-v2</code> demonstrate an alternative capital structure: front-loading business rules, state-machine axioms, and protocol contracts into a machine-solvable Single Source of Truth, compiling <strong>88.9%</strong> of all governed code (and <strong>90.6%</strong> of production Scala) deterministically under tamper-evident hashes, and confining human and AI edits to a strictly isolated <strong>&lt;10%</strong> surface.</p>
<p><strong>2026-12-01 Closure Update:</strong> Our initial 2026-11-30 audit (<code>f259626</code>) transparently flagged five control gaps—most urgently a CI <code>testOnly</code> allowlist executing only 23.4% (227 / 969) of existing tests. As of <code>2a9d100</code> / <code>85c4e33</code>, all five gaps (W1–W5) are closed and live-verified: CI execution is now <strong>100%</strong> (102 suites / 1,001 tests, 0 failures), core aggregate axiom coverage is <strong>100%</strong> (8/8 aggregates, 94 axioms, 10 parameterized business <code>deadlines</code>, GL-25 post-state Z3 verification), handwritten defense stands at <strong>87.05% statement coverage</strong> with <strong>100% domain &amp; handwritten mutation kill rates</strong>, and real-DB Docker E2E now covers all 8 aggregates and all 4 Monarch durable pipelines—passing all <strong>4/4</strong> executive gates in <code>truthsrc scorecard-v2</code>.</p>
<p><strong>Live 3D Architecture Maps (Dual View):</strong> Explore all planes and real lineage fibers interactively via the <a href="/lotus/?lang=en"><strong>Macro 6-Plane Neural Lotus (83 nodes · domain spotlight · 4/4 KPIs) ↗</strong></a> or zoom into all 715 atomic elements with the <a href="/lotus/micro/"><strong>Micro Three.js WebGL Truth Flower (715 nodes · 830 edges) ↗</strong></a>.</p>
</div>

<section class="hero-strip" id="co-metrics" aria-label="Key empirical metrics">
<div>
<div class="metric-val accent">88.9%</div>
<div class="metric-label">Share of all 46,764 governed lines deterministically compiled and structurally immune to AI slop (gate ≥ 85%)</div>
</div>
<div>
<div class="metric-val">9.43%</div>
<div class="metric-label">Handwritten production risk surface (only 2,275 lines across 38 files out of 24,124 production Scala lines; 90.6% generated)</div>
</div>
<div>
<div class="metric-val accent">100%</div>
<div class="metric-label">Effective CI test execution rate (102 suites / 1,001 cases, 0 failures—closing the prior 23.4% allowlist gap)</div>
</div>
<div>
<div class="metric-val accent">100%</div>
<div class="metric-label">Core aggregate axiom coverage (8/8, 10 deadlines) &amp; dual mutation kill rate (87.05% handwritten statement coverage)</div>
</div>
</section>

<section class="sec" id="slop-economics">
<h2>R&amp;D Cost &amp; Anti-Slop Control: Containing AI Drift Inside a 10% Quarantine</h2>
<p>The defining economic tension of AI-era software engineering is asymmetric: <strong>code generation cost approaches zero while human comprehension and verification cost remains constant</strong>. As shown in our analysis of <a href="/articles/dexter-horthy-12-factor-factories-anti-slop-20261129/">Dexter Horthy's bidirectional pressure model and Slopcode Bench</a>, unsupervised frontier models score only 15%–16.3% on multi-checkpoint codebase evolution—letting agents freely edit hundreds of files causes rapid entropy that erases initial velocity gains within 3 to 5 sprints.</p>
<p>Under <code>appssv-v2</code>'s (<code>2a9d100</code>) physical 4-quadrant isolation, engineers maintain just <strong>86 truth files (5,992 lines: 15 structure/contract YAML + 71 EARS behavior specs)</strong> and <strong>38 governed handwritten production files (2,275 lines)</strong> to operate 8 aggregates, 59 commands, 85 events, 14 read models, 5 Akka Typed deadline schedulers, and 4 Monarch persistent batch pipelines. The remaining 497 production scaffold files (21,849 lines) and 94 locked specification test files (19,726 lines, 986 generated cases) are deterministically compiled and protected by SHA-256 manifests (6.94× total truth leverage; 11.2× against the 15 YAML structure files)—preventing AI agents from either weakening assertions to game acceptance or leaking domain logic into infrastructure.</p>

<figure class="chart-fig">
<div class="fig-title">88.9% of all governed code compiles deterministically, capping production handwritten &amp; AI risk at 9.43%</div>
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
<text x="172" y="106" text-anchor="end" font-size="12" class="chart-mono chart-tick" fill="#686052">truth/ (86 files)</text>
<rect x="185" y="70" width="94" height="36" fill="#795108"/>
<text x="289" y="93" font-size="14" font-weight="600" class="chart-mono" fill="#795108">5,992 LOC (15 YAML + 71 EARS)</text>

<text x="172" y="168" text-anchor="end" font-size="14" font-weight="600" class="chart-label" fill="#1c1913">Production Scala</text>
<text x="172" y="186" text-anchor="end" font-size="12" class="chart-mono chart-tick" fill="#686052">535 files · 90.6% gen</text>
<rect x="185" y="150" width="343" height="36" fill="#1e5f54"/>
<rect x="528" y="150" width="36" height="36" fill="#b3371c"/>
<text x="356" y="173" text-anchor="middle" font-size="13" font-weight="600" fill="#ffffff">21,849</text>
<text x="572" y="173" font-size="13" font-weight="600" class="chart-mono" fill="#b3371c">+2,275</text>

<text x="172" y="248" text-anchor="end" font-size="14" font-weight="600" class="chart-label" fill="#1c1913">Verification &amp; E2E</text>
<text x="172" y="266" text-anchor="end" font-size="12" class="chart-mono chart-tick" fill="#686052">106 files · 87.1% locked</text>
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
<text x="405" y="338" text-anchor="middle" font-size="13" class="chart-mono chart-tick" fill="#686052">Lines of code (LOC)</text>
</svg>
<figcaption>Source: Empirical run of <code>truthsrc scorecard-v2</code> on appssv-v2 (commit 2a9d100, Canonical SHA-256 <code>467b51056b1e</code>) on 2026-12-01. Verification code combines generated-tests/scala (19,726 LOC), handwritten/test (2,352 LOC), and local-e2e (562 LOC).</figcaption>
</figure>
</section>

<section class="sec" id="executive-scorecard">
<h2>Six-Dimension Executive Quality Control Scorecard (Post-Closure)</h2>
<p>Reporting software quality to a board or investment committee requires translating engineering internals into six auditable operating controls: accurate functional delivery, zero-slop discipline, architectural purity, R&amp;D cost leverage, lead-time compression, and predictable quality underwriting. The table below reflects the live post-closure state across workstreams W1–W5 as of 2026-12-01:</p>

<div class="article-table">
<table>
<thead>
<tr>
<th>Control Dimension</th>
<th>Primary Control Mechanism</th>
<th>Measured Evidence (appssv-v2 @ 2a9d100)</th>
<th>Closure &amp; Residual Posture</th>
</tr>
</thead>
<tbody>
<tr>
<td><strong>Accurate Delivery</strong></td>
<td>EARS specs → Z3 formal witnesses (incl. GL-25 post-state invariants) → auto-generated signoff docs &amp; locked spec tests.</td>
<td>71 behaviors, 348 rules, <strong>94 axioms</strong> (8/8 aggregates covered), <strong>10 parameterized <code>deadlines</code></strong>, and 160 signoff artifacts mapped 1:1.</td>
<td><strong>Closed (W2/W3):</strong> <code>PreBatchExecution</code> (11 axioms) and <code>TotalQuota</code> (4 axioms) guarded; all 5 Akka Timer schedulers verified live.</td>
</tr>
<tr>
<td><strong>Zero AI Slop</strong></td>
<td>Deterministic compilation replaces boilerplate; 4-quadrant isolation; SHA-256 test locks + handwritten mutation gate.</td>
<td><strong>88.9%</strong> deterministic LOC; 165 hash-locked test artifacts; Domain mutation <strong>12/12 (100%)</strong>, Handwritten mutation <strong>24/24 (100%)</strong>; toolchain lint 637 files / 0 issues.</td>
<td><strong>Closed (W4):</strong> Handwritten mutation gate immediately caught 4 vacuous assertions on first run (83.33% → 100%), fixing <code>SHALL succeed-empty</code> emission upstream.</td>
</tr>
<tr>
<td><strong>Clean Decoupling</strong></td>
<td>Onion-architecture gates physically separate domain, orchestration, and Play / Monarch / SQL infra.</td>
<td><strong>535 / 535</strong> governed files pass <code>audit-coverage-v2</code> (100%, 0 diagnostics); Onion 489/489 &amp; Testability 62/62 pass; all 5 Protocol/Extern TCKs active in CI.</td>
<td><strong>Low (Controlled):</strong> Boundaries are enforced mechanically and full protocol TCKs now run on every CI build.</td>
</tr>
<tr>
<td><strong>Low R&amp;D Cost</strong></td>
<td>Upfront compiler CapEx amortized across multiple downstream repos (<code>appssv-v2</code>, <code>bankwealth</code>); handwritten production capped at <strong>9.43%</strong>.</td>
<td>6.94× full-truth leverage (11.2× YAML structure leverage); handwritten glue stable at 38 files (17 read models, 12 StoryImpls, etc.).</td>
<td><strong>Controlled:</strong> New compiler gates (GL-25, <code>deadlines.commandArgs</code>, handwritten mutation, <code>scorecard-v2</code>) amortize automatically across all downstream repos.</td>
</tr>
<tr>
<td><strong>Short Lead Time</strong></td>
<td>Truth edits recompile production code and matching spec tests in one pass; one-command Docker real-DB harness.</td>
<td><code>run-docker-smoke.sh</code> boots Play + MongoDB + PostgreSQL and passes <strong>CASE 1–6 + 4 Stage-4 suites (7/7 tests)</strong> end-to-end.</td>
<td><strong>Closed (W5):</strong> Real-DB Docker E2E expanded from <code>SalaryPlan</code>-only to all 8 aggregates and all 4 Monarch pipelines with crash-resume proof.</td>
</tr>
<tr>
<td><strong>Predictable Quality</strong></td>
<td>Static gates + Z3 solver + Scoverage + dual mutation gates + crash-resume TCK + real-DB E2E + automated KPI scorecard.</td>
<td>102 test suites / <strong>1,001 cases</strong> executed by CI (0 failures); Scoverage handwritten <strong>87.05% stmt / 78.17% branch</strong>; <code>scorecard-v2</code> <strong>4/4 PASS</strong>.</td>
<td><strong>Closed (W1/W4):</strong> Prior 23.4% CI allowlist eliminated; standard JVM CI runs all non-Docker suites while Docker-enabled runners execute <code>run-docker-smoke.sh</code>.</td>
</tr>
</tbody>
</table>
</div>
</section>

<section class="sec" id="unit-economics">
<h2>Unit Economics: Why Compiler-Heavy, Glue-Light Architecture Drives Valuation Elasticity</h2>
<p>For investors evaluating an engineering platform, the real question is never how fast Slice 1 ships—it is <strong>whether the organization stalls under maintenance drag when scaling to Slice 10 and Product Line 3</strong>.</p>
<p>Unconstrained AI coding looks cheap on Day 1, but each new slice compounds implicit coupling and regression debt, driving nonlinear review and rework costs between Slice 4 and Slice 10. A truth-compiled control plane fronts its fixed capital into the compiler and formal model; past the break-even point, marginal cost per slice flattens to truth modeling plus a bounded &lt;10% glue surface, keeping quality and lead time predictable as complexity grows.</p>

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
<text x="618" y="154" text-anchor="end" font-size="14" font-weight="600" fill="#1e5f54">Truth-compiled control plane (&lt;10% bounded glue)</text>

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
<figcaption>Note: Illustrative unit-economics model (not an audited financial ledger). Curve geometry reflects Slopcode Bench's multi-checkpoint decay pattern paired with appssv-v2's (2a9d100) measured 6.94× full-truth leverage (11.2× YAML leverage) and 9.43% handwritten production surface.</figcaption>
</figure>
</section>

<section class="sec" id="structural-governance">
<h2>Preventing Asset Depreciation: Three Mechanical Constraints Replacing Tribal Knowledge</h2>
<p>The quietest form of software asset depreciation is not an outage—it is <strong>key-person risk where nobody dares modify the codebase after a lead engineer leaves</strong>. This control plane replaces tribal heroics with three enforceable institutional rules:</p>
<ul>
<li><strong>Front-Loaded Alignment (Specs as Executable Contracts):</strong> Business rules live in 86 truth files, 94 invariant axioms, and 160 signoff artifacts rather than meeting notes; Z3 exposes both pre-state and post-state (GL-25) logical contradictions at compile time before a single line of production code ships.</li>
<li><strong>Mechanical Decoupling (Enforced Layer Boundaries):</strong> Domain state, Monarch durable orchestration, Akka deadline timers, Play HTTP transport, and external SFTP/API adapters are physically quarantined; 535/535 coverage auditing and Onion gates fail builds automatically on forbidden cross-layer imports.</li>
<li><strong>Auditable AI Output (Proven Backpressure Against Self-Gaming):</strong> Generation and verification are strictly decoupled, with 986 specification tests sealed under SHA-256 hashes alongside handwritten mutation and Scoverage gates. On their very first live run on 2026-12-01, these two new gates caught two real latent defects: vacuous assertions in generated <code>SHALL succeed-empty</code> application specs (which let 4 boundary mutants survive; fixing the emitter lifted handwritten mutation kill rate from 83.33% to <strong>100%</strong>) and 0%-covered handwritten snapshot providers (adding tests lifted handwritten statement coverage from 69.25% to <strong>87.05%</strong>).</li>
</ul>
</section>

<section class="sec" id="risk-underwriting">
<h2>Due-Diligence Closure Report: All Five Control Exposures Closed &amp; Verified (5/5)</h2>
<p>Our initial 2026-11-30 due-diligence brief highlighted a classic <strong>"built weapons not yet wired into CI"</strong> posture and plotted five control gaps by remediation effort versus risk. As of 2026-12-01 (<code>appssv-v2 @ 2a9d100</code> + <code>metarch-truthsrc @ 85c4e33</code>), all five gaps have been wired, closed, and codified into a single executable release gate (<code>truthsrc scorecard-v2</code>):</p>

<figure class="chart-fig">
<div class="fig-title">All five due-diligence exposures (W1–W5) are now closed and empirically verified</div>
<svg viewBox="0 0 700 400" width="100%" role="img" aria-label="2x2 risk underwriting quadrant showing all five control gaps closed and verified">
<rect x="100" y="46" width="270" height="137" fill="#dcece6" fill-opacity="0.55"/>
<rect x="370" y="46" width="270" height="137" fill="#e6efe9" fill-opacity="0.55"/>

<line x1="100" y1="320" x2="640" y2="320" class="chart-axis" stroke="#1c1913" stroke-width="1.2"/>
<line x1="100" y1="46" x2="100" y2="320" class="chart-axis" stroke="#1c1913" stroke-width="1.2"/>
<line x1="370" y1="46" x2="370" y2="320" stroke="#b9b09a" stroke-width="1" stroke-dasharray="4 4"/>
<line x1="100" y1="183" x2="640" y2="183" stroke="#b9b09a" stroke-width="1" stroke-dasharray="4 4"/>

<text x="114" y="68" font-size="13" font-weight="600" fill="#1e5f54">Immediate Priority (All Closed)</text>
<text x="626" y="68" text-anchor="end" font-size="13" font-weight="600" fill="#1e5f54">Deep Engineering Tracks (All Closed)</text>
<text x="114" y="306" font-size="12" class="chart-mono chart-tick" fill="#686052">Spec Hygiene (Closed)</text>
<text x="626" y="306" text-anchor="end" font-size="12" class="chart-mono chart-tick" fill="#686052">Longer-Term Capability</text>

<circle cx="148" cy="94" r="9" fill="#1e5f54"/>
<text x="164" y="92" font-size="14" font-weight="600" class="chart-label" fill="#1c1913">W1. Full CI test suite [CLOSED]</text>
<text x="164" y="109" font-size="12" class="chart-mono chart-tick" fill="#1e5f54">23.4% → 100% (102 suites / 1,001 cases, 0 fail)</text>

<circle cx="205" cy="144" r="8" fill="#1e5f54"/>
<text x="221" y="142" font-size="14" font-weight="600" class="chart-label" fill="#1c1913">W2. Zero-axiom invariants [CLOSED]</text>
<text x="221" y="159" font-size="12" class="chart-mono chart-tick" fill="#1e5f54">8/8 aggregates covered (94 axioms, 0 gaps)</text>

<circle cx="408" cy="112" r="8" fill="#1e5f54"/>
<text x="424" y="110" font-size="14" font-weight="600" class="chart-label" fill="#1c1913">W4. Mutation &amp; Scoverage [CLOSED]</text>
<text x="424" y="127" font-size="12" class="chart-mono chart-tick" fill="#1e5f54">HW 87.05% stmt · 100% dual mut · scorecard-v2</text>

<circle cx="418" cy="162" r="8" fill="#1e5f54"/>
<text x="434" y="160" font-size="14" font-weight="600" class="chart-label" fill="#1c1913">W5. Full real-DB Docker E2E [CLOSED]</text>
<text x="434" y="177" font-size="12" class="chart-mono chart-tick" fill="#1e5f54">8 aggregates + 4 Monarch pipelines (7/7 PASS)</text>

<circle cx="205" cy="236" r="8" fill="#1e5f54"/>
<text x="221" y="234" font-size="14" font-weight="600" class="chart-label" fill="#1c1913">W3. Deadlines &amp; GL-25 [CLOSED]</text>
<text x="221" y="251" font-size="12" class="chart-mono chart-tick" fill="#1e5f54">10 parameterized deadlines + post-state Z3 + timers</text>

<text x="100" y="344" text-anchor="start" font-size="13" class="chart-mono chart-tick" fill="#686052">Hours / 1 day</text>
<text x="640" y="344" text-anchor="end" font-size="13" class="chart-mono chart-tick" fill="#686052">Multi-day engineering</text>
<text x="370" y="372" text-anchor="middle" font-size="13" class="chart-mono chart-tick" fill="#686052">Engineering effort invested to close exposure</text>

<text x="86" y="316" text-anchor="end" font-size="13" class="chart-mono chart-tick" fill="#686052">Low</text>
<text x="86" y="54" text-anchor="end" font-size="13" class="chart-mono chart-tick" fill="#686052">High</text>
<text x="34" y="183" text-anchor="middle" font-size="13" class="chart-mono chart-tick" fill="#686052" transform="rotate(-90 34 183)">Prior delivery certainty &amp; incident risk exposure</text>
</svg>
<figcaption>Verification basis: 2026-12-01 runs on appssv-v2 (2a9d100) and metarch-truthsrc (85c4e33) covering <code>verify-v2 --strict --mutation-gate --handwritten-mutation-gate</code>, <code>sbt coverage test</code>, <code>scorecard-v2</code>, and live <code>run-docker-smoke.sh</code>.</figcaption>
</figure>

<h3>Automated Four-KPI Executive Gate Output (<code>truthsrc scorecard-v2</code>)</h3>
<div class="article-table">
<table>
<thead>
<tr>
<th>Executive KPI</th>
<th>Gate Status</th>
<th>2026-12-01 Measured (2a9d100)</th>
<th>Release Threshold</th>
</tr>
</thead>
<tbody>
<tr>
<td><strong>1. Generated Code Ratio</strong></td>
<td><strong>PASS</strong></td>
<td><strong>88.9%</strong> (6.94× full-truth leverage; 9.43% handwritten production)</td>
<td><code>&gt;= 85%</code></td>
</tr>
<tr>
<td><strong>2. CI Effective Execution</strong></td>
<td><strong>PASS</strong></td>
<td>Full <code>sbt test</code> = true, restrictive <code>testOnly</code> = false (JUnit 1,001 cases, 0 fail)</td>
<td><code>100%</code> (no allowlist)</td>
</tr>
<tr>
<td><strong>3. Core Aggregate Axiom Coverage</strong></td>
<td><strong>PASS</strong></td>
<td><strong>100%</strong> (8/8 aggregates, 94 axioms, 10 parameterized <code>deadlines</code>)</td>
<td><code>100%</code> (0 zero-axiom)</td>
</tr>
<tr>
<td><strong>4. Handwritten Quality Defense</strong></td>
<td><strong>PASS</strong></td>
<td>Scoverage HW <strong>87.05% stmt / 78.17% branch</strong> · Domain Mut <strong>100%</strong> · HW Mut <strong>100%</strong></td>
<td>HW Stmt <code>&gt;= 80%</code>, Domain Mut <code>= 100%</code>, HW Mut <code>&gt;= 85%</code></td>
</tr>
</tbody>
</table>
</div>
</section>

<section class="sec" id="boardroom-takeaway">
<div class="verdict-grid">
<div class="verdict-left">
<h2>Operating Levers for Management</h2>
<p>Executives do not need to read Scala to govern engineering quality. Every release now emits a single auditable signoff board—<code>signoff/quality-scorecard.md</code> via <code>truthsrc scorecard-v2</code>—enforcing four hard gates: <strong>≥85% deterministic generation share</strong> (88.9% actual), <strong>100% CI suite execution</strong> (1,001 cases, 0 failures), <strong>100% core aggregate axiom coverage</strong> (8/8 aggregates), and <strong>handwritten-zone Scoverage + mutation kill rates</strong> (87.05% stmt / 100% kill).</p>
</div>
<div class="verdict-right">
<h2>Valuation Thesis for Investors</h2>
<p>The defensible moat is not "using AI to write code"—it is <strong>industrial-grade, wired-and-running backpressure that turns AI speed into auditable enterprise assets</strong>. While competitors accumulate unmaintainable slop across sprints, teams equipped with truth compilers, formal solvers, dual mutation gates, and automated executive scorecards compound margin, delivery speed, and compliance credibility with every new business slice.</p>
<blockquote>"When the marginal cost of generating code falls toward zero, software gross margins and valuation are no longer decided by coding speed—they are decided by the quality control system that deterministically turns business intent into slop-free, decoupled, auditable assets."</blockquote>
</div>
</div>
</section>
<section class="sources-sec" id="sources">
<h2>Sources &amp; Empirical Grounding</h2>
<ol>
<li><a href="https://github.com/co-arising/appssv-v2">co-arising/appssv-v2</a> (initial audit <code>f259626</code>, 2026-11-30 → closure commit <code>2a9d100</code>, 2026-12-01): Empirical source for 4-quadrant LOC counts, 102 test suites / 1,001 cases, full CI workflow, 8/8 aggregate axioms &amp; 10 <code>deadlines</code>, <code>signoff/quality-scorecard.md</code>, and live Docker real-DB E2E runs.</li>
<li><a href="https://github.com/co-arising/metarch-truthsrc">co-arising/metarch-truthsrc</a> (initial audit <code>f90fc1a</code>, 2026-11-30 → closure commit <code>85c4e33</code>, 2026-12-01): Empirical source for the v2.1 deterministic compiler, GL-25 post-state Z3 witnesses, <code>deadlines[].commandArgs</code>, handwritten mutation gate, Scoverage 2.2.2 handwritten split, and <code>truthsrc scorecard-v2</code>.</li>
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
