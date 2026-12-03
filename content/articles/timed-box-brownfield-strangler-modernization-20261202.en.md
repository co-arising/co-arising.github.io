# From 113 Debt Items to 3.4% Handwritten Code: Strangling a Real Play/Akka CQRS Legacy System with a Z3 Deterministic Compiler

While the industry still debates whether AI-written code belongs in production, a far harder problem sits inside almost every engineering organization: **how do you safely modernize a years-old brownfield repository with 123 Scala source files, only 4 test files, tangled Akka actors, and hidden concurrency patches?** This engineering field report documents our end-to-end modernization of a real Scala / Play 2.8 / Akka 2.6 CQRS+ES backend (`timed-box-backend`) using **co-arising 2.0 (EARS specs + Z3 SMT verification + deterministic compiler + Six-Ring Feedback Loop)**. Without a big-bang rewrite, we first ratcheted **113 architecture and testability debt items down to 0** while Z3 exposed **7 classes of long-hidden security and concurrency bugs**; we then lifted **100% of the domain (15 aggregates, 55 L1 domain behaviors)** into **4 standalone full-stack Play/Akka CQRS+ES microservices** with only **3.4%–3.8% handwritten code**, verified live on **Docker MongoDB 6 + PostgreSQL 16** with **4 concurrent JVMs, asynchronous cross-service event choreography, and cold-restart recovery** — and fed 3 real compiler boundary fixes straight back into `metarch-truthsrc` under Ring 5.

<div class="co-report co-taxonomy">

<div class="verdict">
<p><strong>Key Empirical Findings Up Front:</strong></p>
<p><strong>1. Brownfield modernization needs neither a big-bang rewrite nor blind LLM refactoring.</strong> Freezing the <strong>113</strong> legacy debt items with <code>truthsrc adopt-v2</code> and enforcing a one-way ratchet via <code>check-v2 --baseline</code> eliminated every single violation (<strong>113 → 0</strong>) in 11 incremental commits while expanding monolith verification from 4 test files to <strong>66 suites / 271 tests PASS</strong> (including live Play 2.8 Guice DI + Akka Cluster routing smoke tests).</p>
<p><strong>2. Z3 completeness proofs outperform manual code review at surfacing latent bugs.</strong> Translating implicit state machines across all 15 aggregates into declarative EARS specs exposed and mathematically closed <strong>7 real production defects</strong>: negative-deduction credit injection, double-deduction wish purchase races, infinite expired-JWT renewal, silently ignored registration password mismatches, missing <code>replyTo</code> timeouts and ghost cancellation events, inverted housework ordering filters, and concurrent <code>busy/stash</code> reload races.</p>
<p><strong>3. Four full-stack microservices achieved 96%+ deterministic compilation and live double-DB E2E green.</strong> Across <code>identity-service-v2</code>, <code>planning-service-v2</code>, <code>todo-service-v2</code>, and <code>execution-service-v2</code>, <strong>2,912 LOC</strong> of truth + <strong>~1,272 LOC</strong> of bounded handwritten code generated <strong>31,855 LOC</strong> of zero-error Scala/Protobuf sources and locked tests (<strong>86 suites / 609 tests PASS</strong>), plus a live 4-JVM Docker MongoDB 6 + PostgreSQL 16 cross-service choreography run with <strong>13 persisted <code>ObjectIdOffset</code> projections</strong> and verified cold-restart journal recovery.</p>
</div>

<section class="hero-strip" id="co-metrics" aria-label="Empirical brownfield modernization metrics">
<div>
<div class="metric-val accent">113 → 0</div>
<div class="metric-label">Legacy architecture &amp; testability debt cleared via one-way ratchet in 11 commits (<code>142/142</code> coverage, <code>domainMut=100%</code>)</div>
</div>
<div>
<div class="metric-val accent">96.2%</div>
<div class="metric-label">Deterministically compiled across 4 full-stack <code>scala-cqrs-play-service:2</code> services (31,855 generated vs. ~1,272 handwritten LOC)</div>
</div>
<div>
<div class="metric-val">609</div>
<div class="metric-label">Passing tests across <strong>86 suites</strong> in the 4 v2 microservices (plus <strong>66 suites / 271 tests</strong> in the strangled monolith)</div>
</div>
<div>
<div class="metric-val accent2">13 Offsets</div>
<div class="metric-label">Live Docker MongoDB 6 + PostgreSQL 16 4-JVM E2E: 12 ReadSide projections + 1 cross-service relay + cold-restart recovery</div>
</div>
</section>

<section class="sec" id="starting-point">
<h2>1. Starting Point: What a Real Legacy CQRS Repository Looks Like</h2>
<p><code>timed-box-backend</code> is not a toy scaffold — it is a real, multi-year family task and incentive backend built on a heavyweight reactive stack: <strong>Scala 2.13 + Play Framework 2.8.18 + Akka Typed 2.6.20 + Akka Persistence (MongoDB) + Akka Projection + Akka Cluster Sharding</strong>.</p>
<p>It spans three bounded contexts:</p>
<div class="cols-3">
<div class="col-item">
<h3>Identity Context (<code>identity_context</code>)</h3>
<p>User registration, authentication, JWT validation and renewal, family initialization, ownership transfer, and member role management.</p>
</div>
<div class="col-item">
<h3>Planning Context (<code>planning_context</code>)</h3>
<p>Housework backlog management, calendar scheduling strategies, solar-day and recurring rule bindings, and statutory holiday resolution.</p>
</div>
<div class="col-item">
<h3>Execution Context (<code>execution_context</code>)</h3>
<p>The most complex core: <code>FamilyTodoTable</code> (with its outer asynchronous <code>busy/stash</code> reload coordinator), member credit and category balances, two-phase wish redemptions, encourage policies, and daily bonus settlements.</p>
</div>
</div>
<p>Before touching a single source line, we ran <code>truthsrc adopt-v2</code> against the untouched legacy baseline (<code>068bf72</code>, keeping the archived original repository strictly read-only). The repository contained <strong>123 Scala files</strong> (~13k LOC) in <code>app/</code>, only <strong>4 test files</strong> in <code>test/</code>, zero Play Guice or HTTP routing smoke coverage, and <strong>113 concrete architecture and testability debt items</strong>: controllers importing infrastructure and Akka Sharding directly, domain entities coupled to Play JSON and wall-clock/random UUIDs, ReadSide projections mixed into domain packages, and core state transitions entangled with hundreds of lines of actor <code>stash/unstash</code> mechanics.</p>
</section>

<section class="sec" id="two-stage-roadmap">
<h2>2. Two-Stage Strategy: Strangle In-Place (Stage 1), Then Incubate Full-Stack Services (Stage 2)</h2>
<p>Big-bang rewrites silently drop years of edge-case behavior, while asking an LLM to refactor legacy actors freehand invites silent logic regressions and weakened tests ("fake green"). Instead, we executed a <strong>Two-Stage Strangler Fig</strong> governed locally by the <strong>Six-Ring Feedback Loop (Ring 0 → Ring 5)</strong>:</p>

<figure class="co-arch-fig">
<div class="arch-caption-head">FIGURE 01 · Timed-Box Modernization Trajectory: Legacy (113 Debt) → Stage 1 (0 Debt) → Stage 2 (4 Full-Stack Services) → Ring-5 Compiler Evolution</div>
<svg viewBox="0 0 920 430" width="100%" role="img" aria-label="Timed-Box brownfield modernization architecture from legacy monolith to 4 full-stack v2 microservices and Ring 5 compiler feedback">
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
  <text x="137" y="78" text-anchor="middle" class="arch-t-title">123 Scala App Files</text>
  <text x="137" y="99" text-anchor="middle" class="arch-t-sub">Only 4 Test Files · 0 Z3 Specs</text>
  <rect x="28" y="132" width="218" height="64" rx="4" class="arch-card-amber"/>
  <text x="137" y="156" text-anchor="middle" class="arch-t-title">113 Arch &amp; Testability Debt</text>
  <text x="137" y="177" text-anchor="middle" class="arch-t-sub">Layer Leaks · Play JSON / Random UUID</text>
  <rect x="28" y="210" width="218" height="68" rx="4" class="arch-card arch-dash"/>
  <text x="137" y="235" text-anchor="middle" class="arch-t-title">7 Latent Production Bugs</text>
  <text x="137" y="256" text-anchor="middle" class="arch-t-sub">Expired JWT · Neg Bonus · Races</text>

  <rect x="304" y="16" width="276" height="278" rx="4" class="arch-band-teal"/>
  <text x="318" y="38" class="arch-t-band-teal">STAGE 1 · MONOLITH STRANGLER</text>
  <rect x="318" y="54" width="248" height="64" rx="4" class="arch-card-teal"/>
  <text x="442" y="78" text-anchor="middle" class="arch-t-title">12 Slices · 55/55 L1 Z3 Truth</text>
  <text x="442" y="99" text-anchor="middle" class="arch-t-sub">1,409 LOC Truth · domainMut=100%</text>
  <rect x="318" y="132" width="248" height="64" rx="4" class="arch-card-teal"/>
  <text x="442" y="156" text-anchor="middle" class="arch-t-title">Debt Ratchet 113 → 0 (100%)</text>
  <text x="442" y="177" text-anchor="middle" class="arch-t-sub">142/142 Coverage · 0 Arch Violations</text>
  <rect x="318" y="210" width="248" height="68" rx="4" class="arch-card"/>
  <text x="442" y="235" text-anchor="middle" class="arch-t-title">66 suites / 271 tests PASS</text>
  <text x="442" y="256" text-anchor="middle" class="arch-t-sub">Live PlayGuiceWiringSpec Smoke</text>

  <rect x="624" y="16" width="282" height="278" rx="4" class="arch-band-teal"/>
  <text x="638" y="38" class="arch-t-band-teal">STAGE 2 · 4x FULL-STACK V2</text>
  <rect x="638" y="54" width="254" height="52" rx="4" class="arch-card-teal"/>
  <text x="765" y="76" text-anchor="middle" class="arch-t-title">identity-service-v2 (:9101)</text>
  <text x="765" y="94" text-anchor="middle" class="arch-t-sub">5 Aggregates · 23 suites / 150 tests</text>
  <rect x="638" y="114" width="254" height="52" rx="4" class="arch-card-teal"/>
  <text x="765" y="136" text-anchor="middle" class="arch-t-title">planning-service-v2 (:9102)</text>
  <text x="765" y="154" text-anchor="middle" class="arch-t-sub">3 Aggregates · 18 suites / 119 tests</text>
  <rect x="638" y="174" width="254" height="52" rx="4" class="arch-card-teal"/>
  <text x="765" y="196" text-anchor="middle" class="arch-t-title">todo-service-v2 (:9103)</text>
  <text x="765" y="214" text-anchor="middle" class="arch-t-sub">2 Aggs + Relay · 15 suites / 98 tests</text>
  <rect x="638" y="234" width="254" height="50" rx="4" class="arch-card-teal"/>
  <text x="765" y="255" text-anchor="middle" class="arch-t-title">execution-service-v2 (:9104)</text>
  <text x="765" y="273" text-anchor="middle" class="arch-t-sub">5 Aggregates · 30 suites / 242 tests</text>

  <rect x="14" y="328" width="892" height="86" rx="4" class="arch-card-dark"/>
  <text x="460" y="354" text-anchor="middle" class="arch-t-title-dark">RING 5 · On-the-Loop Compiler Hardening (metarch-truthsrc @ 0d2f7bf pushed to origin/main)</text>
  <text x="460" y="376" text-anchor="middle" class="arch-t-sub-dark">Fixed 3 root codegen bugs (proto-converter &amp; scalatest domain.values._ imports + zero-extern ConnectorBackedOutboundConnectors)</text>
  <text x="460" y="396" text-anchor="middle" class="arch-t-sub-dark">Permanent Wave-9 probes · pre-pr 188/188 PASS · ring4 Play JVM E2E + diff-fuzz + 900-step stateful-trace green</text>

  <line x1="260" y1="155" x2="300" y2="155" class="arch-edge-teal" marker-end="url(#tb-teal)"/>
  <line x1="580" y1="155" x2="620" y2="155" class="arch-edge-teal" marker-end="url(#tb-teal)"/>
  <line x1="765" y1="294" x2="765" y2="324" class="arch-edge-ink" marker-end="url(#tb-ink)"/>
  <line x1="442" y1="328" x2="442" y2="298" class="arch-edge-teal" marker-end="url(#tb-teal)"/>
</svg>
<figcaption>Stage 1 clears all 113 architecture debt items in place behind Z3-verified domain rules; Stage 2 elevates 100% of the domain into 4 full-stack Play/Akka microservices with ~3.8% handwritten code, while Ring 5 turns every codegen gap into permanent upstream immunity.</figcaption>
</figure>
</section>

<section class="sec" id="stage1-bugs">
<h2>3. Stage 1 Field Findings: 7 Latent Production Bugs Exposed by Z3</h2>
<p>Translating implicit Scala <code>match / if-else</code> logic into declarative EARS slices and running Z3 conflict, gap, and invariant-induction proofs immediately surfaced seven real defects that had survived years of manual maintenance:</p>

<div class="article-table">
<table>
<thead>
<tr><th>Aggregate / Context</th><th>Latent Legacy Defect</th><th>How Z3 EARS Truth Permanently Closed It</th></tr>
</thead>
<tbody>
<tr>
<td><code>CreditBalanceEntity</code><br/>(Execution)</td>
<td><code>DecreaseWithCategory</code> checked category balances via <code>exists(_ &gt; 0)</code>, letting negative deductions bypass guards and credit points instead</td>
<td><code>decrease-category-item.ears</code> proves <code>change &lt;= 0</code> always rejects with <code>CHANGE_SHOULD_BE_POSITIVE</code> and insufficient balance rejects with <code>NOT_ENOUGH_CATEGORY_BALANCE</code></td>
</tr>
<tr>
<td><code>FamilyWishListEntity</code><br/>(Execution)</td>
<td>Wish redemption triggered debit directly from <code>PurchaseRequested</code>, allowing two concurrent clicks to double-charge balance</td>
<td>Introduced explicit two-phase <code>PurchaseConfirming</code> state (<code>BeginPurchaseConfirmation</code> → <code>ConfirmPurchase</code> / <code>CancelPurchaseConfirmation</code>)</td>
</tr>
<tr>
<td><code>FamilyEncourageEntity</code><br/>(Execution)</td>
<td><code>UpdatePolicy</code> dropped <code>replyTo</code> when missing (hanging callers); <code>CancelPolicy</code> wrote ghost events without existence checks (marked <code>FIXME</code> for years)</td>
<td><code>EncouragePolicyLifecycle</code> exhaustively partitions <code>registered</code> × <code>status</code> under Z3 gap verification</td>
</tr>
<tr>
<td><code>SessionService</code><br/>(Identity)</td>
<td>Token renewal failed to reject <code>nowEpochMs &gt; expiresAt</code> or <code>expiresAt == 0</code>, allowing expired JWTs to renew indefinitely</td>
<td><code>renew-token.ears</code> enforces <code>expiresAt &gt; 0 &amp;&amp; 0 &lt;= nowEpochMs &lt;= expiresAt &amp;&amp; ttlMs &gt; 0</code>, rejecting everything else with <code>SESSION_EXPIRED</code></td>
</tr>
<tr>
<td><code>RegistrationService</code><br/>(Identity)</td>
<td>Client submitted <code>confirmPassword</code>, but the backend silently ignored password confirmation mismatches</td>
<td><code>RegistrationGate</code> places all four boolean registration invariants into a single Z3-complete decision table</td>
</tr>
<tr>
<td><code>HouseWorkArrangement</code> &amp;<br/><code>CalendarStrategy</code> (Planning)</td>
<td>Empty edits falsely reported "not exist"; <code>orderingStrategy</code> filter was inverted; deleting missing strategies silently timed out</td>
<td>Split into 3 orthogonal slices while proving <code>CANNOT_STRATEGY_TO_PAST_DAYS</code> for calendar bindings</td>
</tr>
<tr>
<td><code>FamilyTodoTable</code><br/>(Execution · Most Complex)</td>
<td>Outer <code>busy/stash</code> reload coordinator allowed concurrent <code>RegenerateMemberTodoList</code> calls while <code>busy == true</code></td>
<td>Added <code>12-todo-reload-coordinator</code> slice producing a pure <code>ReloadDecision</code> ADT that deterministically rejects concurrent entry with <code>TABLE_BUSY_STASH</code></td>
</tr>
</tbody>
</table>
</div>

<p>Under the <code>check-v2 --baseline</code> ratchet, debt dropped monotonically across 9 commits (<strong>113 → 112 → 106 → 102 → 92 → 79 → 47 → 23 → 0</strong>), culminating in <code>PlayGuiceWiringSpec</code> booting real Play 2.8 Guice DI + Akka Cluster 2.6 across all 4 controllers. Final monolith gate: <strong><code>55/55</code> L1 deterministic, <code>110</code> tamper-locked artifacts, <code>domainMut=100%</code>, <code>142/142</code> coverage, <code>66 suites / 271 tests PASS</code></strong>.</p>
</section>

<section class="sec" id="stage2-microservices">
<h2>4. Stage 2: Lifting 100% of the Domain into 4 Full-Stack Play/Akka Microservices</h2>
<p>Because <code>co-arising 2.0</code>'s <code>scala-cqrs-play-service:2</code> target shares the exact runtime stack as the legacy backend (Play <code>2.8.18</code>, Akka <code>2.6.20</code>, Akka Projection <code>1.2.5</code>, ScalikeJDBC <code>3.5.0</code>, ScalaPB <code>0.11.14</code>, Guice), we elevated all <strong>15 aggregates / 55 L1 domain rules</strong> into 4 standalone microservices. Adding Block B (ports, roles, story EARS), Block C (ReadSide view bindings), and Block D (effects) compiled all 25 artifact families deterministically:</p>

<div class="article-table">
<table>
<thead>
<tr><th>Microservice (<code>scala-cqrs-play-service:2</code>)</th><th>Truth (Files / LOC)</th><th>Generated (Scala+Proto / LOC)</th><th>Locked Tests (Suites / LOC)</th><th>Handwritten Zone (Files / LOC / Share)</th><th>Verified <code>sbt -batch test</code></th></tr>
</thead>
<tbody>
<tr>
<td><code>identity-service-v2</code><br/>(5 Aggregates · 4 Views)</td>
<td>23 / 808</td>
<td>183 / 6,665</td>
<td>23 / 2,130</td>
<td>11 / 325 (<strong>3.7%</strong>)</td>
<td><strong>23 suites / 150 tests PASS</strong></td>
</tr>
<tr>
<td><code>planning-service-v2</code><br/>(3 Aggregates · 3 Views)</td>
<td>19 / 603</td>
<td>131 / 5,066</td>
<td>18 / 1,698</td>
<td>9 / 245 (<strong>3.6%</strong>)</td>
<td><strong>18 suites / 119 tests PASS</strong></td>
</tr>
<tr>
<td><code>todo-service-v2</code><br/>(2 Aggs · 2 Views + Relay)</td>
<td>16 / 450</td>
<td>97 / 3,911</td>
<td>14 / 1,385</td>
<td>9 / ~320 (incl. relay &amp; spec)</td>
<td><strong>15 suites / 98 tests PASS</strong></td>
</tr>
<tr>
<td><code>execution-service-v2</code><br/>(5 Aggregates · 4 Views)</td>
<td>30 / 1,051</td>
<td>183 / 7,555</td>
<td>30 / 3,445</td>
<td>11 / 382 (<strong>3.5%</strong>)</td>
<td><strong>30 suites / 242 tests PASS</strong></td>
</tr>
<tr>
<td><strong>Total (4 Microservices)</strong></td>
<td><strong>88 / 2,912</strong></td>
<td><strong>594 / 23,197</strong></td>
<td><strong>85 / 8,658</strong></td>
<td><strong>40 / ~1,272 (~3.8%)</strong></td>
<td><strong>86 suites / 609 tests PASS</strong></td>
</tr>
</tbody>
</table>
</div>

<p><strong>Under 3,000 lines of structured YAML/EARS truth plus ~1,270 lines of <code>@cloze</code>-bounded handwritten code deterministically produced 31,855 lines of zero-error Scala/Protobuf sources and tamper-locked test suites</strong> — including per-route 401/403/CSRF authorization matrices and 13 ReadSide Projection TCKs — passing <strong>609/609 tests</strong> on the first run.</p>
</section>

<section class="sec" id="cross-service-e2e">
<h2>5. Ring-4 Proof: 4 Play JVMs + MongoDB 6 + PostgreSQL 16 + Live Async Event Choreography</h2>
<p>In <code>multi-service-e2e/</code>, we wired a live Docker Compose harness running <strong>MongoDB 6</strong> (4 isolated Event Journal databases), <strong>PostgreSQL 16</strong> (13 ReadSide materialized view tables + <code>akka_projection_offset_store</code>), and <strong>all 4 staged Play 2.8.18 JVMs concurrently on ports <code>:9101</code>–<code>:9104</code></strong>. Inside <code>todo-service-v2</code>'s handwritten zone, we mounted an at-least-once <strong>Akka Projection JDBC relay</strong> (<code>TodoToExecutionRelayBootstrap</code>) that tails <code>TodoFinished</code> / <code>TodoAccepted</code> events from MongoDB and asynchronously dispatches settlement and balance credit calls to <code>execution-service-v2</code>.</p>

<figure class="co-arch-fig">
<div class="arch-caption-head">FIGURE 02 · Live 4-Microservice Topology on Docker MongoDB 6 + PostgreSQL 16 with Async Event Choreography</div>
<svg viewBox="0 0 920 390" width="100%" role="img" aria-label="Four Play microservices running concurrently against MongoDB 6 and PostgreSQL 16 with asynchronous Akka Projection event choreography">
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
  <text x="118" y="84" text-anchor="middle" class="arch-t-sub">Register U-MOM · FAM-100</text>
  <text x="118" y="102" text-anchor="middle" class="arch-t-sub">Blocks PASSWORD_MISMATCH</text>
  <text x="118" y="118" text-anchor="middle" class="arch-t-sub">Blocks SESSION_EXPIRED</text>

  <rect x="242" y="16" width="208" height="114" rx="4" class="arch-card-teal"/>
  <text x="346" y="42" text-anchor="middle" class="arch-t-title">planning-service-v2</text>
  <text x="346" y="62" text-anchor="middle" class="arch-t-mono">:9102 · Artery 25602</text>
  <text x="346" y="84" text-anchor="middle" class="arch-t-sub">Backlog · Strategy · Binding</text>
  <text x="346" y="102" text-anchor="middle" class="arch-t-sub">Blocks Past-Day Binding 400</text>
  <text x="346" y="118" text-anchor="middle" class="arch-t-sub">3 Planning ReadSide Views</text>

  <rect x="470" y="16" width="208" height="114" rx="4" class="arch-card-amber"/>
  <text x="574" y="42" text-anchor="middle" class="arch-t-title">todo-service-v2</text>
  <text x="574" y="62" text-anchor="middle" class="arch-t-mono">:9103 · Artery 25603</text>
  <text x="574" y="84" text-anchor="middle" class="arch-t-sub">Busy Mutex TABLE_BUSY_STASH</text>
  <text x="574" y="102" text-anchor="middle" class="arch-t-sub">Finishes ACC-M-KID::TODO-101</text>
  <text x="574" y="118" text-anchor="middle" class="arch-t-sub">Akka Projection Async Relay</text>

  <rect x="698" y="16" width="208" height="114" rx="4" class="arch-card-teal"/>
  <text x="802" y="42" text-anchor="middle" class="arch-t-title">execution-service-v2</text>
  <text x="802" y="62" text-anchor="middle" class="arch-t-mono">:9104 · Artery 25604</text>
  <text x="802" y="84" text-anchor="middle" class="arch-t-sub">Init 100 → Auto +25 = 125</text>
  <text x="802" y="102" text-anchor="middle" class="arch-t-sub">Unlocks LEGO (120) → Bal 5</text>
  <text x="802" y="118" text-anchor="middle" class="arch-t-sub">Cold Restart Recovers Bal=5</text>

  <line x1="678" y1="74" x2="694" y2="74" class="arch-edge-teal" marker-end="url(#e2-teal)"/>

  <rect x="14" y="182" width="436" height="90" rx="4" class="arch-band"/>
  <text x="232" y="208" text-anchor="middle" class="arch-t-band">WRITE SIDE · DOCKER MONGODB 6 (:27028)</text>
  <text x="232" y="232" text-anchor="middle" class="arch-t-title">4 Isolated Event Journals (Proto3 + CBOR)</text>
  <text x="232" y="254" text-anchor="middle" class="arch-t-sub">identity_journal · planning_journal · todo_journal · execution_journal</text>

  <rect x="470" y="182" width="436" height="90" rx="4" class="arch-band-teal"/>
  <text x="688" y="208" text-anchor="middle" class="arch-t-band-teal">READ SIDE · DOCKER POSTGRESQL 16 (:5440)</text>
  <text x="688" y="232" text-anchor="middle" class="arch-t-title">13 Materialized Views + akka_projection_offset_store</text>
  <text x="688" y="254" text-anchor="middle" class="arch-t-sub">13 Persisted ObjectIdOffsets (12 ReadSide + 1 todo_to_execution_relay)</text>

  <line x1="118" y1="130" x2="118" y2="178" class="arch-edge-ink" marker-end="url(#e2-ink)"/>
  <line x1="346" y1="130" x2="346" y2="178" class="arch-edge-ink" marker-end="url(#e2-ink)"/>
  <line x1="574" y1="130" x2="574" y2="178" class="arch-edge-teal" marker-end="url(#e2-teal)"/>
  <line x1="802" y1="130" x2="802" y2="178" class="arch-edge-teal" marker-end="url(#e2-teal)"/>
  <line x1="450" y1="227" x2="466" y2="227" class="arch-edge-teal" marker-end="url(#e2-teal)"/>

  <rect x="14" y="302" width="892" height="72" rx="4" class="arch-card-dark"/>
  <text x="460" y="328" text-anchor="middle" class="arch-t-title-dark">Verified Run (bash multi-service-e2e/run-multi-service-e2e.sh → [ALL PASS])</text>
  <text x="460" y="352" text-anchor="middle" class="arch-t-sub-dark">401/403/CSRF + 6 Z3 HTTP 400 Guards + Async Bonus 100→125→5 + 13 ObjectIdOffsets + Cold-Restart MongoDB Journal Recovery</text>
</svg>
<figcaption>Finishing <code>ACC-M-KID::TODO-101</code> in <code>todo-service-v2</code> triggers zero manual settlement calls from the test harness; the Akka Projection relay asynchronously credits <code>+25</code> in <code>execution-service-v2</code>, unlocking the 120-credit wish purchase previously rejected by Z3.</figcaption>
</figure>

<p>The live journey tells the whole story in one run: a child starts with <code>100</code> credits and is immediately blocked by Z3 (<code>HTTP 400 NOT_ENOUGH_BALANCE</code>) when attempting to redeem a <code>120</code>-credit LEGO wish. Completing <code>ACC-M-KID::TODO-101</code> on <code>todo-service-v2</code> triggers the MongoDB Event Journal → <code>default-todo_to_execution_relay</code> Akka Projection, which automatically settles and credits <code>+25</code> in <code>execution-service-v2</code> (updating PostgreSQL views to <code>SETT-TODO-101 = Successful</code> and <code>ACC-M-KID = 125</code>), unlocking the two-phase LEGO purchase down to balance <code>5</code>. Killing and cold-restarting <code>execution-service-v2</code> recovers <code>balance=5</code> and <code>phase=PurchaseAccepted</code> straight from MongoDB 6, with all <strong>13 <code>ObjectIdOffset</code></strong> rows persisted in PostgreSQL 16.</p>
</section>

<section class="sec" id="ring5-evolution">
<h2>6. Ring-5 Compounding: Three Compiler Bugs Permanently Eliminated Upstream</h2>
<p>Rather than patching generated code inside the business repository, every compiler boundary issue surfaced during the pilot was fixed at the root in <code>metarch-truthsrc</code>:</p>
<div class="cols-3">
<div class="col-item">
<h3>1. <code>proto-converter.mjs</code></h3>
<p>Removed unconditional <code>import &lt;pkg&gt;.domain.values._</code> emission when all ValueObjects route to non-domain protocol packages, delegating cleanly to <code>renderValueWildcardImports</code>.</p>
</div>
<div class="col-item">
<h3>2. <code>scala-strict-scalatest.mjs</code></h3>
<p>Replaced the overly broad <code>valueObjects.length &gt; 0</code> check with <code>valueObjectSubpackage(v.name) === 'domain.values'</code> so generated specs never import nonexistent packages.</p>
</div>
<div class="col-item">
<h3>3. Zero-Extern Production Bridge</h3>
<p>Relaxed <code>interfaces-authz-play.mjs</code> to emit <code>ConnectorBackedOutboundConnectors</code> whenever <code>distinctPorts.length &gt; 0 || aggsWithCmds.length &gt; 0</code>, enabling one-line live Akka Sharding dispatch even for pure CQRS services with zero external toolgates.</p>
</div>
</div>
<p>Each fix shipped with permanent Wave-9 regression probes, passed full <code>pre-pr</code> (<strong><code>test:v2 188/188 PASS</code></strong>) and <code>ring4</code> (live staged Play JVM E2E + <code>diff-fuzz</code> + <code>900-step stateful-trace</code>), and is now live on <code>metarch-truthsrc</code> <code>origin/main</code> (<code>ff07371</code>, <code>0d2f7bf</code>).</p>
</section>

<section class="sec" id="takeaways">
<h2>7. Four Repeatable Principles for Brownfield Modernization</h2>
<ol>
<li><strong>Freeze legacy debt first, then ratchet downward only:</strong> <code>adopt-v2</code> + <code>check-v2 --baseline</code> lets teams pay down 113 legacy items safely without halting feature delivery or risking big-bang rewrites.</li>
<li><strong>Replace human edge-case guessing with Z3 completeness proofs:</strong> Declarative EARS slices force implicit state branches into the open and expose latent security and concurrency bugs before runtime.</li>
<li><strong>Shrink and lock the handwritten surface:</strong> With 96%+ of routing, authz, CSRF, Protobuf, persistence, ReadSide projections, and black-box tests deterministically compiled, human and AI effort stays focused on the 3.4%–3.8% that truly matters.</li>
<li><strong>Turn every integration failure into permanent compiler immunity (Ring 5):</strong> Patching a business repo saves one service; upgrading the compiler with a regression probe protects the next hundred.</li>
</ol>
<p>All pilot code and the reproducible 4-service Docker E2E harness are published on <a href="https://github.com/zhongdj/timed-box-backend/tree/feat/brownfield-pilot" target="_blank" rel="noopener noreferrer">zhongdj/timed-box-backend (feat/brownfield-pilot)</a> (commit <code>7e96e8c</code>); with Docker, Java 11, and sbt installed, run <code>bash multi-service-e2e/run-multi-service-e2e.sh</code> to reproduce the entire live run.</p>
</section>

<section class="sec" id="references">
<h2>8. Reproducible Source Links, Commits &amp; Technical References</h2>
<ul>
<li><a href="https://github.com/zhongdj/timed-box-backend/tree/feat/brownfield-pilot" target="_blank" rel="noopener noreferrer">timed-box-backend · feat/brownfield-pilot branch</a> (full trajectory from legacy baseline <code>068bf72</code> through 4 microservices and async choreography <code>7e96e8c</code>)</li>
<li><a href="https://github.com/co-arising/metarch-truthsrc" target="_blank" rel="noopener noreferrer">co-arising/metarch-truthsrc</a> (co-arising 2.0 deterministic compiler and Six-Ring Feedback Loop toolchain)</li>
<li><a href="https://github.com/co-arising/metarch-truthsrc/commit/ff073714" target="_blank" rel="noopener noreferrer">metarch-truthsrc @ ff073714</a> (Ring-5 fix: omit nonexistent <code>domain.values._</code> imports in <code>proto-converter</code> and <code>scala-strict-scalatest</code>)</li>
<li><a href="https://github.com/co-arising/metarch-truthsrc/commit/0d2f7bfd" target="_blank" rel="noopener noreferrer">metarch-truthsrc @ 0d2f7bfd</a> (Ring-5 fix: emit <code>ConnectorBackedOutboundConnectors</code> for zero-extern CQRS services)</li>
<li><a href="https://martinfowler.com/bliki/StranglerFigApplication.html" target="_blank" rel="noopener noreferrer">Martin Fowler · Strangler Fig Application</a> (foundational incremental modernization pattern)</li>
<li><a href="https://martinfowler.com/articles/microservice-testing/" target="_blank" rel="noopener noreferrer">Toby Clemson &amp; Martin Fowler · Testing Strategies in a Microservice Architecture</a> (five-layer microservice verification reference)</li>
<li><a href="https://github.com/Z3Prover/z3" target="_blank" rel="noopener noreferrer">Microsoft Research · Z3 Theorem Prover</a> (Ring-0 SMT solver for conflict, completeness, and invariant induction proofs)</li>
<li><a href="https://www.playframework.com/documentation/2.8.x/Home" target="_blank" rel="noopener noreferrer">Play Framework 2.8 Documentation</a> (Guice DI, HTTP Router, and CSRFFilter runtime stack)</li>
<li><a href="https://doc.akka.io/docs/akka/2.6/typed/persistence.html" target="_blank" rel="noopener noreferrer">Akka Typed 2.6 Persistence &amp; Cluster Sharding</a> (write-side event sourcing and sharded aggregates)</li>
<li><a href="https://doc.akka.io/docs/akka-projection/1.2.5/jdbc.html" target="_blank" rel="noopener noreferrer">Akka Projection 1.2.5 JDBC</a> (<code>atLeastOnceAsync</code> ReadSide projections and cross-service relay offset persistence)</li>
<li><a href="https://scalapb.github.io/" target="_blank" rel="noopener noreferrer">ScalaPB Protobuf for Scala</a> (deterministic Proto3 event and snapshot serialization)</li>
<li><a href="https://scalikejdbc.org/" target="_blank" rel="noopener noreferrer">ScalikeJDBC 3.5</a> (PostgreSQL 16 ReadSide idempotent upsert and projection JDBC sessions)</li>
</ul>
</section>

</div>
