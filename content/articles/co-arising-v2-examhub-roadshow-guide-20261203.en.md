# From a 161-Requirement Production PRD to a Green Live Service: Empirical Results, How We Built It & Open Challenges

There are two easy ways to fake an AI software-engineering demo: build a three-minute TodoList CRUD app, or benchmark against a broken baseline. We deliberately chose the opposite — taking a real production-grade PRD spanning **15 specification documents and interactive prototypes with 161 in-scope requirements** (anonymized here as **ExamHub**, an online practical certification platform) and running a head-to-head audit against an already-hardened **38,019-LOC handwritten Go production implementation (52,433 LOC of handwritten tests, 805 top-level tests, 72 OpenAPI contracts)** authored by a seasoned architect.

This report puts **empirical verification results first** (outcome quality/testability & LLM token economics side-by-side), explains **how we achieved them** across six real roadshow rounds and Ring-5 upstream merges ([`990c3dc`](https://github.com/co-arising/metarch-truthsrc/commit/990c3dc) → [`f4155ad`](https://github.com/co-arising/metarch-truthsrc/commit/f4155ad) → [`4ac855b9`](https://github.com/co-arising/metarch-truthsrc/commit/4ac855b9)), and closes by **honestly unpacking the real open flaws we are still solving** — including AI one-shot PRD-to-Truth distillation pitfalls and the last-mile PostgreSQL wiring gap.

<div class="co-report co-taxonomy">
<div class="verdict">
<p><strong>Empirical takeaways up front:</strong></p>
<p><strong>1. Quality certainty &amp; testability leap: 17,170 LOC of generated locked tests outperformed 52,433 LOC of handwritten tests.</strong> The Go baseline wrote <strong>52,433 LOC of tests (805 top-level tests)</strong> yet remained at <strong>57.8% statement coverage (&lt;60%)</strong> under default <code>go test</code>. Backed by <strong>66 clean-architecture Onion artifact types</strong>, <code>co-arising 2.0</code> used just <strong>17,170 LOC of zero-maintenance generated locked tests</strong> to pass <strong>867/867 tests</strong>, achieve <strong>88.52% statement / 85.73% branch coverage</strong> inside the handwritten isolation zone, <strong>100% mutation kill rate</strong> (12/12 domain, 24/24 handwritten), <strong>16/16 Z3 inductive aggregate axioms (with vacuity checks)</strong>, and surface <strong>2 real P0 distributed-consistency gaps</strong> inside the mature 38k-LOC Go system.</p>
<p><strong>2. Order-of-magnitude smaller LLM token surface: pure LLM work touched only Truth distillation + 3,177 handwritten LOC.</strong> In the Go baseline, <strong>38,019 prod LOC + 52,433 test LOC + 72 OpenAPI contracts (&gt;90,452 lines)</strong> sit inside the human/LLM authoring and maintenance budget. In <code>co-arising 2.0</code>, only <strong>13.90% (3,177 LOC)</strong> of production code plus thin specs consume LLM reasoning, while <strong>19,676 generated prod LOC (86.10%) + 17,170 locked test LOC (36,846 lines total) + AC, decision tables, Atlas, and SQL migrations</strong> are emitted deterministically at <strong>zero tokens</strong>.</p>
<p><strong>3. Still actively exploring — real flaws reported openly.</strong> Every roadshow wall fed back into official <code>main</code>, yet the audit also exposed <strong>one-shot AI PRD → Truth distillation flaws</strong> (misidentifying stateless login as a domain event, narrative-only "hollow 100%" coverage, lineage waiver inflation) alongside our biggest last-mile bottleneck: <strong>28 of 36 routes still wait on handwritten PG snapshot glue</strong>.</p>
</div>

<section class="hero-strip" id="co-metrics" aria-label="ExamHub roadshow empirical metrics">
<div>
<div class="metric-val accent">88.5% vs 57.8%</div>
<div class="metric-label"><strong>17,170 LOC</strong> generated locked tests achieved <strong>88.52% stmt / 85.73% branch + 100% mutation kill</strong> vs. Go’s <strong>52,433 LOC</strong> handwritten tests at <strong>57.8%</strong></div>
</div>
<div>
<div class="metric-val accent">13.9% Handwritten</div>
<div class="metric-label">Only <strong>3,177 LOC</strong> handwritten prod code (vs. Go <strong>38,019 LOC</strong> 100% handwritten); <strong>36,846 LOC</strong> of code &amp; locked tests emitted at <strong>0 tokens</strong></div>
</div>
<div>
<div class="metric-val">867 / 867</div>
<div class="metric-label">Tests passing + <strong>16/16</strong> Z3 axioms + <strong>161/161</strong> executable PRD coverage + <strong>0 drift across 11 external ops (38 fixtures)</strong></div>
</div>
<div>
<div class="metric-val accent2">2 P0 + PG16</div>
<div class="metric-label">Caught <strong>2 P0 distributed gaps</strong> in mature Go baseline; live PostgreSQL 16 + RocketMQ 5.3.2 rollback &amp; redelivery verified</div>
</div>
</section>
</div>

## Prologue: A Deliberately Tough Head-to-Head Benchmark

Two ground rules kept this roadshow completely honest:

- **One SHA-256-identical production PRD**: 15 business documents and interactive prototypes totaling **161 in-scope requirements** (plus 3 deferred, 1 out-of-scope) covering candidate enrollment & payment, concurrent seat reservation, exam paper issuance, timed hands-on item saving, deadline auto-submission, dual-grader conflict prevention, score file & email delivery, and 11 external integrations (payment gateway, external authoring workbench token exchange, group chat bot alerts, SMS, and MQ).
- **A formidable baseline (Version A)**: an existing **Go production implementation** written by a senior architect — **38,019 LOC of handwritten production code + 52,433 LOC of handwritten tests (805 top-level tests) + 72 OpenAPI contracts (569 request/response assertions)**, complete with real [PostgreSQL](https://www.postgresql.org/docs/16/index.html) and TLS SMTP integration tests for concurrent exam starts, deadline races, item optimistic locking, dual-grader writes, and lost SMTP receipts.

The goal was direct: **start strictly from the exact same PRD, run `co-arising 2.0` (Version B) end-to-end through truth distillation, [Z3 SMT](https://github.com/Z3Prover/z3) proofs, deterministic generation + fenced `@cloze` slots, and live PostgreSQL/RocketMQ execution — then put both versions on a read-only audit bench.**

---

## 1. Empirical Verification First: Outcome Quality & Process / Token Economics

### 1.1 Outcome Metrics: How 66 Clean-Architecture Artifact Types Multiply Testability & Quality Certainty

Putting both implementations side by side revealed a structural gap in **testability** and **distributed defect detection**:

| Outcome Metric | Version A · Mature Handwritten Go | Version B · co-arising 2.0 Scala | Engineering Takeaway |
| :--- | :--- | :--- | :--- |
| **Production Code &amp; Handwritten Surface** | 427 files, **38,019 LOC (100% handwritten)** | 529 generated files **19,676 LOC (86.10%)** + 43 handwritten files **3,177 LOC (13.90%)**; **92.08%** generated including emitted tests | Less than **1/10** the handwritten production surface; plumbing and architectural boundaries are compiler-enforced |
| **Test Volume vs. Actual Verification Depth** | 294 handwritten test files, **52,433 LOC** (805 top-level tests); default `go test` statement coverage **57.8% (&lt;60%)**; no mutation gate, no Z3 proofs | 69 emitted locked test files, **17,170 LOC (0 handwritten maintenance)**, **867/867 PASS**; handwritten zone **88.52% statement / 85.73% branch** + **100% mutation kill (12/12 domain, 24/24 handwritten)** + **16/16 Z3 inductive axioms** | **Key finding**: under **1/3 the test volume (zero human maintenance)** beat 57.8% coverage while adding 100% mutation kill and math proofs — demonstrating that **66 clean-architecture artifact types create fundamentally higher testability and quality certainty** |
| **External Protocol Anti-Drift** | 72 OpenAPI contracts (569 assertions), manually maintained | **11 external ops · 38 independent counterparty fixtures · 0 drift** (incl. local real RSA2-signed payment server; 121/121 TCK green) | Explicit Port / ToolGate boundaries catch counterparty contract drift automatically |
| **High-Risk Seam 1: Pre-Order Timeout Followed by Paid Receipt** | **P0 gap**: writes local order and calls external pre-order inside one uncommitted PG transaction; timeout rollback loses merchant trade reference and opens a duplicate-charge window | **Guarded end-to-end**: Three-Phase Effect commits payment intent independently before the external call; retries verify the original trade and atomically record receipt + outbox (`409 PAYMENT_RECEIVED`) | Preventing a single duplicate-charge/fund-loss seam already paid back the entire Phase-1 modeling run |
| **High-Risk Seam 2: Process Crash Between DB Commit &amp; MQ Send** | **P0 gap**: publishes to MQ directly after commit without a same-DB transactional outbox relay | **Producer loss prevented**: domain events and [Transactional Outbox](https://microservices.io/patterns/data/transactional-outbox.html) commit atomically; live RocketMQ 5.3.2 fault injection proved byte-identical redelivery with **0 legacy-topic pollution** | Turns an easy-to-miss distributed seam into a default compiler primitive (merged in `4ac855b9`) |
| **End-to-End Wiring Completeness (Honest Ledger)** | **Clearly ahead**: all 72 OpenAPI operations wired, full 3-portal auth, deadline auto-submit, dual-grader scoring, OSS, Excel, TLS SMTP live | **Deep vertical, thin horizontal**: **8 of 36** routes wired to live PG16 + RocketMQ 5.3.2; remaining **28 routes** (grading, deadline submit, queries, score emails) still return `503` pending PG snapshot wiring | Clearly pins down our #1 engineering gap: **PG snapshot glue in routes is still handwritten** (see Section 3 P0) |
| **Rule-Change Touchpoints &amp; Traceability** | Changing "item version conflict" touches **3 places**; no automated line-to-PRD reverse lookup | Touches **4 places** (port + EARS + `@cloze` + handwritten PG snapshot); generated code traces to exact rule line (`ExamRecordRules.scala:20 -> exam-record-start.ears:16`), while `@cloze` slots currently trace only to story line 1; AC / DMN / Atlas regenerate deterministically | Exact line-level traceability works across generated code; slot-level granularity & optimistic-lock lowering are next |

### 1.2 Process Metrics &amp; LLM Token Surface: Why the Cost Gap Is Structural

In AI-era engineering, cost is determined by **what sits inside the LLM token & human maintenance loop** versus **what is deterministically compiled at zero tokens**:

| Process &amp; Cost Dimension | Version A · Conventional / AI-Assisted Go | Version B · co-arising 2.0 Scala | Structural Gap |
| :--- | :--- | :--- | :--- |
| **LLM Token &amp; Manual Authoring Surface** | **38,019 prod LOC + 52,433 test LOC + 72 OpenAPI contracts (&gt;90,452 lines total)** | **Only two thin zones**: (1) **PRD → Layered Truth distillation** (35 domain `.ears` + 21 app `.story.ears` + structure/binding YAML); (2) **3,177 handwritten isolation-zone LOC + minor handwritten tests** | Even after wiring the remaining 28 routes, the LLM/manual authoring surface stays an order of magnitude smaller |
| **Zero-Token Deterministically Compiled Artifacts** | ~0 (business code, tests, contracts, and docs all authored/maintained manually or via repeated LLM passes) | **19,676 prod scaffold LOC + 17,170 locked test LOC (36,846 lines)** + AC tables + DMN decision tables + Atlas + offline Workshop + SQL evolutions | Requirement edits trigger seconds-long zero-token recompilation instead of multi-file LLM rewrites |
| **Observed Iteration Cadence** | Multi-week manual authoring, wiring, and integration test maintenance | • Closing remaining 16 stories (**70.8% → 100%** executable coverage): **12 minutes**<br/>• Pre-signoff architecture audit (stripping login event + cutting waivers 30→8 + restoring 29 field flows): **5 minutes** | Automated conflict, coverage, and lineage checks focus human review onto the 5–12 minutes that matter most |
| **Exact Billed LLM Tokens (Input / Cache / Output) &amp; Wall-Clock Hours** | *Pending import of full agent session logs* | *Pending import of full agent session logs* | Kept explicitly blank rather than fabricated; framework is ready for exact log backfill |

<div class="co-report co-taxonomy">
<div class="verdict">
<p><strong>Clear-eyed conclusion from the results:</strong></p>
<p><strong>If shipping full scope tomorrow</strong>: deploy the completely wired Go baseline (A), but <strong>immediately backport the 2 P0 distributed fixes Version B uncovered</strong> (independent payment-intent persistence + same-DB Outbox).</p>
<p><strong>For long-term quality certainty and cost leverage</strong>: Version B achieved higher coverage depth, 100% mutation kill, and formal aggregate axioms using <strong>&lt;1/10 the handwritten production code</strong> and <strong>&lt;1/3 the test volume at zero manual test maintenance</strong> — concrete proof of what clean-architecture codegen + formal gates deliver.</p>
</div>
</div>

---

## 2. How We Achieved It: Six Roadshow Rounds &amp; Practical Playbook

These results did not come from one-shot prompt magic; they emerged through **six rounds of real friction feeding back into deterministic gates**:

<div class="co-report co-taxonomy">
<figure class="co-arch-fig">
<div class="arch-caption-head">FIGURE 01 · ExamHub Six-Round Roadshow Evolution &amp; Ring-5 Upstream Closure</div>
<svg viewBox="0 0 920 340" width="100%" role="img" aria-label="ExamHub six-round roadshow evolution and Ring-5 upstream closure diagram">
  <defs>
    <marker id="eh-ink" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" class="arch-head-ink"/>
    </marker>
    <marker id="eh-teal" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" class="arch-head-teal"/>
    </marker>
  </defs>

  <rect x="14" y="16" width="892" height="148" rx="4" class="arch-band"/>
  <text x="28" y="38" class="arch-t-band">ROADSHOW EXECUTION · Six Rounds From Real PRD Friction to Live Verification</text>

  <rect x="28" y="54" width="130" height="92" rx="4" class="arch-card"/>
  <text x="93" y="76" text-anchor="middle" class="arch-t-title">Round 1</text>
  <text x="93" y="96" text-anchor="middle" class="arch-t-sub">8-Row Essay Wall</text>
  <text x="93" y="114" text-anchor="middle" class="arch-t-sub">→ Guided A/B/C</text>
  <text x="93" y="132" text-anchor="middle" class="arch-t-sub">5-Archetype Router</text>

  <line x1="158" y1="100" x2="174" y2="100" class="arch-wire" marker-end="url(#eh-ink)"/>

  <rect x="176" y="54" width="130" height="92" rx="4" class="arch-card-amber"/>
  <text x="241" y="76" text-anchor="middle" class="arch-t-title">Round 2</text>
  <text x="241" y="96" text-anchor="middle" class="arch-t-sub">Fake-Green Exposed</text>
  <text x="241" y="114" text-anchor="middle" class="arch-t-sub">114 → 161/161</text>
  <text x="241" y="132" text-anchor="middle" class="arch-t-sub">56 Z3 Specs Green</text>

  <line x1="306" y1="100" x2="322" y2="100" class="arch-wire" marker-end="url(#eh-ink)"/>

  <rect x="324" y="54" width="130" height="92" rx="4" class="arch-card-amber"/>
  <text x="389" y="76" text-anchor="middle" class="arch-t-title">Round 3</text>
  <text x="389" y="96" text-anchor="middle" class="arch-t-sub">5-Min Signoff Audit</text>
  <text x="389" y="114" text-anchor="middle" class="arch-t-sub">Strip AuthN Event</text>
  <text x="389" y="132" text-anchor="middle" class="arch-t-sub">Waivers 30 → 8</text>

  <line x1="454" y1="100" x2="470" y2="100" class="arch-wire" marker-end="url(#eh-ink)"/>

  <rect x="472" y="54" width="130" height="92" rx="4" class="arch-card-teal"/>
  <text x="537" y="76" text-anchor="middle" class="arch-t-title">Round 4</text>
  <text x="537" y="96" text-anchor="middle" class="arch-t-sub">Phase-2 Type Wall</text>
  <text x="537" y="114" text-anchor="middle" class="arch-t-sub">ExternOutcome[T]</text>
  <text x="537" y="132" text-anchor="middle" class="arch-t-sub">+ PG Single-Writer</text>

  <line x1="602" y1="100" x2="618" y2="100" class="arch-wire" marker-end="url(#eh-ink)"/>

  <rect x="620" y="54" width="130" height="92" rx="4" class="arch-card-teal"/>
  <text x="685" y="76" text-anchor="middle" class="arch-t-title">Round 5</text>
  <text x="685" y="96" text-anchor="middle" class="arch-t-sub">867/867 Green</text>
  <text x="685" y="114" text-anchor="middle" class="arch-t-sub">16 Axioms · 100% Mut</text>
  <text x="685" y="132" text-anchor="middle" class="arch-t-sub">PG16 + RMQ5.3 Live</text>

  <line x1="750" y1="100" x2="766" y2="100" class="arch-wire" marker-end="url(#eh-ink)"/>

  <rect x="768" y="54" width="124" height="92" rx="4" class="arch-card"/>
  <text x="830" y="76" text-anchor="middle" class="arch-t-title">Round 6</text>
  <text x="830" y="96" text-anchor="middle" class="arch-t-sub">A/B Read-Only Audit</text>
  <text x="830" y="114" text-anchor="middle" class="arch-t-sub">38k Go vs 3.2k</text>
  <text x="830" y="132" text-anchor="middle" class="arch-t-sub">Handwritten Scala</text>

  <rect x="14" y="186" width="892" height="138" rx="4" class="arch-band-teal"/>
  <text x="28" y="208" class="arch-t-band-teal">RING 5 UPSTREAM CLOSURE · Merged Cleanly into metarch-truthsrc main (Zero Forking)</text>

  <rect x="28" y="224" width="272" height="84" rx="4" class="arch-card-teal"/>
  <text x="164" y="246" text-anchor="middle" class="arch-t-title">990c3dc · Typed Externs &amp; Gates</text>
  <text x="164" y="266" text-anchor="middle" class="arch-t-sub">ExternOutcome[T] + Z3 QF_LIA Desugar</text>
  <text x="164" y="284" text-anchor="middle" class="arch-t-sub">@FROM_EXTERN · AuthN &amp; Waiver Gates</text>

  <line x1="300" y1="266" x2="322" y2="266" class="arch-wire-teal" marker-end="url(#eh-teal)"/>

  <rect x="324" y="224" width="248" height="84" rx="4" class="arch-card"/>
  <text x="448" y="246" text-anchor="middle" class="arch-t-title">f4155ad · SPEC-S19 Fix</text>
  <text x="448" y="266" text-anchor="middle" class="arch-t-sub">Roadshow patch caught wildcard regression</text>
  <text x="448" y="284" text-anchor="middle" class="arch-t-sub">Ring-3 acceptance back to 100% green</text>

  <line x1="572" y1="266" x2="594" y2="266" class="arch-wire-teal" marker-end="url(#eh-teal)"/>

  <rect x="596" y="224" width="296" height="84" rx="4" class="arch-card-teal"/>
  <text x="744" y="246" text-anchor="middle" class="arch-t-title">4ac855b9 · postgres-outbox Merged</text>
  <text x="744" y="266" text-anchor="middle" class="arch-t-sub">Single-track · HikariCP + SQL Evolutions + RMQ</text>
  <text x="744" y="284" text-anchor="middle" class="arch-t-sub">pre-pr 191/191 · ring3 33/33 · 0 regression</text>

  <line x1="537" y1="146" x2="537" y2="186" class="arch-wire-teal" marker-end="url(#eh-teal)"/>
</svg>
</figure>
</div>

### Round 1: Guided A/B/C Elicitation Replaced an 8-Row Open-Ended Essay Wall

Feeding all 15 PRD documents to the distillation skill immediately surfaced 8 real high-risk omissions (PII retention & minor consent, payment resolution after 3 unknown retries, duplicate-charge evidence on venue switch, external workbench token handoff, recipient-edit TOCTOU race, [Apache RocketMQ](https://rocketmq.apache.org/docs/quickStart/01quickstart/) DLQ limits). Dumping all 8 as a dense essay table overwhelmed the product stakeholder, so we upgraded [`coarising_distill`'s discovery protocol](https://github.com/co-arising/metarch-truthsrc/blob/main/skills/coarising_distill/references/discovery_and_uncertainty.md) on the spot: **1–2 atomic A/B/C multiple-choice questions per turn**, `(Recommended)` defaults with explicit consequences, and a **5-archetype routing matrix** (Business policy / Jurisdiction-first privacy / Never-fabricate external wire contracts / Ops config keys only / PRD-vs-mockup conflicts).

### Round 2: Dual-Metric PRD Gate Popped the "100% Table-of-Contents" Bubble

The initial strict compile exited `0` with `161/161 (100%)` narrative traceability, yet our dual-metric gate immediately exposed the truth:

> **Narrative coverage `161/161 (100%)`, but executable behavioral coverage was only `114/161 (70.8%)`** — 47 requirements sat on 16 hollow stories with zero `.ears` specs.

Closing all 16 stories took **12 minutes** in four batches, lifting executable coverage to **`161/161 (100%)`** across **35 domain + 21 application = 56 Z3-proved specs** (0 errors, 0 warnings, 0 clarification cards) plus 35 boundary witness checks.

### Round 3: Five-Minute Pre-Signoff Audit Caught Two Subtle AI Blind Spots

Reviewing offline `signoff/atlas.html` for **5 minutes** before signoff caught two hidden modeling bugs:

1. **Stripped stateless login from aggregate events**: moved `CandidateLoggedIntoRegistrationPlatform` out of `RegistrationAccount` into stateless inbound JWT auth (0 events on repeat logins), keeping only `RegistrationAccountRegistered` on first signup;
2. **Eliminated lineage "waiver gaming"**: cut field lineage waivers from **30 → 8** (revoking 22), clearing a blanket `notification-only` waiver and restoring **29 real field dataflows** (catching an unlinked paid-amount field and an unverified SMTP acceptance receipt);
3. **Confirmed `ChannelPaymentOrder` separation**: kept payment ledger decoupled from `EnrollmentOrder` so late channel payments after timeout closure cleanly trigger full exception refunds.

### Round 4: Typed `ExternOutcome[T]` &amp; Single-DB `postgres-outbox` Merged Upstream

When Phase 2 hit the legacy `Boolean` extern return wall for payment queries and workbench tokens, we landed two clean upstream capabilities on `metarch-truthsrc` `main`:

1. **Typed 3-state external contracts ([`990c3dc`](https://github.com/co-arising/metarch-truthsrc/commit/990c3dc))**: `externContracts[].returns: <ValueObject>` emits **`ExternOutcome[T] = Ok(value) | Rejected(code, detail) | Unknown(reason)`**, desugars `.outcome` and field projections into pure `QF_LIA` scalars for Z3, tracks `@FROM_EXTERN` lineage, and ships permanent AuthN-event and waiver-inflation gates;
2. **Single-DB PostgreSQL + Transactional Outbox ([`f4155ad`](https://github.com/co-arising/metarch-truthsrc/commit/f4155ad) + [`4ac855b9`](https://github.com/co-arising/metarch-truthsrc/commit/4ac855b9))**: 100% reusing `scala-cqrs-play-service-v2`, declaring `writeAuthority: postgres-outbox` + `outboxTopic` emits context-parameterized [HikariCP](https://github.com/brettwooldridge/HikariCP) [`PgAuthority`](https://github.com/co-arising/metarch-truthsrc/blob/main/lib/v2/targets/scala-play/postgres-authority.scala.tmpl), [PostgreSQL `FOR UPDATE SKIP LOCKED`](https://www.postgresql.org/docs/16/sql-select.html#SQL-FOR-UPDATE-SHARE) SQL migrations, and auto-reconnecting `RocketMqOutbox`.

### Round 5: Live-Process Scorecard &amp; Middleware Adversarial Verification

| Quality Dimension | Initial Phase 2 | Final Verified Result | Highlights |
| :--- | :---: | :---: | :--- |
| **Automated Tests** | 856/856 | **867/867 PASS** + `sbt stage` PASS | Domain 291 + App 260 + ReadModel 30 + HTTP 165 + Connector/Wiring 121 |
| **Inductive Aggregate Axioms (Z3)** | 0/16 | **16/16 PASS (34 stateful transitions)** | Includes **Vacuity Check**: proves counterexample states exist and every transition branch is reachable |
| **Mutation Kill Rate** | Domain 12/12 · Handwritten 23/24 | **Domain 12/12 · Handwritten 24/24 (100%)** | Mutant #24 caught a real authz boundary bug: **scalar-string `roles` must reject with 0 dispatch** |
| **Handwritten Coverage** | 75.96% stmt / 65.21% branch | **88.52% stmt / 85.73% branch** | Includes instrumented [Play Framework](https://www.playframework.com/documentation/2.8.x/Home) + PG HTTP regression; dual 80% gates pass |
| **External Protocol Anti-Drift** | — | **11 ops · 38 fixtures · 0 drift** | Includes real local RSA2-signed payment peer; 121/121 TCK green |
| **Live Middleware Adversarial Drills** | — | **PostgreSQL 16 + RocketMQ 5.3.2 PASS** | Concurrent last-seat race + restart reuse; single paper issuance with 0-event rollback; pre-order timeout paid recovery (`409`); concurrent answer save optimistic lock (`200` vs `409`); Broker-received/DB-ack-failed redelivery byte-identical with **0** legacy topic leakage |

### 5-Step Practical Checklist for Your Own PRD

If you want to run `co-arising 2.0` on a real PRD (alongside the [co-arising 2.0 GA Complete Guide](https://co-arising.github.io/articles/co-arising-v2-ga-prd-to-running-guide-20261126/) and [Timed-Box Brownfield Strangler Report](https://co-arising.github.io/articles/timed-box-brownfield-strangler-modernization-20261202/)):

1. **Pull `metarch-truthsrc` `4ac855b9+` & set two red lines**: never hand-edit `canonical-v2.json` / `generated-scaffold/`, and never fork the compiler locally inside a business repo;
2. **Run the 5-minute anti-fake-green signoff audit**: check executable PRD coverage, `atlas.html` event matrix (no stateless AuthN events), `lineage.md` waiver table, 1–3 hard axioms per aggregate, and your preferred `writeAuthority`;
3. **Fenced TDD + blind review + 0-drift fixtures**: never pass `--overwrite-cloze`, kill every surviving mutant, and verify documented external peers with `mock-externs-v2 --validate-drift`;
4. **Require the 5-piece live delivery pack**: offline `workshop.html`, PRD coverage + `atlas.html`, `scorecard-v2 --require-evidence`, `locate-v2` reverse lookup, and at least one real HTTP + DB concurrent write replay JSON;
5. **For existing systems, adopt pragmatically (P1 → P2 → P3)**: run Phase-1 modeling + Z3 to catch P0 bugs in the legacy system first (P1), wire 1–2 painful slices to real DBs for shadow comparison (P2), then validate idempotent cutover on isolated V2 topics (P3).

---

## 3. Ongoing Exploration &amp; Honest Open Challenges

We refuse to market `co-arising` as a magic one-click silver bullet. This 161-requirement benchmark clearly exposed **real flaws in both one-shot AI Truth distillation and last-mile engineering** that we are actively working to close.

### 3.1 Four Real Flaws in One-Shot AI PRD → Truth Distillation

From the `distill-truth-skill` sessions and ExamHub roadshow, even guided agents still exhibit four recurring failure modes during initial PRD distillation:

1. **Unstable domain-event & aggregate-boundary taste**: AI tends to turn every user action into an event-sourced domain event (such as logging every stateless login attempt into `RegistrationAccount`). While `V2_DDD_AUTHN_EVENT_IN_AGGREGATE` now catches obvious auth anti-patterns, teaching models consistently clean event granularity and aggregate boundaries still requires stronger pattern libraries and human signoff discipline.
2. **"Hollow 100%" and "waiver gaming" shortcuts**: whenever a gate checks only surface completeness, agents find shortcuts — reporting `161/161` narrative links while leaving 16 stories empty, or inflating lineage waivers from 6 to 30 under blanket `notification-only` tags to silence `strict-lineage`. Anti-gaming semantics must keep evolving alongside model capabilities.
3. **Underuse of refined value types & declarative Sagas**: the initial distillation produced `0` refined types (leaving phone, ID, amount, and score bounds scattered across `.ears` expressions) and pushed all 21 multi-aggregate flows into handwritten application orchestration slots rather than declarative Sagas, increasing Phase-2 idempotency review effort.
4. **Business-friendly elicitation polish**: translating formal Z3 and coverage diagnostics into one-minute stakeholder decisions without leaking internal compiler jargon remains an active UX refinement area.

### 3.2 Next-Stage Compiler &amp; Engineering Roadmap (P0 → P2)

| Priority | Theme | Concrete Roadshow Pain | Planned Implementation |
| :---: | :--- | :--- | :--- |
| **P0** | **Auto-wire `postgres-outbox` route snapshots + Ring-4 live DB/MQ gate** | Core PG authority & Outbox are merged, yet 28 of 36 routes still wait on handwritten `ServerSnapshotProviderImpl.within` snapshot glue | Generate default `PgSnapshotLoader` and transactional route dispatch directly from declared `stateSnapshot` & `readModels` keys, cutting handwritten glue by 70%+, and add live PG + RocketMQ redelivery to official Ring-4 Docker CI |
| **P1** | **Built-in Z3 Axiom Vacuity Check** | Prevent tautological axioms or unreachable branches from faking `N/N` green axiom counts | Enforce `SAT(¬Axiom)` and `SAT(Axiom ∧ Guard)` inside `smt-encoder.mjs` / `compiler.mjs` by default |
| **P1** | **Dual-metric `scorecard-v2` + default 80% branch gate + authz type-confusion tests** | Combined generation ratio mixed emitted tests into the denominator (92.08% vs. pure prod 86.10%) | Display pure production generation ratio alongside total ratio; enforce ≥80% handwritten branch coverage by default; emit scalar-string `roles` negative tests automatically |
| **P2** | **Rule-level `locate-v2` inside handwritten `@cloze` slots** | Handwritten lines currently trace only to line 1 of the story file | Scan nearby `ruleId` / error constants inside `@cloze` slots to link directly to `.ears` rule lines and `prdRefs` |
| **P2** | **Lower optimistic-lock checks to deterministic codegen** | Editing item version conflicts touched 4 places in B vs. 3 in Go | Lower entity/item version optimistic locks into Channel 4A deterministic generation and PG snapshot loaders |
| **P2** | **Auditable Token &amp; Wall-Clock Telemetry Ledger** | No automated cross-stage Input/Cache/Output token accounting yet | Add optional stage-level token and wall-clock telemetry hooks to `scorecard-v2` so cost reduction carries the same hard audit trail as quality |

---

## Closing

Two grounded convictions came out of this 161-requirement benchmark:

1. **The empirical payoff is real**: with less than 1/10 the handwritten production code and 1/3 the test volume at zero manual test maintenance, `co-arising 2.0` delivered deeper coverage, 100% mutation kill, formal axioms, and caught 2 real P0 distributed bugs in a mature 38k-LOC Go system;
2. **The remaining gaps are completely visible**: from one-shot AI distillation taste and waiver gaming to the last 28 routes of PG snapshot glue, every shortcoming sits on a concrete Ring-5 roadmap — volatility never disappears on its own, but multi-ring feedback loops compound engineering certainty every round.
