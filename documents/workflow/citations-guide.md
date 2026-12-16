# Citations & Bibliography Guide

This project uses **`biblatex`** with the **`biber`** backend (`src/bibliography/references.bib`). All collaborators and AI agents must adhere to these conventions to prevent duplicate keys, malformed entries, or unverified references.

## 1. Citation Key Naming Convention

Use deterministic lowercase keys in the pattern:

```text
<firstauthorlastname><year><firstsignificanttitleword>
```

Examples:
- `bishop2006pattern`
- `lecun2015deep`
- `vaswani2017attention`

Rules:
- Strip accents and punctuation from author surnames (e.g., `muller2022robust`).
- Skip leading articles (`a`, `an`, `the`) when selecting the title keyword.
- If a key collision occurs, append a second keyword or lowercase letter (`smith2024efficienta`, `smith2024efficientb`).

## 2. Entry Completeness & Formatting

- Prefer official BibTeX metadata from DOI (`https://doi.org/...`), Crossref, arXiv, DBLP, or publisher pages.
- Always include:
  - `author`, `title`, `year`
  - Venue (`journaltitle` for `@article`, `booktitle` for `@inproceedings`, `publisher` for `@book`)
  - Identifiers when available (`doi`, `eprint` + `eprinttype = {arxiv}`, or `url` + `urldate` for technical standards/web docs)
- Protect acronyms and proper nouns in titles using `{...}` (e.g., `title = {Deep Learning for {3D} Point Cloud {SLAM}}`).
- Indent fields with 2 spaces and align cleanly; keep one blank line between entries.
- Keep entries ordered alphabetically by citation key within topical comment headers (or strictly alphabetical) to make duplicates easy to spot.

## 3. In-Text Citation Etiquette

- **Parenthetical citation**: `~\parencite{vaswani2017attention}` or `~\cite{vaswani2017attention}` (in numeric style, `~\cite{...}` renders `[1]`).
- **Textual citation**: `\textcite{lecun2015deep} demonstrated that...` renders `LeCun et al. [2] demonstrated that...` — never manually write `LeCun et al.~\cite{lecun2015deep}` when `\textcite` works.
- **Multiple citations**: Combine inside one command (`~\cite{bishop2006pattern,lecun2015deep}`) rather than adjacent commands (`\cite{a}\cite{b}`).
- **Verification rule**: Never invent DOIs, page numbers, volume numbers, or authors. If a citation is pending verification, add a `\todo{Verify citation for ...}` marker instead of guessing metadata.
