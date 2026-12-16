# Shared Agent Instructions (`AGENTS.md`)

This repository is a **collaborative LaTeX scientific & technological report project**. All human authors and AI agents working on this repository must follow the shared documents and skills below so writing style, mathematical notation, citations, and compilation remain synchronized.

## Repository Layout

| Path | Purpose |
| :--- | :--- |
| `src/` | Modular LaTeX source files (`main.tex`, `preamble.tex`, `macros.tex`, `frontmatter/`, `sections/`, `backmatter/`, `bibliography/`). |
| `presentation/` | Modular LaTeX Beamer slide deck (`main.tex`, `preamble.tex`, `slides/`) for the 40-minute Vietnamese presentation. |
| `assets/` | Figures (`figures/`), vector diagrams (`diagrams/`), datasets (`data/`), and logos (`logos/`). |
| `config/` | Compilation configuration (`latexmkrc`, `build.ps1`, `build.sh`, `chktexrc`). |
| `temp/` | All intermediate/auxiliary LaTeX build files (`*.aux`, `*.log`, `*.bbl`, etc.). **Never commit files here.** |
| `pdf/` | Compiled output PDFs (`pdf/report.pdf`, `pdf/presentation.pdf`). |
| `documents/` | Single source of truth for workflow, writing style, notation, figures/tables, and citations. |
| `skills/` | Reusable agent skills (auto-discovered via `.agents/skills.json`) for synchronized editing and verification. |

## Mandatory Reference Documents

Before drafting, editing, or reviewing report content, consult the relevant shared guide in `documents/`:

1. **Workflow & Collaboration**: `documents/workflow/workflow.md` — branching, section ownership, commit conventions, and agent handoff protocol.
2. **Literature Survey Kickstart**: `documents/workflow/literature-survey-guide.md` — systematic literature retrieval, screening, PRISMA tracking, and LaTeX report integration.
3. **Chapter Survey Blueprint**: `documents/workflow/chapter-survey-blueprint.md` — generalized 7-chapter outline, supporting evidence targets, and per-chapter survey axes.
4. **Writing Style**: `documents/refs/writing-style.md` — **mandatory Vietnamese report prose**, tone, clarity, sentence-per-line formatting, LaTeX best practices, and prohibited patterns.
5. **Notation & Glossary**: `documents/refs/notation-and-glossary.md` — canonical symbols, macros (`src/macros.tex`), units, and acronyms.
6. **Figures & Tables**: `documents/refs/figures-tables-guide.md` — asset placement, vector formats, `booktabs`, and caption conventions.
7. **Citations & Bibliography**: `documents/refs/citations-guide.md` — BibLaTeX/Biber key format, entry completeness, and citation etiquette.

## Shared Agent Skills

Use the project skills in `skills/` whenever performing these tasks:

- `skills/latex-compile-and-verify/SKILL.md` — compile via `config/`, inspect logs, run ChkTeX, and verify clean builds.
- `skills/scientific-writing-style/SKILL.md` — draft or revise technical sections matching project voice, structure, and macros.
- `skills/bib-and-citation-sync/SKILL.md` — add, normalize, deduplicate, and verify bibliography entries in `src/bibliography/references.bib`.
- `skills/section-review-workflow/SKILL.md` — run a synchronized technical, stylistic, and cross-reference audit before committing or opening a PR.
- `skills/literature-review/SKILL.md` — run systematic, scoping, or narrative literature searches, PRISMA screening, deduplication (`scripts/search_databases.py`), and DOI verification (`scripts/verify_citations.py`).

## Hard Rules for All Agents

1. **Never compile directly into `src/` or the repository root.** Always build through `config/build.ps1` (Windows), `config/build.sh` (Unix), or `latexmk -r config/latexmkrc src/main.tex` so auxiliary files stay in `temp/` and PDFs land in `pdf/`.
2. **One sentence per line** in `.tex` section files to keep Git diffs minimal and merge conflicts rare across collaborators.
3. **Use semantic macros** from `src/macros.tex` and register any new symbol or acronym in `documents/refs/notation-and-glossary.md` in the same change.
4. **Never fabricate citations, numerical results, or experimental claims.** Mark unverified placeholders explicitly with `\todo{...}` until grounded in real data or verified references.
5. **Use `\cref{...}` / `\Cref{...}`** (from `cleveref`) for internal cross-references (`fig:`, `tab:`, `sec:`, `eq:`, `alg:`, `app:`) instead of hardcoding `Figure~\ref{...}`.
6. **Verify every edit compiles cleanly** with zero LaTeX errors and zero undefined references/citations before finishing a task.
7. **Write all report content in formal academic Vietnamese** inside `src/` following `documents/refs/writing-style.md` (with canonical English technical terms in parentheses on first mention).
