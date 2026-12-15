# Why $0.10 Isn't Always $0.10 — Precision Drift Benchmark Report

> **Companion video:** [precision-drift.mp4](./precision-drift.mp4) (`28.4 s` · AI in FinTech, Day 1)  
> **Source audit:** `riffty-assets/benchmarks/quarkus_dev_2027_talk2/case-04-opennlp-bigdecimal-precision-drift/CASE_REPORT.md` (`apache/opennlp@11f2794e`, OpenJDK `25.0.2`, `JAVA-BIGDEC-001`)

---

## 1. Executive Summary (Pain Solved First)

### The Pain We Solve
Financial, billing, and AI token-metering systems rely on exact decimal arithmetic—yet constructing a decimal type directly from a binary floating-point value (`new BigDecimal(0.1d)`) fossilizes IEEE-754 representation error into a **55-digit decimal payload**:

```text
0.1000000000000000055511151231257827021181583404541015625   (scale = 55, precision = 55)
```

At production scale (millions of payments or AI token billing events), this single defect (**CWE-681 / CWE-1339**) causes two compounding failures:
- **Silent Ledger Drift:** Numbers stop reconciling (`1 / 0.1` evaluates to `9.999999999999999444888487687421761` instead of `10`, and 1M mixed-rate billing ops silently under-bill).
- **Hidden Compute & Heap Collapse:** A `scale = 55` payload evicts `BigDecimal` from its 64-bit `intCompact` fast-path onto heap-allocated `BigInteger` arrays, burning **~1.16 GiB** of heap per 1M operations.

### Case Summary — Apache OpenNLP 1M-Op Stress Benchmark
We benchmarked **Riffty Tier 2 (`javac` semantic resolution, `JAVA-BIGDEC-001`)** on `apache/opennlp` (`LanguageModelTestUtils.java`, commit `11f2794ec509cdd86c0408d8b08b541954fa4265`) on **OpenJDK 25.0.2** across 1,000,000 warmed-up operations:

| Outcome | Measured Result | Business Meaning |
|---|---|---|
| **Scale on `0.1d`** | `55` → **`1`** (**`55×`** smaller scale) | Eliminates 55 digits of IEEE-754 binary noise and restores 64-bit `intCompact` fast-path |
| **1M-Op Mixed-Rate Drift** | `1.3345 × 10⁻¹²` (under-billed) → **`0.00000`** | Zero ledger drift across 1,000,000 mixed-rate billing operations |
| **1M-Op `0.1d` Ledger Drift** | `5.5511 × 10⁻¹²` → **`0.0`** | Exact decimal reconciliation at scale |
| **1M-Op Calculation Time** | `302.28 ms` → **`42.92 ms`** (**`7.04×`** faster, `-85.8%`) | Cuts numeric hot-path latency by over 7× |
| **1M-Op Throughput** | `3.31M ops/sec` → **`23.30M ops/sec`** (`+604%`) | Higher billing/metering capacity on the same hardware |
| **1M-Op Heap Allocation** | `1,248.00 MB` → **`138.35 MB`** (**`9.02×`** less memory, **`-88.9%`**) | Cuts GC pressure and cloud memory footprint by ~89% |
| **Bytecode & Overload Safety** | `4 → 0` unsafe `(D)V`, `1 → 1` safe `(I)V` preserved | Compiler-exact fix with zero false rewrites on `int` overloads |

---

## 2. Solution — Three Deterministic Engineering Habits

1. **Exact Decimals:** Construct decimals from canonical values (`BigDecimal.valueOf(double)` or exact `String` literals), never from raw binary floats (`new BigDecimal(double)`).
2. **Verify Types, Not Just Syntax:** Blind regex or syntax-only linters miss `double` local variables (`ngramProbability`, `p`) or break valid `int` overloads (`new BigDecimal(testSet.size())`). Tier 2 `javac` symbol resolution heals all 4 `double` sites while leaving the `int` overload untouched.
3. **Automate the Guardrail in CI:** Enforce `riffty check --require-tier2` pre-merge so precision drift is blocked before code ever reaches production reconciliation.

---

## 3. Technical Verification — Bytecode & Stress Proof

### 3.1 Bytecode & Overload Safety (`javap -c` on `LanguageModelTestUtils.class`)

| JVM Bytecode Descriptor | BEFORE (`baseline/`) | AFTER (`riffty --require-tier2 --fix`) | Verification |
|---|---|---|---|
| `BigDecimal."<init>":(D)V` | `4` | **`0`** | All 4 unsafe `double` constructor calls eliminated |
| `BigDecimal.valueOf:(D)Ljava/math/BigDecimal;` | `0` | **`4`** | All 4 sites (2 literals + 2 `double` variables) rewritten |
| `BigDecimal."<init>":(I)V` | `1` | **`1`** | `new BigDecimal(testSet.size())` preserved 100% |

### 3.2 Reproducibility Manifest
- **Upstream Repository:** `https://github.com/apache/opennlp.git`
- **Pinned Commit SHA:** `11f2794ec509cdd86c0408d8b08b541954fa4265`
- **Target File:** `opennlp-core/opennlp-runtime/src/test/java/opennlp/tools/languagemodel/LanguageModelTestUtils.java`
- **Runtime:** OpenJDK `25.0.2` (`javac`, `java`, `javap`)
- **Rule / Engine:** `JAVA-BIGDEC-001` (`tier2_semantic`, `jdk 25`)
- **Harness:** `riffty-assets/benchmarks/quarkus_dev_2027_talk2/case-04-opennlp-bigdecimal-precision-drift/reproduce.sh`
