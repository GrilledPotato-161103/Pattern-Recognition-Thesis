# Collaborative Workflow & Agent Synchronization

This document defines the shared editing, Git, and multi-agent coordination protocol so every author and AI assistant operates cleanly on the same report.

## 1. Branching & Ownership Model

- **`main`**: Always compilable with zero LaTeX errors and zero unresolved references.
- **Section branches**: Use `section/<nn>-<topic>` (e.g., `section/03-methodology`, `section/04-experiments`).
- **Asset/data branches**: Use `assets/<topic>` when adding or regenerating plots and diagrams.
- **Infra/config branches**: Use `chore/<topic>` for `config/`, `preamble.tex`, or `skills/` updates.

### Minimizing Merge Conflicts

1. Keep each major chapter/section in its own file under `src/sections/`.
2. Write **one sentence per line** in `.tex` files so line-level diffs stay clean.
3. Avoid reformatting untouched paragraphs or re-sorting unrelated entries in `references.bib`.
4. Never commit build artifacts from `temp/`.

## 2. Commit Message Convention

Use Conventional Commits scoped to the report structure:

- `feat(sec-03): formulate multi-scale attention objective`
- `fix(bib): correct author initials and DOI for lecun2015deep`
- `docs(notation): register loss weight lambda_reg macro`
- `chore(config): add LuaLaTeX option to build scripts`
- `style(sec-01): tighten abstract and remove passive voice`

## 3. Standard Author / Agent Session Loop

Follow this sequence for every editing session:

1. **Sync context**: Read `AGENTS.md`, `documents/refs/writing-style.md`, and `documents/refs/notation-and-glossary.md`.
2. **Scope the edit**: Identify target section(s), required symbols/macros, and required citations.
3. **Sync shared registries first**:
   - Add new macros to `src/macros.tex` and document them in `documents/refs/notation-and-glossary.md`.
   - Add new bibliography entries to `src/bibliography/references.bib` per `documents/refs/citations-guide.md`.
   - Place new visual assets in `assets/figures/` or `assets/diagrams/` per `documents/refs/figures-tables-guide.md`.
4. **Draft or edit prose**: Follow `skills/scientific-writing-style/SKILL.md`.
5. **Compile and inspect**: Run `skills/latex-compile-and-verify/SKILL.md` via `config/build.ps1` or `config/build.sh`.
6. **Review before handoff**: Run `skills/section-review-workflow/SKILL.md` to verify labels, citations, notation consistency, and remaining `\todo{...}` markers.

## 4. Inline Collaboration Markers

Use the macros defined in `src/macros.tex` for asynchronous author/agent comments (stripped or hidden cleanly in final mode):

- `\todo{Describe missing experiment or citation}` — action required before submission.
- `\note[Author]{Rationale or design note}` — non-blocking collaborator comment.
- `\revise{Draft text needing technical verification}` — marks tentative claims or numbers.

Before tagging a final release, search `src/` to ensure zero `\todo`, `\note`, or `\revise` calls remain.

## 5. Pre-Merge Checklist

- [ ] `config/build.ps1` or `config/build.sh` exits `0` and generates `pdf/report.pdf`.
- [ ] `temp/` holds all intermediate files; `src/` and root contain zero `.aux`/`.log`/`.bbl` files.
- [ ] No undefined references (`??`), undefined citations, or missing graphics warnings.
- [ ] New symbols/acronyms are synced between `src/macros.tex`, `src/frontmatter/nomenclature.tex`, and `documents/refs/notation-and-glossary.md`.
- [ ] Line breaks follow one-sentence-per-line formatting.
