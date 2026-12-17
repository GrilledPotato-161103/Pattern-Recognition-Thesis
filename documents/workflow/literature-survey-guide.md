# Literature Survey Kickstart Guide

This guide provides a structured, tool-agnostic workflow for planning, executing, screening, and integrating a rigorous literature survey into this Vietnamese LaTeX report and Beamer presentation.

---

## 1. Workflow Overview

| Stage | Skills & Guides Used | Responsibility | Core Outputs |
| :--- | :--- | :--- | :--- |
| **Stage 0: Intake & Protocol** | `skills/literature-review`, `documents/workflow/chapter-survey-blueprint.md` | Define scope, survey framing, time window, and inclusion/exclusion criteria | `survey/protocol.md` (or chapter protocol table) |
| **Stage 1: Corpus Retrieval** | `skills/literature-review` (`scripts/search_databases.py`, `scripts/verify_citations.py`) | Multi-database Boolean retrieval (arXiv, Semantic Scholar, OpenAlex, DBLP, Crossref, IEEE, ACM), deduplication, and DOI verification | `assets/data/prisma_counts.csv`, verified DOI list |
| **Stage 2: Screening & Synthesis** | `skills/literature-review`, `skills/the-fool`, `skills/thesis-writing-skill`, `skills/pdf` | Title/abstract → full-text PRISMA screening, structured claim extraction, and thematic synthesis | `assets/data/survey_matrix.csv`, `assets/data/post2023_survey_matrix.csv` |
| **Stage 3: LaTeX Integration** | `skills/bib-and-citation-sync`, `skills/scientific-writing-style`, `skills/section-review-workflow` | Sync verified BibTeX, draft Vietnamese sections in `src/`, update `presentation/`, and compile via `config/` | `src/bibliography/references.bib`, `src/sections/*.tex`, `pdf/report.pdf` |

---

## 2. Stage 0 — Intake Gate (Before Searching)

Record these decisions per chapter before collecting papers:

1. **Target chapter & framing**: Match the assigned chapter in `documents/workflow/chapter-survey-blueprint.md` (e.g., Pre-2023 taxonomy for Chapter 2 vs. 2023–Present developments & open challenges for Chapter 6).
2. **Scope**: Domain, data modality, architecture family, and evaluation criteria.
3. **Time window & limits**: Exact `start` / `end` dates, allowed languages (`en`, `vi`), and publication types (peer-reviewed journal/conference papers, influential arXiv preprints with explicit status tagging).
4. **Inclusion / exclusion criteria**: Clear rules for title/abstract screening and full-text eligibility.
5. **Human review gate**: Designate who validates screening decisions, extracted numbers, and taxonomy boundaries.

---

## 3. Stage 1 — Reproducible Corpus Retrieval

### Step 3.1: Construct Boolean Concept Blocks

1. Break the chapter topic into **3–4 concept blocks** (e.g., *Problem/Concept Extraction*, *Importance/Attribution*, *Architecture/Modality*, *Evaluation/Limitations*).
2. Include synonyms, spelling variants, and standard abbreviations in each block (`OR` within a block, `AND` across blocks).
3. Record exact query strings, database names, and retrieval dates in `survey/protocol.md` so searches are reproducible.

### Step 3.2: Nominate, Deduplicate & Verify Citations (`skills/literature-review`)

1. Nominate **5–10 canonical seed papers** expected to appear in the search results.
2. Use the bundled helpers in `skills/literature-review/scripts/` (requires Python 3.10+ with `requests`):
   - `python skills/literature-review/scripts/search_databases.py` — normalize, deduplicate, and format exported database records.
   - `python skills/literature-review/scripts/verify_citations.py` — check DOI registration and pull Crossref metadata for manual review.
3. For arXiv DOIs (`10.48550/arXiv.*`, registered on DataCite rather than Crossref), verify HTTP `200` directly via `https://doi.org/<doi>`:
   ```powershell
   curl.exe -sI -o NUL -w "%{http_code}\n" -L "https://doi.org/<doi>"
   ```
4. Confirm your query recovers the gold set and run one round of backward/forward citation snowballing on seed papers. *(Note: skip `generate_pdf.py` in `skills/literature-review`; always build final PDFs from `src/` and `presentation/` through `config/build.ps1`.)*

### Step 3.3: Track PRISMA Screening Counts

Log exact counts at each stage in `assets/data/prisma_counts.csv`:
- Records identified per database
- Duplicates removed
- Records screened (title & abstract)
- Full-text articles assessed for eligibility
- Final studies included in synthesis (with exclusion reasons)

---

## 4. Stage 2 — Evidence Extraction & Critical Synthesis

1. **Extract into structured CSV matrices (`assets/data/`)**:
   - Store one row per included paper in `assets/data/survey_matrix.csv` (foundational) or `assets/data/post2023_survey_matrix.csv` (2023–present) with columns:
     `citekey, year, venue, backbone_modality, extraction_method, importance_estimator, grounding_or_naming, causal_or_observational, benchmark_metrics, key_finding, limitation`.
   - Record only metrics and claims directly verified from the paper PDF (never from memory).
2. **Audit assumptions & taxonomy (`skills/the-fool`)**:
   - Stress-test whether every group in your taxonomy and every claimed open challenge is backed by concrete rows in the extracted matrix.

---

## 5. Stage 3 — Integrate into the Vietnamese LaTeX Report

1. **Sync Bibliography (`skills/bib-and-citation-sync`)**:
   - Add verified BibLaTeX entries into `src/bibliography/references.bib` following `documents/refs/citations-guide.md`.
2. **Draft Vietnamese Prose (`skills/scientific-writing-style` + `skills/thesis-writing-skill`)**:
   - Write report sections in formal academic Vietnamese per `documents/refs/writing-style.md` (concise domain terminology without verbose calques, no chapter descriptions, one sentence per line, `\cref{...}`, `booktabs`, and `siunitx`).
   - Keep internal query logs, PRISMA screening counts, and author workflow history inside `assets/data/` or `survey/` for internal reproducibility — **do not** include author-process narratives in `src/` report prose.
   - Mirror key tables and takeaways into the corresponding slide file under `presentation/slides/`.
3. **Compile & Review (`skills/latex-compile-and-verify` + `skills/section-review-workflow`)**:
   - Run `.\config\build.ps1 -Target all` and `.\config\build.ps1 -Target all -Lint`, then complete the review checklist before committing.

---

## 6. Survey Kickstart Checklist

- [ ] Target chapter, time window, and inclusion/exclusion rules recorded.
- [ ] Boolean query blocks and 5–10 HTTP-200 verified gold-set DOIs documented.
- [ ] Database retrieval, deduplication, and snowballing logged in `assets/data/prisma_counts.csv`.
- [ ] Included papers extracted into `assets/data/survey_matrix.csv` / `assets/data/post2023_survey_matrix.csv`.
- [ ] Verified citations synced to `src/bibliography/references.bib` with zero Biber warnings.
- [ ] Vietnamese sections in `src/` and slides in `presentation/` compiled cleanly to `pdf/report.pdf` and `pdf/presentation.pdf`.
