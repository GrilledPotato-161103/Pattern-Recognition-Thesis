# Review Resolution Handoff & State Cache

> **Snapshot Timestamp:** `2026-12-17 16:56 (+07:00)`
> **Purpose:** Self-contained checkpoint enabling any collaborator (human author or AI agent) to pick up and finish the remaining Wave 3 figure insertions and Wave 4 build/audit/closure without re-running triage or re-downloading reference PDFs.

---

## 1. Cached Source-of-Truth Artifacts (All In-Repo)

| Artifact | Path | Contents |
| :--- | :--- | :--- |
| **Approved Master Plan** | `documents/workflow/review-resolution-plan.md` | Full Vietnamese resolution plan for all 27 comments (`C01`–`C27`), including Q1–Q6 decisions (Q3 = prioritize original figures from reference papers). |
| **Normalized Comments JSON** | `documents/workflow/review-cache/comments_intake.json` | All 27 active review threads + 4 replies + 3 erased threads extracted from `review-ui/data/review.sqlite3`. |
| **Verified Source Mapping JSON** | `documents/workflow/review-cache/verified_mapping.json` | Line-level verification of `C01`–`C27` against `src/`, `documents/`, `assets/`, and `temp/report.blg` (`26 confirmed`, `1 partially_confirmed` [`C24`]). |
| **Harvested Figures (21 PNGs)** | `assets/figures/*.png` | All 21 high-resolution PNG figures already cropped from official reference paper PDFs (ready for visual spot-check and LaTeX insertion). |

---

## 2. Current Execution Status by Wave

### DONE — Wave 1 (Global Rules, Docs Sync & Structure)
- **`documents/` synced:**
  - `documents/refs/writing-style.md` — updated for `C01` (concise English/international acronyms instead of verbose calques), `C02` (no chapter descriptions), `C27` (no author-process meta-text).
  - `documents/refs/notation-and-glossary.md` — updated all 30 acronyms to `C01` standard.
  - `documents/workflow/literature-survey-guide.md` — noted that internal PRISMA/query logs stay out of `src/` prose (`C27`).
- **`src/preamble.tex` updated:**
  - Switched `biblatex` from `sorting=nyt` to **`sorting=none`** (`C24`).
  - Added `\usepackage{pdflscape}` and `\newenvironment{restated}[1]{...}` (`C25`).
- **`src/bibliography/references.bib` updated:**
  - Added Crossref-verified `arrieta2020explainable` (`DOI: 10.1016/j.inffus.2019.12.012`) and `guidotti2018survey` (`DOI: 10.1145/3236009`) (`C04`).
  - Removed orphaned `alharith2026conceptbased` (`C24` + `C27`).

### DONE — Wave 2 (All Text, Structure, Citations, Proof Restatements & Mindmap `C26`)
All 10 `.tex` source files below have already been edited cleanly (one sentence per line, `\cref`/`\Cref`, `siunitx`, `src/macros.tex`):
- `src/frontmatter/abstract.tex` (`C01`, `C23` sync)
- `src/frontmatter/nomenclature.tex` (`C01` across all 30 acronyms)
- `src/sections/01_introduction.tex` (`C01`, `C02`, `C03` expanded Sec. 1.1, `C04` XAI survey cites, `C06` disambiguated human evaluators, `C07` task context before Lapuschkin/critique claims, `C08` academic RQ4, `C23`/`C27` trimmed Sec. 1.5)
- `src/sections/02_background.tex` (`C01`, `C02` removed chapter description while preserving `fig:concept_timeline` in Sec. 2.1, `C06`, `C09` 3-step Network Dissection, `C11` 4-step TCAV math pipeline, `C12` deleted L109, `C15` Ch. 3 transition sync, `C27` cleaned L289 & deleted L292 paywall anecdote)
- `src/sections/03_basic_knowledge.tex` (`C01`, `C02`, `C15` renamed `\chapter{Trích xuất khái niệm}` and moved Sec. 3.5 to Ch. 4, `C27` neutralized L167)
- `src/sections/04_concept_importance.tex` (`C01`, `C02`, `C15` integrated moved `sec:sensitivity_prelims` before `sec:concept_attribution`)
- `src/sections/05_benchmark_solution.tex` (`C01`, `C02` relocated table arrow/bold convention right before `tab:extraction_benchmark`, `C06`)
- `src/sections/06_research_dev_and_challenges.tex` (`C01`, `C02`, `C06`, `C27` neutralized OpenAlex source note)
- `src/sections/07_conclusion.tex` (`C01`, `C02`, `C08` synced RQ4, `C23` renamed `\chapter{Kết luận}` and removed Sec. 7.4/`tab:research_agenda` while preserving closing paragraph, `C27` removed Sec. 7.3 meta-text)
- `src/backmatter/appendix.tex` (`C01`, `C02`, `C25` restated all 4 theorems/propositions via `\begin{restated}{...}` before their proofs in App. A.2, `C26` + `C27` replaced App. A.3 meta-text with full-width Vector TikZ mindmap `fig:survey_mindmap` linking 63 verified citations)

### DONE — Wave 3 (Figures Visually Verified & Inserted into LaTeX)
- **DONE (Wave 3A):** All **21 reference figures** in `assets/figures/*.png` were visually inspected and verified defect-free (`concept_leakage_cbm.png` confirmed from `mahinpei2021promises`).
- **DONE (Wave 3B):** Inserted all **13 figure clusters** (21 PNGs) into `01_introduction.tex`, `02_background.tex`, `03_basic_knowledge.tex`, `05_benchmark_solution.tex`, and `06_research_dev_and_challenges.tex` using `\caption[short title]{full caption (Nguồn: \textcite{...})}` (preserving clean List of Figures and `sorting=none` sequential numbering) and matching `\cref{fig:...}` prose references.

### DONE — Wave 4 (Compiled, Audited & Closed All 27 Review Threads)
1. **ChkTeX Lint (`.\config\build.ps1 -Target report -Lint`):** **0 warnings** across all 14 `.tex` files.
2. **Compilation (`.\config\build.ps1 -Target report`):** Succeeded cleanly -> `pdf/report.pdf` (**77 pages, 12.49 MB**), **0 LaTeX errors**, **0 Biber warnings/errors**, **0 undefined references/citations**, **0 `Overfull \hbox`**, **0 `Float too large`**.
3. **BibLaTeX & Ordering Audit (`C24`):** **150/150** entries in `src/bibliography/references.bib` matched 1-to-1 with `temp/report.bcf` (**0 unused, 0 missing**), strictly numbered sequentially `[1], [2], [3], ...` from Chapter 1 line 7 (`sorting=none`).
4. **Visual PDF QA:** Spot-checked rendered pages including Hình 1.1, Hình 1.2, Hình 2.3 (TCAV), Hình 6.3 (4-domain applications), Appendix A.2 restated proofs (`C25`), and Appendix A.3 TikZ mindmap (`C26`).
5. **SQLite Closure (`review-ui/data/review.sqlite3`):** Marked all **27/27** active review threads (`C01`–`C27`) as `resolved = 1` with Vietnamese `changes_overview` notes.

---

## 3. Ready-to-Insert Figure Inventory (`assets/figures/`)

| Comment | Target File & Section | Suggested LaTeX Label | Harvested File(s) in `assets/figures/` | Resolution | Source Citekey |
| :---: | :--- | :--- | :--- | :---: | :--- |
| **`C05a`** | `01_introduction.tex` (Sec. 1.2.1–1.2.2) | `fig:saliency_reliability_utility` | `adebayo2018_sanity_check.png`<br>`kim2022_hive_study.png` | `1686×877`<br>`1480×762` | `adebayo2018sanity`<br>`kim2022hive` |
| **`C05b`** *(Priority)* | `01_introduction.tex` (Sec. 1.2.3) | `fig:where_vs_what_ambiguity` | `lapuschkin2019_clever_hans.png`<br>`fel2023craft_where_what.png` | `1966×744`<br>`1677×669` | `lapuschkin2019unmasking`<br>`fel2023craft` |
| **`C10`** | `02_background.tex` (Sec. 2.1.1) | `fig:neuron_to_direction` | `bau2017_network_dissection.png`<br>`fong2018_net2vec.png` | `1887×593`<br>`1493×993` | `bau2017network`<br>`fong2018net2vec` |
| **`C11`** | `02_background.tex` (Sec. 2.1.1 — TCAV) | `fig:tcav_pipeline` | `kim2018_tcav_pipeline.png` | `1848×642` | `kim2018interpretability` |
| **`C13`** | `02_background.tex` (Sec. 2.2.2 — ICE) | `fig:nmf_ice_pipeline` | `zhang2021_ice_nmf.png` | `2073×868` | `zhang2021invertible` |
| **`C14`** | `02_background.tex` (Sec. 2.4.2) | `fig:concept_leakage_perception` | `concept_leakage_cbm.png`<br>`hoffmann2021_protopnet_gap.png` | `1333×1327`<br>`2015×479` | `mahinpei2021promises`<br>`hoffmann2021this` |
| **`C16`** | `03_basic_knowledge.tex` (Sec. 3.1) | `fig:latent_space_decomposition` | `fel2023craft_latent_space.png` | `1761×508` | `fel2023craft` |
| **`C17`** | `03_basic_knowledge.tex` (Sec. 3.2.2) | `fig:pca_kmeans_nmf_comparison` | `fel2023_fig2_methods_comparison.png` | `1636×334` | `fel2023holistic` |
| **`C18`** | `03_basic_knowledge.tex` (Sec. 3.4) | `fig:fel2023_layer_ablation` | `fel2023_fig3_layer_ablation.png` | `1612×367` | `fel2023holistic` |
| **`C19`** | `05_benchmark_solution.tex` (Sec. 5.3) | `fig:prevalence_reliability_decomp` | `fel2023_fig5_prevalence_reliability.png` | `723×676` | `fel2023holistic` |
| **`C20`** | `05_benchmark_solution.tex` (Sec. 5.4.1) | `fig:strategy_umap_clustering` | `fel2023_fig6_strategic_cluster.png` | `1575×709` | `fel2023holistic` |
| **`C21`** | `06_research_dev_and_challenges.tex` (Sec. 6.1.2) | `fig:clip_based_methods` | `oikarinen2023_clip_dissect.png`<br>`bhalla2024_splice.png` | `1553×923`<br>`1591×570` | `oikarinen2023clipdissect`<br>`bhalla2024interpreting` |
| **`C22`** | `06_research_dev_and_challenges.tex` (Sec. 6.1.4) | `fig:real_world_applications_survey` | `app_cytosae.png`<br>`app_mammosae.png`<br>`app_obadic_remotesensing.png`<br>`app_kenny_cwnet.png` | `2202×702`<br>`1775×701`<br>`2095×749`<br>`1577×1183` | `dasdelen2025cytosae`<br>`nakka2025mammosae`<br>`obadic2024contrastive`<br>`kenny2026explainable` |

*(Note: Verify which exact paper `concept_leakage_cbm.png` was cropped from before writing its caption citation — either `havasi2022addressing` or `mahinpei2021promises`.)*

---

## 4. Quick-Start Prompt for Collaborator / Next Agent Session

Copy-paste this prompt into a collaborator's agent session to finish cleanly:

> Read `AGENTS.md`, `documents/workflow/handoff-state-cache.md`, and `documents/workflow/review-resolution-plan.md`.
> Waves 1 & 2 (all text/docs/preamble/bib/mindmap edits) and all 21 PNG figure extractions into `assets/figures/` are already complete.
> Please finish the remaining two steps:
> 1. **Wave 3 (Insert figures):** Spot-check the 21 PNGs in `assets/figures/`, then insert all 12 (+1) figures with `\includegraphics`, `subcaption` (for multi-panel figures), Vietnamese captions citing `\textcite{...}` per `C01` terminology, and `\cref{fig:...}` references into `01_introduction.tex`, `02_background.tex`, `03_basic_knowledge.tex`, `05_benchmark_solution.tex`, and `06_research_dev_and_challenges.tex`.
> 2. **Wave 4 (Build, audit & close):** Run `.\config\build.ps1 -Target report` and `.\config\build.ps1 -Target report -Lint`, verify zero errors/undefined refs/unused `.bib` keys (`temp/report.bcf` vs `references.bib`) and sequential `[1], [2], ...` citations, fix any layout overflows, and mark all 27 active threads in `review-ui/data/review.sqlite3` as `resolved = 1` with concise `changes_overview` notes.
