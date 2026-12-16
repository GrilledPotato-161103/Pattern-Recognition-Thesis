---
name: scientific-writing-style
description: >-
  Draft, revise, or polish scientific and technological report sections in src/
  so they conform to the project's synchronized tone, one-sentence-per-line
  formatting, canonical macros, and notation registry. Use when writing new
  sections, editing prose, or harmonizing contributions from multiple authors.
---

# Scientific Writing Style

Use this skill whenever authoring or editing text under `src/frontmatter/`, `src/sections/`, or `src/backmatter/`.

## Required Context

Read these shared guides before editing:
1. `documents/refs/writing-style.md` — voice, tense, structure, LaTeX formatting rules.
2. `documents/refs/notation-and-glossary.md` — canonical symbols, macros, and acronyms.
3. `src/macros.tex` — available custom LaTeX macros.

## Steps

1. **Plan section structure**:
   - Open every section with a 2–3 sentence roadmap linking back to the report's core objective.
   - Ensure each paragraph opens with a crisp topic sentence and carries one technical idea.

2. **Apply synchronized LaTeX conventions**:
   - Format **one sentence per line** (no mid-sentence hard wraps).
   - Use `\cref{...}` / `\Cref{...}` with mandatory label prefixes (`sec:`, `fig:`, `tab:`, `eq:`, `alg:`, `thm:`, `app:`).
   - Use `siunitx` (`\num{...}`, `\qty{...}{...}`) for numbers and physical units.
   - Use `\enquote{...}` for quoted terms instead of raw double quotes.
   - Use semantic macros from `src/macros.tex` (`\vect{}`, `\mat{}`, `\set{}`, `\R`, `\E`, `\norm{}`, `\T`, etc.).

3. **Keep registries synchronized**:
   - When introducing a new mathematical symbol or macro, add it to `src/macros.tex`, `documents/refs/notation-and-glossary.md`, and (if core to the report) `src/frontmatter/nomenclature.tex`.
   - Expand acronyms on first use in the abstract and first use in the main body, and register them in `documents/refs/notation-and-glossary.md`.

4. **Enforce scientific rigor & Vietnamese academic prose**:
   - Write all report prose, headings, captions, and nomenclature in formal academic Vietnamese per `documents/refs/writing-style.md` (introducing canonical English terms in parentheses on first occurrence).
   - Pair every quantitative or comparative claim with a citation, derivation, figure, or table.
   - Never fabricate metrics, ablations, or citations; mark missing facts explicitly with `\todo{...}`.
   - Remove filler openers and vague superlatives without statistical backing.

5. **Verify compilation**:
   - Follow `skills/latex-compile-and-verify/SKILL.md` to confirm the edited section compiles cleanly with zero new warnings.
