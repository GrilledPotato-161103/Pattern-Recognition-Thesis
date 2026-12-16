# Chapter Survey Blueprint — Automatic Concept Extraction & Concept Importance Scoring

This document provides the shared, framework-agnostic report outline and chapter-by-chapter survey instructions for collaborators. All report prose in `src/` must be written in **Vietnamese** per `documents/refs/writing-style.md`, while literature searches and bibliography entries cover international English (and relevant Vietnamese) research.

---

## Chapter Map (`src/sections/`)

| Chapter | English Title | Vietnamese Chapter Title | File | Primary Survey Window |
| :--- | :--- | :--- | :--- | :--- |
| **Ch. 1** | Introduction | Giới thiệu | `01_introduction.tex` | Foundational + recent meta-reviews |
| **Ch. 2** | Historical Evolution and Taxonomy | Tổng quan tài liệu và phân loại | `02_background.tex` | Pre-2023 foundations (2017–2023) |
| **Ch. 3** | Basic Knowledge | Kiến thức nền tảng | `03_basic_knowledge.tex` | Core mathematical & ML foundations |
| **Ch. 4** | Concept Importance Estimation and Theoretical Guarantees | Ước lượng độ quan trọng khái niệm và các đảm bảo lý thuyết | `04_concept_importance.tex` | Attribution theory + faithfulness guarantees |
| **Ch. 5** | Benchmark Solution | Giải pháp chuẩn và đánh giá thực nghiệm | `05_benchmark_solution.tex` | Unified benchmark & debugging protocols |
| **Ch. 6** | Research Development and Open Challenges | Phát triển nghiên cứu và các thách thức mở | `06_research_dev_and_challenges.tex` | **2023 – Present** (developments + open gaps) |
| **Ch. 7** | Conclusion and Research Outlook | Kết luận và hướng phát triển | `07_conclusion.tex` | Synthesis across Ch. 2–6 |

---

## Chapter 1: Introduction (`01_introduction.tex`)

- **Scope**:
  - Limits of input-space attribution (*where* vs. *what* information, sanity-check fragility, limited human decision utility).
  - Formalizing the coupled two-stage problem: *(i)* automatic latent concept extraction and *(ii)* concept importance estimation.
  - Why post-2023 unification marks a methodological turning point from heuristic pipelines to principled theory; report objectives and organization.
- **Required Supporting Evidence**:
  - Human-centered evaluations showing decision-utility limits of pixel/feature saliency.
  - Formal sanity-check and robustness critiques of input-space attribution.
  - High-stakes / regulatory motivations for semantic model auditability.
- **Collaborator Survey Directives**:
  - *Search Axes*: `("user study" OR "human evaluation") AND ("feature attribution" OR "saliency")`; `("sanity checks" OR "fragility") AND "explainable AI"`; `"concept-based explainability" AND ("formalization" OR "desiderata")`.
  - *Target Artifact*: Comparison table contrasting input-level attribution vs. concept-level explanation.

---

## Chapter 2: Historical Evolution and Taxonomy (`02_background.tex`)

- **Scope**:
  - Supervised concept testing (human-curated example sets, linear concept vectors, annotation bottlenecks).
  - Unsupervised / post-hoc automatic concept discovery (clustering, spatial vs. pooled factorization, spectral decompositions).
  - Ante-hoc vs. post-hoc concept paradigms (concept bottleneck & prototype models vs. post-hoc latent extraction).
  - Evolution of early importance estimators (directional derivatives, global class scores, variance-based sensitivity).
- **Required Supporting Evidence**:
  - Chronological taxonomy covering supervision level, extraction operator, spatial locality, importance estimator, and known failure modes (segmentation/baseline bias, concept leakage).
- **Collaborator Survey Directives**:
  - *Search Window*: **Pre-2023 (2017–2023)**.
  - *Search Axes*: `("concept activation" OR "automatic concept extraction" OR "concept discovery") AND "neural networks"`; `("post-hoc" OR "ante-hoc") AND ("concept bottleneck" OR "concept explanation")`.
  - *Target Artifacts*: Pre-2023 comparative taxonomy table (`booktabs`) + screening rows in `assets/data/survey_matrix.csv`.

---

## Chapter 3: Basic Knowledge (`03_basic_knowledge.tex`)

- **Scope**:
  - Network decomposition $f = g \circ h$, intermediate activations $\mathbf{A} = h(\mathbf{X}) \in \mathbb{R}^{n \times p}$, and latent factorization $\mathbf{A} \approx \mathbf{U}\mathbf{V}^\top$ (concept loadings $\mathbf{U}$, concept dictionary $\mathbf{V}$).
  - Core dictionary-learning & matrix-factorization constraint families: hard clustering ($\|\mathbf{u}_i\|_0 = 1$), orthogonal projections ($\mathbf{V}^\top\mathbf{V} = \mathbf{I}$), non-negative additive factorization ($\mathbf{U}, \mathbf{V} \ge 0$), and sparse/overcomplete neural encoding ($\mathbf{U} = \psi(\mathbf{A}), \|\mathbf{U}\|_0 \le K, k > p$).
  - Fundamental mathematical & geometric background: low-rank approximation, parts-based compositionality, neural collapse, and superposition/polysemanticity.
  - Multi-criteria extraction quality metrics: reconstruction error (relative $\ell_2$), sparsity ($\ell_0$ ratio), algorithmic stability (cross-fold permutation-matched similarity), population distributional fidelity (Wasserstein / optimal transport), and sample-level plausibility (OOD / nearest-neighbor deviation).
  - Preliminaries on sensitivity analysis and feature attribution required for Chapter 4.
- **Required Supporting Evidence**:
  - Foundational theorems (Eckart–Young–Mirsky, NMF–clustering equivalence, neural collapse, superposition) and formal metric definitions.
- **Collaborator Survey Directives**:
  - *Search Axes*: `"dictionary learning" AND ("concept" OR "interpretability")`; `("non-negative matrix factorization" OR "sparse coding") AND ("parts-based" OR "superposition")`; `"neural collapse" AND "representation geometry"`; `"algorithmic stability" AND "matrix factorization"`.
  - *Target Artifacts*: Constraint-vs-property table + complete symbol definitions synced to `documents/refs/notation-and-glossary.md` and `src/macros.tex`.

---

## Chapter 4: Concept Importance Estimation and Theoretical Guarantees (`04_concept_importance.tex`)

- **Scope**:
  - Separating reconstruction relevance from predictive importance (avoiding confirmation bias on background features).
  - Generalizing importance scoring as concept-space attribution $\boldsymbol{\varphi}(\mathbf{u}) \in \mathbb{R}^k$ over $g(\mathbf{u}\mathbf{V}^\top)$:
    - Gradient and path-integral estimators.
    - Perturbation and randomized masking estimators.
    - Global variance decomposition and kernel statistical dependence estimators.
  - Concept-space faithfulness evaluation: incremental Concept Deletion, incremental Concept Insertion, and Perturbation–Importance Correlation.
  - Theoretical optimality guarantees under linear downstream heads ($y = \mathbf{a}\mathbf{W} + b$): closed-form equivalences, weighted uniform matroid / greedy optimality for insertion & deletion, and correlation optimality.
- **Required Supporting Evidence**:
  - Axiomatic attribution theory, closed-form derivations for linear vs. non-linear heads, and layer-depth faithfulness behavior.
- **Collaborator Survey Directives**:
  - *Search Axes*: `"concept importance" AND ("attribution" OR "sensitivity" OR "faithfulness")`; `("insertion" OR "deletion" OR "fidelity") AND "concept"`; `("matroid" OR "optimality" OR "axiomatic") AND ("attribution" OR "explanation")`.
  - *Target Artifacts*: Unified taxonomy table of concept-space attribution operators + proof-structure diagram.

---

## Chapter 5: Benchmark Solution (`05_benchmark_solution.tex`)

- **Scope**:
  - Standardized end-to-end benchmark architecture & protocol: multi-backbone evaluation, layer-wise probing, multi-seed variance reporting, and cross-metric Pareto evaluation (combining Chapter 3 extraction metrics and Chapter 4 faithfulness metrics).
  - Local-to-global decision strategy analysis: decomposing class-level importance into **prevalence** (dominant frequency) and **reliability** (conditional predictive accuracy).
  - Strategy-space clustering: projecting samples in local importance space $\boldsymbol{\varphi}(\mathbf{u})$ rather than raw embedding space to uncover distinct recognition strategies, shortcuts, and false-positive mechanisms.
  - Reference benchmark design and comparative evaluation templates (ready for empirical replication and extension).
- **Required Supporting Evidence**:
  - Multi-architecture and multi-layer quantitative comparison tables.
  - Case studies illustrating prevalence–reliability decoupling and false-positive failure auditing.
  - Evidence contrasting importance-space clustering against embedding-space clustering for error slice discovery.
- **Collaborator Survey Directives**:
  - *Search Axes*: `("local" AND "global") AND "concept importance"`; `("spurious correlations" OR "shortcuts" OR "error slices") AND "concept"`; `"concept" AND ("benchmark" OR "evaluation protocol" OR "model debugging")`.
  - *Target Artifacts*: `booktabs` benchmark tables, end-to-end pipeline diagram (`assets/diagrams/`), and structured benchmark CSVs in `assets/data/`.

---

## Chapter 6: Research Development and Open Challenges (`06_research_dev_and_challenges.tex`)

*This chapter anchors the **2023–Present** inflection point: Part I surveys how researchers embraced and expanded the field from 2023 onward; Part II distills the unresolved open challenges that remain.*

- **Part I — Post-2023 Research Developments (2023–Present)**:
  - **6.1 Scalable & Overcomplete Dictionary Learning**: Sparse autoencoders (Top-$K$, gated, JumpReLU, hierarchical/multi-scale dictionaries) and relaxed factorizations (semi-non-negative, archetypal) for disentangling polysemanticity.
  - **6.2 Architecture & Modality Generalization**: Extending concept extraction and importance scoring beyond ReLU CNNs to Vision Transformers, multimodal vision–language spaces (zero-shot / open-vocabulary concept grounding and automated naming), generative models, and LLMs.
  - **6.3 Non-Linear, Multi-Layer & Causal Importance**: Moving beyond penultimate linearity and correlational scoring toward multi-layer/circuit attribution, interaction-aware scoring, causal interventions, concept erasure, and steering.
  - **6.4 Domain Adoption & Human-in-the-Loop Auditing**: Automated labeling workflows, modern human-centered utility evaluations, and high-stakes domain applications (medical imaging, remote sensing, safety-critical auditing, dataset debugging).
- **Part II — Open Challenges and Critical Limitations**:
  - **6.5 Faithfulness vs. Human Interpretability Gap**: Disagreement between mathematical faithfulness and human comprehension/simulability; visualization and automated-label confirmation biases.
  - **6.6 Identifiability & Dictionary Pathologies**: Non-uniqueness, feature splitting, feature absorption, dead atoms, and hyperparameter/$k$ sensitivity.
  - **6.7 Deep Non-Linear & Cross-Layer Theory Gaps**: Lack of optimality guarantees in non-linear layers and compositional cross-layer circuits.
  - **6.8 Causal Validity Under Distribution Shift & Scalability**: Robustness to spurious co-occurrences, OOD shifts, computational cost of overcomplete training/global sensitivity, and benchmark fragmentation.
- **Required Supporting Evidence**:
  - Systematic `2023-01-01` to present corpus built using `skills/literature-review` and `documents/workflow/literature-survey-guide.md` with verified DOIs, PRISMA counts, and gold-set recall.
  - Post-2023 taxonomy table (`assets/data/post2023_survey_matrix.csv`) + negative-result/critique citations backing every open challenge.
- **Collaborator Survey Directives**:
  - *Search Window*: **Strict 2023–Present** (`survey/topics/post2023-concept-xai.yaml`).
  - *Search Axes*:
    - Developments: `("sparse autoencoder" OR "dictionary learning" OR "overcomplete") AND ("concept extraction" OR "visual concepts" OR "monosemantic")`; `("vision transformer" OR "CLIP" OR "vision-language" OR "multimodal") AND ("concept discovery" OR "concept attribution")`; `("causal" OR "interventional" OR "steering" OR "concept erasure") AND "concept importance"`.
    - Open Challenges: `("limitations" OR "pitfalls" OR "critique" OR "failure") AND ("sparse autoencoders" OR "concept extraction" OR "concept-based")`; `("feature splitting" OR "absorption" OR "identifiability") AND "dictionary learning"`; `("faithfulness" AND "interpretability") AND ("gap" OR "mismatch" OR "human study")`.
  - *Target Artifacts*: Post-2023 taxonomy matrix (`assets/data/post2023_survey_matrix.csv`), PRISMA summary (`assets/data/prisma_counts.csv`), and an Open-Challenges Synthesis Table (*Challenge $\to$ Root Cause $\to$ Evidence $\to$ Research Opportunity*).

---

## Chapter 7: Conclusion and Research Outlook (`07_conclusion.tex`)

- **Scope**:
  - Synthesis of how unifying concept extraction and concept importance scoring advanced pattern recognition interpretability from pre-2023 heuristics to post-2023 theory and practice.
  - Prioritized short-term and long-term research agenda grounded in Chapter 6's open challenges.
- **Required Supporting Evidence**: Direct synthesis referencing verified tables and findings from Chapters 2–6 (no new ungrounded claims).

---

## Appendices (`src/backmatter/appendix.tex`)

- **Appendix A**: Complete equations for extraction objectives, quality metrics, and concept-space attribution operators.
- **Appendix B**: Proof sketches for linear-head closed forms and combinatorial/correlation optimality guarantees.
- **Appendix C**: Systematic survey protocol YAML summaries, PRISMA screening counts, and reproducibility environment notes.
