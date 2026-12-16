# Scientific & Technological Writing Style Guide

This guide establishes a unified academic and engineering voice across all sections, human co-authors, and AI agents.

## 1. Core Principles

- **Precision over ornament**: Prefer concrete quantities, explicit assumptions, and clear causal links over vague qualifiers ("very", "significantly", "novel", "state-of-the-art" without evidence).
- **Active voice by default**: Use first-person plural ("We formulate...", "We evaluate...") for author actions and passive voice only when the object or process is the true focus ("The dataset is partitioned into...").
- **Claim-evidence pairing**: Every technical claim must be supported by a derivation, an experimental table/figure, or a citation. Never assert statistical significance without reporting the test or confidence interval.
- **Consistent tense**:
  - **Present tense**: Established facts, definitions, system architecture, equations, and references to sections/figures ("Table 2 shows...", "Equation (3) defines...").
  - **Past tense**: Specific experiments performed and historical prior work ("We trained the model for 100 epochs", "Smith et al. proposed...").
  - **Future tense**: Reserved strictly for future work in the Conclusion.

## 2. Structural Conventions

- **Paragraph architecture**: Lead each paragraph with a clear topic sentence, develop one cohesive idea, and end with a concise takeaway or transition.
- **Section openings**: Briefly state the purpose and roadmap of a section in 2–3 sentences before entering subsections.
- **Enumeration**: Use `itemize` for unordered criteria and `enumerate` for ordered steps or numbered contributions; keep parallel grammatical structure across items.

## 3. LaTeX Formatting Rules

1. **One sentence per line**: Start every new sentence on a new line inside `.tex` files. Do not hard-wrap mid-sentence.
2. **Non-breaking spaces (`~`)**: Use `~` before citations (`\cite{...}`), inline references, units (handled automatically by `\qty{}{}`), and numbered labels (handled by `\cref{...}`).
3. **Smart cross-references**: Always use `\cref{...}` mid-sentence and `\Cref{...}` at the start of a sentence. Label prefixes are mandatory:
   - `sec:` sections & subsections
   - `fig:` figures & subfigures
   - `tab:` tables
   - `eq:` equations
   - `alg:` algorithms
   - `thm:`, `lem:`, `prop:`, `def:` mathematical environments
   - `app:` appendices
4. **Quotations**: Use `\enquote{...}` (from `csquotes`) or proper LaTeX quotes `` ``...'' ``; never raw `"..."`.
5. **Numbers and units**: Use `siunitx` macros — `\num{12500}`, `\qty{4.2}{\milli\second}`, `\qty{98.4}{\percent}` — for consistent spacing and typography.
6. **Math formatting**:
   - Use `\(...\)` or `$...$` for short inline math and `equation` / `align` environments for numbered display math. Never use `$$...$$`.
   - Punctuate equations as part of the surrounding sentence (commas/periods inside the math environment).
   - Define every symbol immediately after its first appearance ("where $\lambda > 0$ denotes the regularization weight").
   - Use macros from `src/macros.tex` (`\vect{x}`, `\mat{W}`, `\R`, `\E`, `\norm{\cdot}`) instead of ad-hoc `\mathbf` or `\mathbb`.

## 4. Language & Terminology Hygiene

- **Spelling**: Use American English consistently (e.g., *modeling*, *optimization*, *generalization*, *analyze*).
- **Acronyms**: Expand on first use in the abstract and again on first use in the main body: `Convolutional Neural Network (CNN)`, then `CNN` thereafter. Register all acronyms in `documents/refs/notation-and-glossary.md` and `src/frontmatter/nomenclature.tex`.
- **Avoid filler and AI-cliché phrasing**: Avoid empty openers ("In today's rapidly evolving landscape...", "It is worth noting that...", "delve into", "tapestry", "leveraging cutting-edge"). State the technical point directly.
- **Hyphenation**: Hyphenate compound modifiers before nouns ("real-time inference", "high-dimensional space"), not after ("runs in real time").
