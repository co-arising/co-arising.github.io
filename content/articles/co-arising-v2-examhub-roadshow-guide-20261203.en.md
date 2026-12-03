# From a 161-Requirement Production PRD to a Green Live Service: co-arising 2.0 Roadshow Field Report, Hands-On Guide & Roadmap

There are two easy ways to fake an AI software-engineering demo: build a three-minute TodoList CRUD app, or benchmark against a broken baseline. We deliberately chose the opposite — taking a real production-grade PRD spanning **15 specification documents and interactive prototypes with 161 in-scope requirements** (anonymized here as **ExamHub**, an online practical certification platform) and running a head-to-head field roadshow against an already-hardened **38,019-LOC handwritten Go production implementation (52,433 LOC of tests, 805 top-level tests)** authored by a seasoned architect. This report documents all six rounds of real friction and Ring-5 evolution, provides a practical PRD-to-Live-Service playbook for teams trying `co-arising 2.0`, and tracks what has already landed on [metarch-truthsrc](https://github.com/co-arising/metarch-truthsrc) `main` ([`990c3dc`](https://github.com/co-arising/metarch-truthsrc/commit/990c3dc) → [`f4155ad`](https://github.com/co-arising/metarch-truthsrc/commit/f4155ad) → [`4ac855b9`](https://github.com/co-arising/metarch-truthsrc/commit/4ac855b9)) versus what comes next.

<div class="co-report co-taxonomy">
<div class="verdict">
<p><strong>Key empirical takeaways up front:</strong></p>
<p><strong>1. Against a 38k-LOC battle-tested Go production baseline, co-arising 2.0 surfaced 2 real P0 distributed-consistency gaps.</strong> Both sat in the exact seams where financial loss and state divergence happen in production: (a) losing the merchant trade reference when an initial pre-order rolls back inside an uncommitted PG transaction, opening a duplicate-charge window; and (b) publishing directly to MQ after DB commit without a same-transaction outbox relay. Catching those two gaps alone paid back the entire Phase-1 modeling run.</p>
<p><strong>2. Only 13.90% handwritten production code (3,177 LOC) backed a full green formal &amp; runtime verification stack.</strong> Version B generated <strong>19,676 LOC of production Scala (86.10%)</strong> plus <strong>17,170 LOC of locked black-box tests (0 handwritten maintenance)</strong>, passing <strong>867/867 tests</strong>, <strong>16/16 Z3 inductive aggregate axioms (with vacuity checks)</strong>, <strong>88.52% statement / 85.73% branch coverage</strong> inside the handwritten isolation zone, <strong>100% mutation kill rate</strong> (12/12 domain, 24/24 handwritten), and <strong>0 drift across 11 external operations (38 independent fixtures)</strong> — verified live against PostgreSQL 16 + RocketMQ 5.3.2.</p>
<p><strong>3. Every roadshow wall fed back into official <code>metarch-truthsrc</code> <code>main</code> (<code>990c3dc</code> → <code>f4155ad</code> → <code>4ac855b9</code>).</strong> Progressive A/B/C elicitation, dual-metric PRD executable coverage gates, typed 3-state external contracts <code>ExternOutcome[T]</code>, DDD stateless-login &amp; lineage waiver-inflation gates, and hardened single-DB <code>writeAuthority: postgres-outbox</code> + <code>outboxTopic</code> (HikariCP + auto-generated SQL migration + auto-reconnecting <code>RocketMqOutbox</code>) are all merged into <code>main</code>. At the same time, this report honestly exposes our biggest remaining bottleneck: 28 of 36 routes still wait on handwritten PG snapshot glue, defining our next P0 milestone.</p>
</div>

<section class="hero-strip" id="co-metrics" aria-label="ExamHub roadshow empirical metrics">
<div>
<div class="metric-val accent">161 / 161</div>
<div class="metric-label">Executable behavioral PRD coverage raised from <strong>70.8% → 100%</strong> (35 domain + 21 app = 56 Z3 specs, 0 errors, 0 cards)</div>
</div>
<div>
<div class="metric-val accent">86.1%</div>
<div class="metric-label">Pure production code deterministically generated (19,676 generated LOC vs. 3,177 handwritten LOC; Go baseline: 38,019 LOC 100% handwritten)</div>
</div>
<div>
<div class="metric-val">867 / 867</div>
<div class="metric-label">Tests passing + <strong>16/16</strong> Z3 axioms + <strong>100%</strong> mutation kill (24/24 handwritten) + <strong>88.5% / 85.7%</strong> handwritten stmt/branch coverage</div>
</div>
<div>
<div class="metric-val accent2">2 P0 + PG</div>
<div class="metric-label">Caught <strong>2 P0 distributed gaps</strong> in mature Go baseline; live PG16 + RocketMQ 5.3.2 verified and merged into <code>4ac855b9</code></div>
</div>
</section>
</div>

## Prologue: A Deliberately Tough Head-to-Head Roadshow

Two ground rules kept this roadshow completely honest:

- **One real production PRD**: 15 business documents and interactive prototypes totaling **161 in-scope requirements** (plus 3 deferred, 1 out-of-scope) covering candidate enrollment & payment, concurrent seat reservation, exam paper issuance, timed hands-on item saving, deadline auto-submission, dual-grader conflict prevention, score file & email delivery, and 11 external integrations (payment gateway, external authoring workbench token exchange, group chat bot alerts, SMS, and MQ).
- **A formidable baseline (Version A)**: an existing **Go production implementation** written by an experienced architect — **38,019 LOC of handwritten production code + 52,433 LOC of handwritten tests (805 top-level tests) + 72 OpenAPI contracts (569 request/response assertions)**, complete with real [PostgreSQL](https://www.postgresql.org/docs/16/index.html) and TLS SMTP integration tests for concurrent exam starts, deadline races, item optimistic locking, dual-grader writes, and lost SMTP receipts.

The goal was straightforward: **start strictly from the exact same SHA-256-identical PRD, run `co-arising 2.0` (Version B) end-to-end from truth distillation through [Z3 SMT](https://github.com/Z3Prover/z3) proofs, deterministic codegen + isolated `@cloze` slots, and live PostgreSQL/RocketMQ execution — then put Version A and Version B side by side on a read-only audit bench.**

## 1. Six Rounds of Real Friction & System-Level Evolution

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
  <text x="537" y="96" text-anchor="middle" class="arch-t-sub">Type Wall Broken</text>
  <text x="537" y="114" text-anchor="middle" class="arch-t-sub">ExternOutcome[T]</text>
  <text x="537" y="132" text-anchor="middle" class="arch-t-sub">+ PG Outbox PoC</text>

  <line x1="602" y1="100" x2="618" y2="100" class="arch-wire" marker-end="url(#eh-ink)"/>

  <rect x="620" y="54" width="130" height="92" rx="4" class="arch-card-teal"/>
  <text x="685" y="76" text-anchor="middle" class="arch-t-title">Round 5</text>
  <text x="685" y="96" text-anchor="middle" class="arch-t-sub">867/867 Green</text>
  <text x="685" y="114" text-anchor="middle" class="arch-t-sub">16 Axioms · 100% Mut</text>
  <text x="685" y="132" text-anchor="middle" class="arch-t-sub">PG16 + RMQ5.3 Live</text>

  <line x1="750" y1="100" x2="766" y2="100" class="arch-wire" marker-end="url(#eh-ink)"/>

  <rect x="768" y="54" width="124" height="92" rx="4" class="arch-card"/>
  <text x="830" y="76" text-anchor="middle" class="arch-t-title">Round 6</text>
  <text x="830" y="96" text-anchor="middle" class="arch-t-sub">A/B Audit Bench</text>
  <text x="830" y="114" text-anchor="middle" class="arch-t-sub">38k Go vs. 3.1k</text>
  <text x="830" y="132" text-anchor="middle" class="arch-t-sub">Handwritten Scala</text>

  <rect x="14" y="186" width="892" height="138" rx="4" class="arch-band-teal"/>
  <text x="28" y="208" class="arch-t-band-teal">RING 5 UPSTREAM CLOSURE · Merged Cleanly into metarch-truthsrc main (Single-Track)</text>

  <rect x="28" y="224" width="272" height="84" rx="4" class="arch-card-teal"/>
  <text x="164" y="246" text-anchor="middle" class="arch-t-title">990c3dc · Typed Externs &amp; Gates</text>
  <text x="164" y="266" text-anchor="middle" class="arch-t-sub">ExternOutcome[T] + Z3 QF_LIA Desugaring</text>
  <text x="164" y="284" text-anchor="middle" class="arch-t-sub">@FROM_EXTERN · AuthN &amp; Waiver Gates</text>

  <line x1="300" y1="266" x2="322" y2="266" class="arch-wire-teal" marker-end="url(#eh-teal)"/>

  <rect x="324" y="224" width="248" height="84" rx="4" class="arch-card"/>
  <text x="448" y="246" text-anchor="middle" class="arch-t-title">f4155ad · SPEC-S19 Fix</text>
  <text x="448" y="266" text-anchor="middle" class="arch-t-sub">Roadshow patch surfaced import regression</text>
  <text x="448" y="284" text-anchor="middle" class="arch-t-sub">Ring-3 acceptance suite restored to green</text>

  <line x1="572" y1="266" x2="594" y2="266" class="arch-wire-teal" marker-end="url(#eh-teal)"/>

  <rect x="596" y="224" width="296" height="84" rx="4" class="arch-card-teal"/>
  <text x="744" y="246" text-anchor="middle" class="arch-t-title">4ac855b9 · postgres-outbox Merged</text>
  <text x="744" y="266" text-anchor="middle" class="arch-t-sub">100% Reuse · HikariCP + SQL DDL + RMQ</text>
  <text x="744" y="284" text-anchor="middle" class="arch-t-sub">pre-pr 191/191 · ring3 33/33 · 0 Regress</text>

  <line x1="537" y1="146" x2="537" y2="186" class="arch-wire-teal" marker-end="url(#eh-teal)"/>
</svg>
</figure>
</div>

### Round 1: Accurate Backpressure, Terrible Human UX

Feeding all 15 documents into PRD ↔ Truth distillation immediately proved the compiler's analytical value by catching 8 genuine high-risk PRD ambiguities:

- PII masking & retention for ID numbers/phone numbers, plus minor guardian consent;
- Manual financial reconciliation & channel rejection handling after 3 consecutive `UNKNOWN` payment probes;
- Duplicate-charge evidence when closing an old seat-transfer order while the replacement order query stays empty;
- Short-lived token SSO handoff and outage recovery for the external authoring workbench;
- Concurrent recipient edits during email dispatch, plus target [Apache RocketMQ](https://rocketmq.apache.org/docs/quickStart/01quickstart/) DLQ & retry caps.

**The UX failure**: the agent dumped an 8-row wall of dense, jargon-heavy essay questions all at once. Faced with decision fatigue, the human replied *"you decide for me"* — silently burying real product risks.

**Ring-5 Skill upgrade**: we immediately upgraded the [`coarising_distill` discovery playbook](https://github.com/co-arising/metarch-truthsrc/blob/main/skills/coarising_distill/references/discovery_and_uncertainty.md):

1. **Progressive proposal-first elicitation**: ask only **1–2 atomic A/B/C choices per turn**, lead with a `(Recommended)` option, and state the exact business consequence of choosing or deferring each option;
2. **5-archetype information-gap router**:
   - *Business policy* → A/B/C proposals with recommended default;
   - *Legal & privacy* → jurisdiction-first funnel, then regulation-calibrated proposals with a `pending-counsel` escape hatch;
   - *External wire protocols* → request specs/redacted payloads/legacy code from engineers — never fabricate wire codes;
   - *Ops config* → capture config keys only (`notify.bot.base_url`), never URLs or secrets;
   - *PRD vs. prototype conflicts* → show both excerpts side-by-side for a precedence ruling.
3. **Zero-jargon debt translation**: never dump raw tokens (`openHotspots`, `unverifiedExterns`, `narrativeOnlyStories`) without explaining in plain language which concrete features will not work yet.

### Round 2: Puncturing the "100% Table-of-Contents" Fake-Green Illusion

Once the last blocking config key was supplied, Phase-1 strict compilation exited `0` with 22 Z3-verified specs, 0 clarification cards, `161/161` forward PRD traceability, and `42/42` reverse use-case/story coverage.

Without our new **dual-metric anti-fake-green gate**, a team would have signed off right there. Instead, the report exposed the truth:

> **Narrative traceability was `161/161 (100%)`, yet executable behavioral coverage was only `114/161 (70.8%)`** — **47 requirements** lived only in prose links, and **16 stories** had zero application `.ears` rules (including overdue order reconciliation, abnormal refunds, and staff workbench queues).

Like a book whose table of contents is complete while 16 chapters remain blank, moving to Phase 2 would have generated **0 lines of orchestration logic** for those 16 stories. Completing all 16 stories in four batches took **12 minutes**:

- Executable behavioral coverage jumped from **`114/161 (70.8%)` → `161/161 (100%)`**;
- Z3 verified **35 domain slices + 21 application stories = 56 behavioral specs** (0 errors, 0 warnings, 0 clarification cards);
- 35 edge-case boundary probes (deadlines, upload caps, 3rd `UNKNOWN` payment check, late settlement, lost SMTP receipt) all hit their expected branches.

### Round 3: A 5-Minute Pre-Signoff Architecture Audit Catches Two Classic AI Blind Spots

Opening the offline `signoff/atlas.html` before signing off took **5 minutes** and caught two subtle anti-patterns plus one confirmed good design:

1. **Blind spot 1: Stateless login modeled as an Event-Sourced aggregate event**
   - `CandidateLoggedIntoRegistrationPlatform` appeared on the account aggregate, appending a domain event on every verification-code login.
   - **Fix**: keep routine login/JWT issuance at the inbound AuthN boundary (**0 aggregate events**); emit `RegistrationAccountRegistered` only on first-time auto-registration, and record the decision in `Hotspots`.
2. **Blind spot 2: Lineage waivers inflated from `6` to `30` ("waiver-gaming to green")**
   - To pass `--strict-lineage`, the AI bulk-tagged unconsumed fields with `external-read` and `notification-only` waivers.
   - **Audit result**: **22 of 30 waivers were revoked**, leaving only **8 legitimate waivers** — restoring **29 real field dataflows** and catching two genuine missing wires (**actual paid amount missing from reconciliation view**, and **email delivery success unbound to explicit SMTP acceptance receipt**).
3. **Confirmed good design: separate `ChannelPaymentOrder` aggregate**
   - Keeping `ChannelPaymentOrder` separate from `EnrollmentOrder` cleanly handles late payment callbacks arriving after an enrollment order has timed out and released its seat, enabling idempotent deduplication and full abnormal refund without reopening the closed enrollment.

### Round 4: Hitting a Real Compiler Boundary — Typed `ExternOutcome[T]` & PostgreSQL Single-Writer Outbox

Entering Phase 2 immediately surfaced a real compiler limitation:

> Payment query/refund RPCs and external workbench token exchange were generated as returning `Boolean / Future[Boolean]`, whereas the application stories needed **actual paid amount, channel trade status, refund receipt ID, and short-lived SSO tokens**.

Inspecting [`structure-loader.mjs`](https://github.com/co-arising/metarch-truthsrc/blob/main/lib/v2/structure-loader.mjs) and the Play emitters showed why: earlier bank-batch externs were all Boolean predicates. This friction drove **two parallel breakthroughs that have now both landed cleanly on `main`**:

1. **Official Route-C Typed External Contracts ([`990c3dc`](https://github.com/co-arising/metarch-truthsrc/commit/990c3dc))**: reuses `externContracts[].returns: <ValueObject>` to emit strongly-typed 3-state **`ExternOutcome[T] = Ok(value) | Rejected(code, detail) | Unknown(reason)`** (eliminating `false` vs. `unknown` conflation), desugars `.outcome` and projected scalar fields into pure `QF_LIA` in Z3 (zero ADT overhead), tracks `@FROM_EXTERN` in lineage, and permanently enforces `V2_DDD_AUTHN_EVENT_IN_AGGREGATE` and `V2_LINEAGE_BLANKET_WAIVER` / `V2_LINEAGE_WAIVER_INFLATION`. All 161 ExamHub requirements compiled strictly on the first try.
2. **PostgreSQL Single-Writer + Transactional Outbox — from Roadshow PoC to Hardened Official Merge ([`f4155ad`](https://github.com/co-arising/metarch-truthsrc/commit/f4155ad) + [`4ac855b9`](https://github.com/co-arising/metarch-truthsrc/commit/4ac855b9))**:
   - The roadshow verified `PgAuthority` + `RocketMqOutbox` live on PostgreSQL 16 + RocketMQ 5.3.2 (updating `stream`, `event`, and `outbox` on one JDBC connection so a second aggregate's rejection rolled back to **0 events / 0 outbox rows**; injecting a first-ack DB failure yielded **2 broker messages sharing 1 stable `eventId`** on the new topic and **0 messages** on the legacy topic) and contributed back an 8-file, +376-line generator patch (which also surfaced a `SPEC-S19` wildcard-import regression, fixed in `f4155ad`).
   - We then applied **6 production hardenings** and merged it cleanly into `main` (`4ac855b9`): **no new `--target` profile or forked generator** — it stays inside the single `scala-cqrs-play-service-v2` generator with **100% reuse** of all domain, application, API, Authz, `ExternOutcome[T]`, and test emitters, adding only declarative `writeAuthority: postgres-outbox` (default `akka-cluster-sharding` remains byte-for-byte identical) + optional `outboxTopic: <LOGICAL_TOPIC>` and 2 lightweight emitters ([`postgres-authority.mjs`](https://github.com/co-arising/metarch-truthsrc/blob/main/lib/v2/targets/scala-play/postgres-authority.mjs) + [`rocketmq-outbox.scala.tmpl`](https://github.com/co-arising/metarch-truthsrc/blob/main/lib/v2/targets/scala-play/rocketmq-outbox.scala.tmpl)). Hardening included full context parameterization (zero `exam` hardcoding), auto-generated `conf/evolutions/postgres/001_<ctx>_authority.sql` DDL (using [PostgreSQL `FOR UPDATE SKIP LOCKED`](https://www.postgresql.org/docs/16/sql-select.html#SQL-FOR-UPDATE-SHARE)) and `conf/reference.conf` blocking JDBC dispatcher, **[HikariCP](https://github.com/brettwooldridge/HikariCP) `HikariDataSource`** with `ApplicationLifecycle` shutdown hook, auto-reconnecting `ReusableConnection` in `RocketMqOutbox`, strict logical-topic validation (`V2_WRITE_AUTHORITY`, `V2_OUTBOX_TOPIC`, `V2_OUTBOX_AUTHORITY`), and multi-subdomain BC merge propagation/conflict checks.

### Round 5: Phase-3 Live Service Closure — Full Green Scorecard & Middleware Proofs

Adding 16 explicit aggregate axioms, per-item optimistic locking (`expectedVersion`), and an isolated RocketMQ V2 topic produced a full green scorecard backed by real-process evidence:

| Quality Dimension | First Phase-2 Pass | Final Verified Result | Key Takeaway |
| :--- | :---: | :---: | :--- |
| **Automated Tests** | 856/856 | **867/867 PASS** + `sbt stage` PASS | Domain 291 + App 260 + ReadModel 30 + HTTP 165 + Connectors/Wiring 121 |
| **Aggregate Z3 Axioms** | 0/16 | **16/16 PASS (34 stateful transitions)** | Includes **Vacuity Check** proving invalid states and each transition branch are reachable |
| **Mutation Kill Rate** | Domain 12/12 · HW 23/24 | **Domain 12/12 · Handwritten 24/24 (100%)** | Mutant #24 caught a real AuthZ bug: passing a scalar string in `roles` must fail closed with 0 dispatch |
| **Handwritten Coverage** | 75.96% stmt / 65.21% branch | **88.52% stmt / 85.73% branch** | Includes instrumented [Play Framework](https://www.playframework.com/documentation/2.8.x/Home) + PG HTTP regressions; passes both 80% gates |
| **External Protocol Drift** | — | **11 operations · 38 fixtures · 0 drift** | Includes local RSA2-signed payment counterparty; 121/121 TCK green |
| **Live Middleware Adversarial Tests** | — | **PostgreSQL 16 + RocketMQ 5.3.2 green** | (1) Concurrent last-seat race + restart reuse of QR & deadline; (2) Concurrent exam start yields 1 paper, loser leaves 0 events / 0 outbox; (3) Pre-order timeout probes 250-fen receipt and blocks re-order (`409 PAYMENT_RECEIVED`); (4) Concurrent item save yields `200` vs. `409 ANSWER_VERSION_CONFLICT`; (5) Broker-acked / DB-ack-failed redelivery matches byte-for-byte with **0** legacy-topic pollution |

### Round 6: Head-to-Head A/B Audit — 38k-LOC Mature Go (A) vs. co-arising 2.0 Scala (B)

Auditing both systems built from the exact same 15-file PRD yielded an unusually clear engineering scorecard:

| Dimension | Version A · Mature Handwritten Go | Version B · co-arising 2.0 Scala |
| :--- | :--- | :--- |
| **Production Code & Handwritten Surface** | 427 files, **38,019 LOC (100% handwritten)** | 529 generated files **19,676 LOC** + 43 handwritten files **3,177 LOC** (22,853 total; **86.10% pure production generated, 13.90% handwritten**; 92.08% including generated tests) |
| **Test Assets & Assurance Depth** | 294 handwritten test files **52,433 LOC** (805 top-level tests); `go test` **57.8% statement coverage** (no mutation gate, no Z3 proofs) | 69 locked generated test files **17,170 LOC (0 handwritten upkeep)**, **867/867 PASS**; handwritten **88.52% stmt / 85.73% branch** + **100% mutation kill** + **16/16 Z3 axioms** |
| **Critical Seam 1: Pre-Order Timeout With Real Paid Receipt** | **Gap found**: writes local order and calls external pre-order inside one uncommitted PG transaction; rollback loses the merchant trade reference and opens a duplicate-charge window | **Closed**: commits payment intent independently before calling gateway; retries probe existing trade first; commits paid receipt, channel event, and outbox atomically |
| **Critical Seam 2: Crash Between DB Commit & MQ Publish** | **Gap found**: publishes directly to MQ after DB commit with no generic same-transaction outbox relay | **Closed on producer side**: commits domain event and [Transactional Outbox](https://microservices.io/patterns/data/transactional-outbox.html) row atomically; fault-injected RocketMQ broker proof confirms lossless redelivery and 0 legacy-topic pollution |
| **End-to-End Route Completeness (Honest Tally)** | **Clearly ahead**: all 72 OpenAPI operations wired end-to-end (3-portal auth, deadline submit, dual grading, OSS, Excel, TLS SMTP) | **Deep slice, narrow breadth**: **8 of 36** business routes wired to PG; remaining **28 routes** (grading, deadline submit, draft save, queries, email) still return `503` at the handwritten snapshot adapter |
| **Rule-Change Touchpoints & Traceability** | Changing "item version conflict" touches **3 places**; no automatic code-line → PRD reverse lookup | Changing "item version conflict" touches **4 places** (port + EARS + handwritten slot + handwritten PG snapshot); generated code resolves to exact `.ears` lines (`ExamRecordRules.scala:20 -> exam-record-start.ears:16`), while handwritten slots currently resolve only to story line 1 |

<div class="co-report co-taxonomy">
<div class="verdict">
<p><strong>The clearest takeaway from this A/B audit:</strong></p>
<p><strong>If you must ship the full feature surface today</strong>: ship the fully wired Go service (A), but <strong>immediately backport the 2 P0 fixes discovered by B</strong> (independent payment-intent commit + transactional outbox). Preventing those two production failure modes alone justifies running <code>co-arising 2.0</code>.</p>
<p><strong>For long-term quality and maintenance leverage</strong>: B achieved formal axioms, 100% mutation kill, and zero-drift external contracts with less than <strong>1/10th the handwritten production code</strong> and <strong>zero handwritten locked tests</strong> — while cleanly exposing our next bottleneck: automating PG route snapshot wiring.</p>
</div>
</div>

## 2. Hands-On Playbook: From Your Own PRD to a Live Verified Service

Follow these 5 steps (alongside the [co-arising 2.0 GA Complete Guide](https://co-arising.github.io/articles/co-arising-v2-ga-prd-to-running-guide-20261126/) and our [Timed-Box Brownfield Modernization Report](https://co-arising.github.io/articles/timed-box-brownfield-strangler-modernization-20261202/)) to bypass every pitfall we hit during the roadshow.

### Step 0: 30-Second Pre-Flight Check

1. **Pin official `main`**: ensure `metarch-truthsrc` is at **[`4ac855b9`](https://github.com/co-arising/metarch-truthsrc/commit/4ac855b9) or later** (includes progressive A/B/C elicitation, dual-metric PRD coverage gates, typed `ExternOutcome[T]`, DDD AuthN/waiver gates, and hardened `writeAuthority: postgres-outbox` + `outboxTopic`).
2. **Set two red lines for your coding agent**:
   - Never hand-edit `canonical-v2.json` or `generated-scaffold/`;
   - **Never fork/patch local `metarch-truthsrc` ad hoc** when hitting a compiler boundary — upgrade on official `main` or submit a clean Ring-5 patch upstream.

### Step 1: PRD Distillation, Write-Authority Choice & 5-Minute Anti-Fake-Green Checklist

Before signing off Phase 1, run through all 6 checks instead of trusting exit code `0`:

1. **Check both PRD coverage metrics** in `signoff/prd-coverage.md`: look at **executable behavioral coverage**, not just narrative traceability. Either close remaining narrative-only stories in batches or explicitly mark MVP deferrals with `status: deferred`.
2. **Scan the Event Matrix in `signoff/atlas.html`**: catch stateless AuthN actions erroneously modeled as aggregate events, and verify cross-lifecycle financial vs. order aggregate boundaries.
3. **Audit `signoff/lineage.md` §2 waiver totals**: challenge any spike in `external-read` or blanket `notification-only` waivers so AI cannot "waiver-game" past real missing wires.
4. **Declare data-returning RPCs cleanly upfront**: set `externContracts[].returns: <ValueObject>`, list `wire.responseFields`, use `outcomeMapping: ok | rejected | unknown`, and branch on `.outcome` / `.<field>` in `.story.ears`.
5. **Author 1–3 hard `axioms:` per aggregate**: never leave `0/N` — let Z3 inductively prove your core business invariants.
6. **Choose your write authority declaratively (optional)**: keep the default `akka-cluster-sharding` for distributed Akka Persistence + Projections, or set `writeAuthority: postgres-outbox` (plus optional `outboxTopic: <LOGICAL_TOPIC>`) in `structures/*.yaml` for a single-database PostgreSQL ACID + Transactional Outbox deployment — fully orthogonal to `ExternOutcome[T]`, with auto-generated HikariCP `PgAuthority`, SQL migration, `reference.conf`, and `RocketMqOutbox` (leaving only business snapshot queries in `ServerSnapshotProviderImpl.within`).

### Step 2: Phase-2 Generation, Blind Review & Counterparty Fixtures

1. Run `generate-v2` and `emit-tests-v2` (never pass `--overwrite-cloze` once handwritten slots exist).
2. Implement `handwritten/` slots one by one via `coarising-cloze-worker`, followed by independent blind review and `verify-v2 --strict --mutation-gate --handwritten-mutation-gate` — **never ignore a single surviving mutant**.
3. For every external system with partner specs or legacy code, author independent `governance/counterparty-fixtures/*.yaml` via `coarising-extern-integrate` and pass `mock-externs-v2 --validate-drift` (0 drift) plus Connector/Wiring TCKs.

### Step 3: Phase-3 Live Acceptance Five-Pack

Require tangible, inspectable artifacts rather than a verbal "all tests pass":

1. **Offline `workshop.html`** linking knowledge nodes to code, locked tests, mutation, and blind-review logs;
2. **PRD Coverage + `atlas.html`** confirming `CURRENT` PRD fingerprint and checked unmapped text;
3. **`scorecard-v2 --require-evidence`** verifying aggregate axioms, pure production generation ratio, handwritten statement/branch coverage, domain/handwritten mutation kill rates, and 100% file governance classification;
4. **Bi-directional `locate-v2`** spot-checking both generated and handwritten lines back to `.ears` rules and PRD lines;
5. **Live process replay** executing at least one concurrent write transaction over real HTTP + real DB (`401 / 403 / 400 / 200 / 409` + restart recovery) with saved raw JSON evidence.

### Step 4: Pragmatic Brownfield Adoption (P1 → P2 → P3)

- **P1**: Run Phase-1 modeling + Z3 + lineage audit to uncover hidden distributed flaws in your legacy system and patch P0 bugs immediately;
- **P2**: Wire 1–2 highest-contention vertical slices to your real DB and run shadow/parity tests against legacy integration suites;
- **P3**: Verify producer/consumer idempotency on versioned topics (`*_V2`) before gradual traffic cutover.

## 3. Iteration Roadmap (`metarch-truthsrc` Ring-5 Evolution)

### Already Merged on Official `main` (`990c3dc` → `f4155ad` → `4ac855b9`)

- Progressive A/B/C proposal-first interview protocol, 5-archetype gap router, and zero-jargon debt translation;
- Dual-metric PRD coverage gates (`V2_PRD_NARRATIVE_ONLY`, `V2_LINEAGE_UNSPECIFIED_STORY`) and `scorecard-v2` release blocking;
- Strongly-typed data-returning external contracts **`ExternOutcome[T]`** + Z3 `QF_LIA` scalar desugaring + `@FROM_EXTERN` lineage + response-field drift checks;
- Stateless AuthN event smell (`V2_DDD_AUTHN_EVENT_IN_AGGREGATE`) and blanket/inflated lineage waiver gates (`V2_LINEAGE_BLANKET_WAIVER`, `V2_LINEAGE_WAIVER_INFLATION`);
- **Hardened `writeAuthority: postgres-outbox` + `outboxTopic` ([`4ac855b9`](https://github.com/co-arising/metarch-truthsrc/commit/4ac855b9))**: 100% reuse inside single-track `scala-cqrs-play-service-v2`, context-parameterized HikariCP [`PgAuthority`](https://github.com/co-arising/metarch-truthsrc/blob/main/lib/v2/targets/scala-play/postgres-authority.scala.tmpl), auto-generated `001_<ctx>_authority.sql` DDL & `conf/reference.conf`, auto-reconnecting Claim-Check `RocketMqOutbox`, and BC merge conflict checking — verified green across `pre-pr` (191/191 `test:v2`, 58/58 Wave-9), `ring3` (33/33 acceptance including `SPEC-S19`, `SPEC-S32`, `SPEC-S33`), and downstream `appssv-v2` Ring 0 zero-regression.

### Next-Stage Priority Backlog

| Priority | Theme | Roadshow Pain Point | Concrete Design |
| :---: | :--- | :--- | :--- |
| **P0** | **Automated `postgres-outbox` Route Snapshot Wiring + Ring-4 Docker DB/MQ Gate** | Core PG transaction & outbox engine is merged, but 28 of 36 business routes still required handwritten `ServerSnapshotProviderImpl.within` snapshot lookup glue | Auto-emit default `PgSnapshotLoader` and `ServerSnapshotProviderImpl.within` transaction dispatch from declared `stateSnapshot` & `readModels` keys (cutting remaining route glue by 70%+), and add live PG + RocketMQ redelivery E2E to official Ring-4 Docker CI |
| **P1** | **Built-In Z3 Axiom Vacuity Check** | Prevent AI from passing `N/N` axiom counts with tautologies or unreachable guards | Enforce `SAT(¬Axiom)` (non-tautology) and `SAT(Axiom ∧ Guard)` (branch reachability) inside `smt-encoder.mjs` / `compiler.mjs` |
| **P1** | **Split Generation Ratio + 80% Branch Gate + Role-Type Confusion Counterexample** | Scorecard blended generated tests into the generation ratio (92.08% vs. 86.10% pure production); branch coverage & scalar-role security need default gates | Report pure production ratio separately from test-inclusive ratio; gate handwritten branch coverage ≥ 80% by default; emit scalar-string `roles` rejection counterexamples in locked HTTP specs |
| **P2** | **Rule-Level `locate-v2` Inside Handwritten `@cloze` Slots** | Handwritten lines currently trace only to story file line 1 instead of the exact EARS rule & PRD sentence | Match nearest `ruleId` / error-code constants inside `@cloze` slots back to exact `.ears` rule lines and `prdRefs` |
| **P2** | **Deterministic Optimistic-Locking / Version-Check Lowering** | Editing an item version-conflict rule touched 4 files in Version B vs. 3 in Go | Lower standard entity/sub-item optimistic version checks into Channel 4A deterministic generation and generated PG snapshot loaders |

## Closing

What made this roadshow truly compelling was not `867/867` or `16/16` in isolation — it was completing a full **Ring-5 (On-the-Loop) engineering evolution loop**:

1. Chaining requirement coverage, mathematical axioms, data lineage, external wire contracts, mutation killing, and live middleware proofs into one automated backpressure loop caught two real P0 distributed-consistency bugs even against a 38k-LOC battle-tested Go production system;
2. Every single wall we hit — from progressive elicitation and dual-metric PRD coverage to `ExternOutcome[T]` and hardened `writeAuthority: postgres-outbox` — graduated from a local roadshow workaround into a permanent, CI-verified capability of `metarch-truthsrc`.

Closing the final mile of automated PG route snapshot wiring, built-in Z3 vacuity checking, and rule-level handwritten traceability will complete `co-arising 2.0`'s transition from a high-assurance domain compiler into an end-to-end single-DB and distributed production foundation.
