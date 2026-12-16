---
name: section-review-workflow
description: >-
  Perform a structured pre-commit or pre-PR review of modified LaTeX sections
  for scientific rigor, notation alignment, cross-reference integrity,
  figure/table standards, and clean compilation. Use before committing, opening
  a PR, or handing off a section between collaborators or agents.
---

# Section Review Workflow

Use this skill before finalizing edits, committing a section branch, or reviewing a co-author's changes.

## Required Context

Cross-check modified files against:
- `documents/workflow/workflow.md`
- `documents/refs/writing-style.md`
- `documents/refs/notation-and-glossary.md`
- `documents/refs/figures-tables-guide.md`
- `documents/refs/citations-guide.md`

## Audit Checklist

1. **Technical & Scientific Integrity**:
   - Every quantitative claim links to a table, figure, proof, or verified citation.
   - All equation variables are defined immediately after first use and match `documents/refs/notation-and-glossary.md`.
   - Experimental conditions (dataset split, metric definition, hardware, sample size / seed count) are explicitly stated.

2. **Style & Diff Hygiene**:
   - Prose follows one-sentence-per-line formatting.
   - Consistent American English, active voice, proper tense, and zero vague AI-cliché phrasing.
   - No raw `Figure~\ref{...}` (must use `\cref{...}` / `\Cref{...}`) and no raw `"..."` quotes (must use `\enquote{...}`).

3. **Figures, Tables & Assets**:
   - All included graphics reside in `assets/figures/`, `assets/diagrams/`, or `assets/logos/` with lowercase `kebab-case` names.
   - Tables use `booktabs` (`\toprule`, `\midrule`, `\bottomrule`) with zero vertical rules and captions placed above the table.
   - Figures have self-contained captions placed below the figure and are referenced in text.

4. **Markers & Synchronization**:
   - List all remaining `\todo{...}`, `\note{...}`, and `\revise{...}` markers in modified files.
   - Verify any newly added macro or acronym is synced in `src/macros.tex`, `documents/refs/notation-and-glossary.md`, and `src/frontmatter/nomenclature.tex`.

5. **Clean Build Gate**:
   - Execute `skills/latex-compile-and-verify/SKILL.md`.
   - Report a concise review summary grouped into: **Blocking Issues**, **Style/Consistency Suggestions**, **Open `\todo` Items**, and **Build Status**.
