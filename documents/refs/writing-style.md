# Scientific & Technological Writing Style Guide

This guide establishes a unified academic and engineering voice across all sections, human co-authors, and AI agents.

## 1. Language Requirement (Mandatory Vietnamese)

- **Primary report language**: All report content inside `src/` (title page, abstract, nomenclature, chapters, captions, algorithm headers, appendices, and inline comments meant for readers) **must be written in formal academic Vietnamese** (*tiếng Việt khoa học — kỹ thuật chuẩn mực*).
- **English technical terminology (`C01` standard)**:
  - Use concise, accurate domain terms rather than verbose literal Vietnamese translations.
  - Keep standard international English terms and acronyms directly whenever no short, established Vietnamese equivalent exists (e.g., `XAI`, `SAE`, `TCAV`, `CAV`, `CBM`, `ViT`, `CLIP`, `LRP`, `SpRAy`, `RISE`, `UMAP`, `VCC`, `SURF`, `mAP`, `mIoU`, `AUC`, `NMSE`, `saliency map`, `Gradient × Input`, `Integrated Gradients`, `Occlusion`, `shortcut`, `superposition`, `polysemanticity`, `neural collapse`, `concept leakage`, `feature splitting`, `feature absorption`, `dead atoms`, `post-hoc`, `ante-hoc`, `cosine`). Introduce full English expansions once on first mention or in `src/frontmatter/nomenclature.tex`; never repeat parenthetical glosses across later chapters.
  - Keep established, concise Vietnamese academic terms (*nhận dạng mẫu*, *học từ điển*, *phân cụm*, *độ thưa*, *độ trung thực*, *độ ổn định*, *độ đầy đủ*, *độ phổ biến*, *độ tin cậy*, *dịch chuyển phân phối*, *tương quan giả*, *khái niệm*).
  - Avoid awkward word-for-word machine-translation calques (*dịch sát nghĩa máy móc*); prioritize natural Vietnamese academic syntax and clarity.
- **Exceptions where English is preserved**:
  - Bibliographic metadata in `src/bibliography/references.bib` (keep original titles, venues, and author names).
  - Code identifiers, file paths, mathematical operator names (`\argmin`, `\argmax`, `ReLU`, `UMAP`), and established dataset/benchmark names (`ImageNet`, `PRISMA`).
- **UTF-8 Vietnamese LaTeX hygiene**:
  - Always save `.tex` files in **UTF-8 (without BOM)** using composed Unicode Vietnamese characters (NFC).
  - Ensure `src/preamble.tex` uses `[T5]{fontenc}` + `lmodern` (under `pdflatex`) or `fontspec` with a full-Vietnamese OpenType font such as `NewComputerModern` / `TeX Gyre Termes` (under `xelatex`/`lualatex`), paired with `\usepackage[english,vietnamese]{babel}` and Vietnamese `cleveref` names.

## 2. Core Scientific Principles

- **Precision over ornament**: Prefer concrete quantities, explicit assumptions, and clear causal links over vague qualifiers (*rất*, *đáng kể*, *vượt trội*, *tối tân* without quantitative evidence).
- **Objective academic voice & no author-process meta-text (`C27`)**: Use formal, impersonal academic Vietnamese focused strictly on the scientific subject matter. Never include meta-narratives about the authors' internal workflow, query dates, access/paywall anecdotes, or operational history (e.g., *"báo cáo không huấn luyện mô hình..."*, *"bản tiền công bố mà chúng tôi đọc..."*, *"chúng tôi không tìm thấy..."*).
- **Claim–evidence pairing**: Every technical claim must be supported by a derivation, an experimental table/figure, or a verified citation. Never assert statistical significance without reporting the test or confidence interval.
- **Logical flow**:
  - Use present-frame phrasing for established definitions, mathematical formulations, architectures, and cross-references (*\Cref{tab:...} trình bày...*, *\Cref{eq:...} định nghĩa...*).
  - Explicitly distinguish prior literature (*Các nghiên cứu trước đây đã đề xuất...*), completed experiments (*Trong thực nghiệm, mô hình được huấn luyện...*), and future work (*Hướng nghiên cứu tiếp theo sẽ mở rộng...*).

## 3. Structural Conventions

- **Paragraph architecture**: Lead each paragraph with a clear topic sentence (*câu chủ đề*), develop one cohesive idea, and end with a concise takeaway or transition.
- **No chapter descriptions (`C02`)**: Do not place chapter-overview / roadmap paragraphs directly after `\chapter{...}` (and avoid purely structural section openers like *"Mục này trình bày... Phần đầu... phần sau..."*). Proceed directly into the first `\section{...}` and technical content.
- **Enumeration**: Use `itemize` for unordered criteria and `enumerate` for ordered steps or numbered contributions; maintain parallel grammatical structure across items.

## 4. LaTeX Formatting Rules

1. **One sentence per line**: Start every new sentence on a new line inside `.tex` files. Do not hard-wrap mid-sentence.
2. **Non-breaking spaces (`~`)**: Use `~` before citations (`~\cite{...}`), inline references, units (handled automatically by `\qty{}{}`), and numbered labels (handled by `\cref{...}`).
3. **Smart cross-references**: Always use `\cref{...}` mid-sentence and `\Cref{...}` at the start of a sentence (configured with Vietnamese names: *Chương*, *Mục*, *Hình*, *Bảng*, *Phương trình*, *Thuật toán*, *Định lý*, *Định nghĩa*, *Phụ lục*). Mandatory label prefixes:
   - `sec:` chapters, sections & subsections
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
   - Define every symbol immediately after its first appearance (*trong đó $\lambda \ge 0$ biểu thị trọng số điều chuẩn*).
   - Use macros from `src/macros.tex` (`\vect{x}`, `\mat{W}`, `\R`, `\E`, `\norm{\cdot}`) instead of ad-hoc `\mathbf` or `\mathbb`.

## 5. Terminology & Anti-Cliché Hygiene

- **Acronyms**: Register all Vietnamese/English acronyms in `documents/refs/notation-and-glossary.md` and `src/frontmatter/nomenclature.tex`.
- **Avoid filler and AI-cliché phrasing**: Avoid empty Vietnamese openers (*Trong bối cảnh phát triển nhanh chóng hiện nay...*, *Đáng chú ý là...*, *đi sâu vào bức tranh toàn cảnh*, *tận dụng sức mạnh đột phá*). State the technical point directly.
- **Consistent terminology**: Never alternate randomly between different Vietnamese translations for the same English term across chapters (e.g., choose *độ trung thực* for *faithfulness* and *độ thưa* for *sparsity* consistently across all files).
