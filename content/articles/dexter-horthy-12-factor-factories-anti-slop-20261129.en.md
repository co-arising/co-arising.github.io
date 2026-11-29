# Pressure in Both Directions & 12 Anti-Slop Rules for Software Factories: Dexter Horthy's Talk Mapped Against co-arising's 79 Verified Bugs

A deep technical observation of Dexter Horthy's (Factory, formerly HumanLayer CEO) S-tier AI Engineer CODE 2026 talk, *A software factory needs pressure in both directions*: unpacking all 12 rules for a software factory that doesn't ship slop, Slopcode Bench's empirical codebase-evolution numbers, and the Anti-Slop Manifesto (`slopmanifesto.com`), mapped directly against all 79 empirically verified bugs in `metarch-truthsrc` to identify concrete fixes we already validated and four upgrades to adopt next (as of 2026-11-29).

<div class="co-report co-taxonomy">

<div class="verdict">
<p><strong>Core Takeaway:</strong> An "AI software factory" does not discard 30 years of software engineering for an unmanned black box. Replacing the human builder with a coding agent collapses implementation from days to minutes—which makes strengthening <strong>backpressure</strong> mandatory. Frontier models excel at greenfield demos, yet score only <strong>15%–16.3%</strong> on Slopcode Bench when evolving a codebase across successive checkpoints.</p>
<p><strong>Direct Intersection with co-arising's 79 Bugs:</strong> Horthy's Rules #1, #6, #7, #10, and #12 map directly onto our top four failure modes in <code>metarch-truthsrc</code>—<strong>Config-Equals-Runtime Illusion</strong> (fixed only by live-process black-box testing), <strong>Fail-Open / Silent Fallback Bias</strong> (fixed by deterministic linters, never prompts), <strong>Cross-Stage Semantic Drift</strong> (verification cannot be bought off the shelf), and <strong>compounding real-PRD failures into permanent evals</strong>.</p>
</div>

<section class="hero-strip" id="co-metrics" aria-label="Key empirical metrics">
<div>
<div class="metric-val amber">15–16.3%</div>
<div class="metric-label">Slopcode Bench strict solve rate on multi-checkpoint codebase evolution (GPT-5.5 15% · Astra 16.3%)</div>
</div>
<div>
<div class="metric-val">30%</div>
<div class="metric-label">Pull requests merging without review (Pharos study), alongside rising incidents per PR and bugs per developer</div>
</div>
<div>
<div class="metric-val teal">12 Rules</div>
<div class="metric-label">12-Factor Software Factory practices balancing Forward Pressure (auto-intake) with Backpressure (auto-vetting)</div>
</div>
<div>
<div class="metric-val">79 Bugs</div>
<div class="metric-label">Full-cycle verified defects in <code>metarch-truthsrc</code>—confirming that verification and human judgment cannot be outsourced</div>
</div>
</section>

<section class="sec" id="bidirectional-pressure">
<h2>Why Unmanned "Dark Factories" Ship Slop: Bidirectional Pressure &amp; Slopcode Bench</h2>
<p>In his <a href="https://ai.engineer/code/2026/talks/dexter-horthy">AI Engineer CODE 2026 main-stage talk</a> (<a href="https://www.youtube.com/watch?v=-NFMsM2y0Vk">standalone recording</a> / <a href="https://www.youtube.com/watch?v=y9JtCCZP2MQ&amp;t=29748s">Day 2 livestream at 8:15:48</a>), Dexter Horthy reframes the "software factory" hype around a simple truth: pre-AI engineering already ran a software factory—work enters a tracker, someone builds and tests it, opens a PR, CI runs checks, humans review, canaries and feature flags gate rollout, and monitoring feeds incidents back to the team.</p>
<p>Making that loop agentic swaps one stage: <em>an agent builds the thing</em>. The danger arises because generation speed explodes while review and testing stay slow. Cranking up <strong>Forward Pressure</strong>—routing every feature request and 3 a.m. incident straight into agent swarms—without matching <strong>Backpressure</strong> simply floods reviewers with unverified diffs.</p>
<p>Jointly released with Gabe Orlanski's lab at the University of Wisconsin, <strong>Slopcode Bench</strong> backs this up with hard numbers. Unlike isolated one-shot benchmarks such as SWE-bench (~85% saturated), Slopcode Bench hands a model its own codebase across successive requirement checkpoints and evaluates it against <strong>200 custom code-quality rules</strong> (cyclomatic complexity, lines per symbol, duplication, and library/interface design). Frontier models score only <strong>15%–16.3%</strong>—and bad habits even amplify across model generations (such as reverting to <code>%s</code> formatting in Python 3 or rewriting existing libraries instead of reusing them).</p>

<figure class="chart-fig">
<div class="fig-title">Bidirectional-pressure software factory: Forward Pressure starts work while 6-layer Backpressure forces autonomous self-healing</div>
<svg viewBox="0 0 700 280" width="100%" role="img" aria-label="Bidirectional pressure software factory diagram showing forward pressure, agent build, multi-layer backpressure, and human judgment">
<rect x="16" y="34" width="150" height="54" rx="4" class="svg-hm-mid" fill="#d9e8e2" stroke="#1e5f54" stroke-width="1.4"/>
<text x="91" y="57" text-anchor="middle" font-size="13" font-weight="600" class="svg-label" fill="#1c1913">Forward Pressure</text>
<text x="91" y="76" text-anchor="middle" font-size="11.5" class="svg-sub" fill="#686052">PRD / Tracker / 3AM Page</text>

<line x1="166" y1="61" x2="218" y2="61" class="svg-axis" stroke="#1c1913" stroke-width="1.4"/>
<polygon points="218,56 228,61 218,66" fill="#1c1913"/>

<rect x="230" y="24" width="166" height="74" rx="4" class="svg-bar-wave9" fill="#2563eb"/>
<text x="313" y="55" text-anchor="middle" font-size="14" font-weight="700" class="svg-on-bar" fill="#ffffff">Agent Build / Emit</text>
<text x="313" y="76" text-anchor="middle" font-size="11.5" class="svg-on-bar" fill="#ffffff">Minutes-scale diff output</text>

<line x1="396" y1="61" x2="448" y2="61" class="svg-axis" stroke="#1c1913" stroke-width="1.4"/>
<polygon points="448,56 458,61 448,66" fill="#1c1913"/>

<rect x="460" y="24" width="224" height="74" rx="4" class="svg-bar-roadshow" fill="#1e5f54"/>
<text x="572" y="53" text-anchor="middle" font-size="13.5" font-weight="700" class="svg-on-bar" fill="#ffffff">Human Judgment (Alpha)</text>
<text x="572" y="74" text-anchor="middle" font-size="11.5" class="svg-on-bar" fill="#ffffff">Plans · Architecture · Outcomes</text>

<rect x="230" y="148" width="454" height="104" rx="4" class="svg-hm-low" fill="#ede8dc" stroke="#b45309" stroke-width="1.6"/>
<text x="457" y="173" text-anchor="middle" font-size="13.5" font-weight="700" fill="#b45309">Backpressure: Agents hill-climb autonomously before human review</text>

<rect x="248" y="188" width="130" height="48" rx="3" class="svg-bar-diff" fill="#b45309"/>
<text x="313" y="209" text-anchor="middle" font-size="12" font-weight="600" class="svg-on-bar" fill="#ffffff">Deterministic Lint</text>
<text x="313" y="226" text-anchor="middle" font-size="10.5" class="svg-on-bar" fill="#ffffff">anti-slop · proto-compat</text>

<rect x="392" y="188" width="130" height="48" rx="3" class="svg-bar-diff" fill="#b45309"/>
<text x="457" y="209" text-anchor="middle" font-size="12" font-weight="600" class="svg-on-bar" fill="#ffffff">Formal &amp; Diff Proofs</text>
<text x="457" y="226" text-anchor="middle" font-size="10.5" class="svg-on-bar" fill="#ffffff">Z3 · Pairwise · Real JVM</text>

<rect x="536" y="188" width="130" height="48" rx="3" class="svg-bar-diff" fill="#b45309"/>
<text x="601" y="209" text-anchor="middle" font-size="12" font-weight="600" class="svg-on-bar" fill="#ffffff">Live-Process E2E</text>
<text x="601" y="226" text-anchor="middle" font-size="10.5" class="svg-on-bar" fill="#ffffff">Play E2E · Browser · curl</text>

<path d="M 313 148 L 313 104" fill="none" stroke="#b45309" stroke-width="1.8" stroke-dasharray="4 3"/>
<polygon points="308,108 313,98 318,108" fill="#b45309"/>
<path d="M 572 98 L 572 142" fill="none" stroke="#1e5f54" stroke-width="1.5"/>
<polygon points="567,138 572,148 577,138" fill="#1e5f54"/>
</svg>
<figcaption>Synthesized from Dexter Horthy's bidirectional-pressure model and <code>metarch-truthsrc</code>'s 6-layer verification loop.</figcaption>
</figure>
</section>

<section class="sec" id="twelve-rules">
<h2>All 12 Software Factory Rules Mapped Against co-arising's 79 Verified Bugs</h2>
<p>Horthy distills practical software-factory engineering into <strong>12 concrete rules</strong> (*12 Rules for a Software Factory That Doesn't Ship Slop*). The table below breaks down each rule and maps it directly onto our empirical findings across 66 artifact types and 79 verified bugs in <code>metarch-truthsrc</code>:</p>

<div class="article-table">
<table>
<thead>
<tr>
<th>#</th>
<th>Rule</th>
<th>Core Mechanism</th>
<th>Mapping to co-arising's 79 Bugs</th>
</tr>
</thead>
<tbody>
<tr>
<td class="num">01</td>
<td><strong>Loops = Forward Pressure + Backpressure</strong></td>
<td>Forward pressure initiates work automatically (features, 3 a.m. incident PRs); backpressure (agent review, CI, linters, formal verification) forces autonomous self-correction before human review.</td>
<td><span class="tag-ears">Strong Match</span> · All 79 bugs lived in our compiler/generator zone; unit tests alone failed, requiring 6 orthogonal backpressure layers (Lint + Z3 + Pairwise + Metamorphic + Real JVM + Play E2E).</td>
</tr>
<tr>
<td class="num">02</td>
<td><strong>Know your enemy</strong></td>
<td>Recognize that unattended models degrade evolving codebases (15%–16.3% on Slopcode Bench); for software meant to survive 3–6+ months, humans must preserve system understanding.</td>
<td><span class="tag-ears">Strong Match</span> · Locking 81.8% (54/66) of deterministic scaffold into read-only <code>generated-scaffold/</code> and isolating only 8 <code>@cloze</code> slots prevents incremental architectural rot.</td>
</tr>
<tr>
<td class="num">03</td>
<td><strong>Plan before you build</strong></td>
<td>Even when generation takes minutes, verification and rework still take hours; upfront architectural alignment shrinks rework probability.</td>
<td><span class="tag-ears">Strong Match</span> · Controlled EARS Truth specs + Z3 satisfiability proofs turn informal planning into a machine-checked pre-build contract.</td>
</tr>
<tr>
<td class="num">04</td>
<td><strong>Calibrate by Expected Pain</strong></td>
<td><code>Expected Pain = P(change) × Cost(change)</code>. Don't write a 6-hour spec for a button color, but invest heavily in database schemas and wire contracts.</td>
<td><span class="tag-ears">Direct Fit</span> · Explains why Proto3 schemas, DDL, event contracts, and L1 invariants warrant strict EARS + <code>proto-compat</code> gates while low-stakes UI stays lightweight.</td>
</tr>
<tr>
<td class="num">05</td>
<td><strong>Align visually</strong></td>
<td>Human brains evolved millions of years for vision and only 5,000 for text; use visual tools like <code>show-me</code> (~40k installs) to render HTML mockups, tables, and charts instead of text walls.</td>
<td><span class="tag-cloze">Adopt Next</span> · Building on our 11-diagram offline <code>atlas.html</code>, we can surface visual lineage graphs and structural diff cards before code generation.</td>
</tr>
<tr>
<td class="num">06</td>
<td><strong>Help agents test their work</strong></td>
<td>Give agents browsers, screenshots, video, <code>curl</code>, or real device builds so they observe actual execution rather than assuming text output means working software.</td>
<td><span class="tag-ears">Direct Cure</span> · Directly cures our <strong>Config-Equals-Runtime Illusion</strong>: <code>0021</code> live Play E2E caught inactive <code>CSRFFilter</code> on its first run; <code>0017</code> real <code>scalac 2.13</code> caught 4 real compile/semantic bugs.</td>
</tr>
<tr>
<td class="num">07</td>
<td><strong>Fight slop with deterministic linters</strong></td>
<td>Encode recurring review feedback into deterministic linters (<a href="https://github.com/dmmulroy/anti-slop">dmmulroy/anti-slop</a> 100+ Oxlint rules, Factory ESLint plugin, Slopcode 200 rules) instead of hoping prompts stick.</td>
<td><span class="tag-ears">Direct Cure</span> · Directly cures our <strong>Fail-Open Bias</strong> (<code>.getOrElse(Zero)</code>, silent <code>Try.toOption</code>, orphan <code>app/</code>) and mirrors the 9 ESLint catches fixed in patch <code>0024</code>.</td>
</tr>
<tr>
<td class="num">08</td>
<td><strong>Slop is a tool</strong></td>
<td>Rough prototypes, side projects, and flag-gated experiments are fine when they answer a product question quickly; slop is harmful only when it undermines maintainability.</td>
<td><span class="tag-cloze">Adopt Next</span> · Explicitly separate exploratory prototypes from hardened compiler trunks so heavy gates never stall early discovery.</td>
</tr>
<tr>
<td class="num">09</td>
<td><strong>Give models a feature flagging system</strong></td>
<td>Integrate PostHog, Statsig, or LaunchDarkly so agents can ship experiments safely behind flags and evaluate real outcomes.</td>
<td><span class="tag-cloze">Adopt Next</span> · Gate evolving compiler features (e.g., cross-aggregate Saga bridges, bilingual EARS) behind explicit feature flags.</td>
</tr>
<tr>
<td class="num">10</td>
<td><strong>Compound over time (Eval everything)</strong></td>
<td>Convert every past session failure and workaround into a permanent automated eval so the factory compounds instead of paying twice for the same bug.</td>
<td><span class="tag-ears">Strong Match</span> · Friday roadshow's 13 real-PRD failures compounded into 42 <code>test:wave9</code> cases, 71 differential/metamorphic cases, and 900-step stateful traces.</td>
</tr>
<tr>
<td class="num">11</td>
<td><strong>Unify your forge</strong></td>
<td>Stop copy-pasting AI replies across Slack; co-locate designs, decisions, sessions, and code in one unified forge so the next human or agent recovers *why* a choice was made.</td>
<td><span class="tag-ears">Isomorphic</span> · <code>co-arising</code>'s <code>@knowledge</code> bidirectional anchors, <code>canonical-v2.json</code>, and <code>knowledge.sqlite</code> bind business intent directly beside every generated line.</td>
</tr>
<tr>
<td class="num">12</td>
<td><strong>You can't buy everything</strong></td>
<td>VMs, dev environments, harnesses, and control planes can be bought or assembled, but <strong>verification of your own code is irreducibly yours</strong>—no vendor black box knows your domain invariants.</td>
<td><span class="tag-ears">Core Thesis</span> · No off-the-shelf tool can prove <code>EARS → SMT → Scala</code> equivalence, ReadSide merge safety, or <code>lib/v2/lineage.mjs</code> soundness; domain verification must be built in-house.</td>
</tr>
</tbody>
</table>
</div>
</section>

<section class="sec" id="anti-slop-manifesto">
<h2>The Anti-Slop Manifesto: Why Fighting Slop Is an Engineering Imperative</h2>
<p>Horthy closed by announcing <a href="https://slopmanifesto.com">slopmanifesto.com</a>, co-authored with summit organizers Swyx, Philipp, and signers across OpenAI, ZoomInfo, and the wider community. Rather than rejecting AI, the manifesto defines slop in sharp economic terms: <strong>"Slop is when we put less effort into producing something than we ask the consumer on the other end to spend understanding it."</strong></p>

<div class="cols-3">
<div class="col-item">
<h3>Two Economic Laws of Slop</h3>
<ul class="clean">
<li><strong>Asymmetry</strong>: Producing a 1,000-line PR or 10-page doc costs near zero, while the human effort to review and understand it remains constant—shifting work from sender to reader.</li>
<li><strong>Compounding</strong>: Every unreviewed workaround left in code, chat, or docs gets read and copied by the next agent, eroding both quality and the team's will to fight back.</li>
</ul>
</div>
<div class="col-item">
<h3>Five Core Values</h3>
<ul class="clean">
<li><strong>Outcomes over outputs</strong>.</li>
<li><strong>Understanding over speed</strong>.</li>
<li><strong>Our own thinking over a model's first draft</strong>.</li>
<li><strong>Better work over easier work</strong>.</li>
<li><strong>Improving the system over patching outputs</strong>.</li>
</ul>
</div>
<div class="col-item">
<h3>Practitioner Commitments</h3>
<ul class="clean">
<li><strong>Do your own thinking</strong>: Study prior art and existing code first; own the intent, taste, and consequences of what ships.</li>
<li><strong>Disclose and vet</strong>: Make agent authorship clear and verify quality before dropping output into Slack, email, or a PR.</li>
<li><strong>Push back kindly</strong>: When someone sends unreviewed slop, ask them empathetically to review it first.</li>
</ul>
</div>
</div>

<blockquote class="pull">
"AI cannot replace human judgment. It can only amplify our judgment, or maybe perhaps our lack of judgment in certain cases." — Dexter Horthy, AI Engineer CODE 2026
</blockquote>
</section>

<div class="ed-band" id="co-arising-mapping">
<h2>Back to Our 79 Bugs: Direct Solutions Validated &amp; Four Concrete Next Upgrades</h2>
<p>Placing Horthy's 12 rules side-by-side with our <a href="/articles/metarch-truthsrc-artifact-bug-taxonomy-20261128/">66-artifact &amp; 79-bug taxonomy</a> makes one thing unmistakable: most of our toughest defects were manifestations of high forward pressure hitting a localized backpressure gap. At the same time, his framework highlights four immediate upgrades for <code>co-arising</code>:</p>

<div class="cols-2">
<div class="col-item">
<h3>1. Four Bug Classes Already Directly Solved</h3>
<ul class="clean">
<li><strong>Config-Equals-Runtime Illusion → Rule #6 (Test live execution)</strong>: Inactive <code>CSRFFilter</code> and stubbed Saga modules prove that config presence is never runtime proof—live Play E2E (<code>0021</code>) and real <code>scalac 2.13</code> execution (<code>0017</code>) are non-negotiable.</li>
<li><strong>Fail-Open Bias → Rule #7 (Deterministic anti-slop linters)</strong>: AI defaults to <code>.getOrElse(Zero)</code> and silent <code>Try.toOption</code>. Vendored deterministic lint rules (like <a href="https://github.com/dmmulroy/anti-slop">dmmulroy/anti-slop</a>) plus <code>proto-compat</code> lock these out permanently.</li>
<li><strong>Cross-Stage Semantic Drift → Rules #1 &amp; #12 (In-house verification)</strong>: No generic vendor can verify five-stage EARS→SMT→Scala fidelity; our Pairwise + metamorphic + 900-step JVM trace suite is our irreducibly bespoke backpressure.</li>
<li><strong>Real-PRD Roadshow Landmines → Rule #10 (Compound into evals)</strong>: All 13 Friday roadshow failures (including <code>8950ba3</code> lineage FP and 2D Map recursion) now live permanently inside <code>test:wave9</code> and <code>check-v2 --sync</code>.</li>
</ul>
</div>
<div class="col-item">
<h3>2. Four Concrete Upgrades to Adopt Next</h3>
<ul class="clean">
<li><strong>Vendor dedicated JS &amp; Scala <code>anti-slop</code> rule sets</strong>: Follow Dillon Mulroy's vendored-rules model to ban <code>.getOrElse(Zero)</code>, silent <code>Try.toOption</code>, nested ternaries, and stubbed modules across both generator and <code>@cloze</code> zones.</li>
<li><strong>Shift visual alignment left (Rule #5)</strong>: Render visual data-lineage flow diagrams and state-transition tables before emitting 66 artifacts so humans catch ambiguity at the lowest-pain planning step.</li>
<li><strong>Pair every static gate with positive &amp; negative PRD tests</strong>: Friday's <code>8950ba3</code> proved that an over-eager static gate is itself a form of friction; every <code>lineage.mjs</code> and <code>proto-compat</code> rule needs both FN and FP regression cases.</li>
<li><strong>Honor Manifesto Value #5 (Improve the system, never patch outputs)</strong>: Never hand-patch downstream generated services; fix <code>metarch-truthsrc</code>, gate experimental capabilities behind feature flags (Rules #8/#9), and compound every fix into CI.</li>
</ul>
</div>
</div>
</div>

<section class="sources-sec" id="references">
<h2>References</h2>
<ol class="refs">
<li>Dexter Horthy, Factory (2026-11-12). <a href="https://ai.engineer/code/2026/talks/dexter-horthy">A software factory needs pressure in both directions (Official Reading Edition &amp; Transcript)</a>. <em>AI Engineer CODE 2026</em>.</li>
<li>Dexter Horthy, Factory (2026-11-23). <a href="https://ai.engineer/talks/-NFMsM2y0Vk-12-rules-software-factory-that-doesnt-ship">12 Rules for a Software Factory That Doesn't Ship Slop (Slide Chapters &amp; Video)</a> · <a href="https://www.youtube.com/watch?v=-NFMsM2y0Vk">YouTube Recording</a> · <a href="https://www.youtube.com/watch?v=y9JtCCZP2MQ&amp;t=29748s">Day 2 Livestream</a>.</li>
<li>Anti-Slop Manifesto Contributors (2026). <a href="https://slopmanifesto.com">The Anti-Slop Manifesto</a> (<code>slopmanifesto.com</code>).</li>
<li>Dillon Mulroy (2026). <a href="https://github.com/dmmulroy/anti-slop">dmmulroy/anti-slop: Opinionated Oxlint rules for rejecting low-evidence TypeScript and JavaScript patterns</a>. <em>GitHub</em>.</li>
<li>Gauntlet AI (2026-07-29). <a href="https://gauntletai.com/ai-first-org/no-more-slop">No More Slop: Building Trust in an AI-First Organization (feat. Dexter Horthy &amp; SlopCodeBench)</a>.</li>
<li>FalkorDB Blog (2026-11-26). <a href="https://www.falkordb.com/blog/ai-engineer-code-summit-2026-recap/">AI Engineer Code Summit 2026: Software Factories, Best Talks &amp; No AI Slop Manifesto</a>.</li>
<li>co-arising Empirical Companion (2026-11-28). <a href="/articles/metarch-truthsrc-artifact-bug-taxonomy-20261128/">66 Artifact Types &amp; 79 Verified Bugs: Layer-by-Layer Anatomy of an AI Deterministic Code Generation System</a>.</li>
</ol>
</section>

</div>
