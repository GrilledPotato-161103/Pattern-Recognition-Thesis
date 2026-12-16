---
name: bib-and-citation-sync
description: >-
  Add, format, deduplicate, and audit BibLaTeX entries in
  src/bibliography/references.bib and synchronize in-text citations across
  src/. Use when adding references, fixing Biber warnings, or auditing
  bibliography consistency.
---

# Bibliography and Citation Sync

Use this skill whenever adding references, updating `src/bibliography/references.bib`, or resolving Biber/citation warnings.

## Required Context

Read `documents/refs/citations-guide.md` before modifying `src/bibliography/references.bib`.

## Steps

1. **Check for existing entries first**:
   - Search `src/bibliography/references.bib` by author surname, title keywords, and DOI to avoid duplicates.

2. **Format new entries deterministically**:
   - Key pattern: `<firstauthorlastname><year><firstsignificanttitleword>` (lowercase ASCII, e.g., `bishop2006pattern`).
   - Use standard BibLaTeX fields (`author`, `title`, `year`, `journaltitle` or `booktitle`, `publisher`, `volume`, `number`, `pages`, `doi`, `eprint`, `eprinttype`).
   - Protect capitalization of acronyms and proper nouns inside `title` with braces (`{CNN}`, `{3D}`, `{Bayesian}`).
   - Never fabricate DOIs, page ranges, authors, or publication venues; if metadata is unverified, add a `% TODO: verify metadata` comment and a `\todo{...}` marker at the citation site.

3. **Normalize in-text citations**:
   - Use `~\cite{key}` for parenthetical numeric citations and `\textcite{key}` when the author name is the grammatical subject.
   - Merge adjacent citations into a single command (`~\cite{key1,key2}`).

4. **Verify via Biber & log audit**:
   - Compile using `skills/latex-compile-and-verify/SKILL.md`.
   - Inspect `temp/report.blg` and `temp/report.log` to ensure zero Biber errors, zero duplicate keys, and zero undefined citations.
   - Check for orphaned entries in `references.bib` if performing a full bibliography audit.
