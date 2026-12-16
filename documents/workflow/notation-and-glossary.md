# Notation & Glossary Registry

This file is the **single source of truth** for mathematical symbols, macros (`src/macros.tex`), units, and domain acronyms. Whenever you introduce a new symbol or abbreviation in `src/`, register it here and in `src/macros.tex` / `src/frontmatter/nomenclature.tex` in the same commit.

## 1. Typography & Mathematical Conventions

| Concept | Macro (`src/macros.tex`) | Rendered Style | Example |
| :--- | :--- | :--- | :--- |
| Scalar | plain lowercase italic | $x, y, \alpha, \lambda$ | $x_i$ |
| Vector | `\vect{x}` | bold lowercase | $\mathbf{x} \in \mathbb{R}^d$ |
| Matrix | `\mat{A}` | bold uppercase | $\mathbf{W} \in \mathbb{R}^{m \times n}$ |
| Tensor | `\tens{T}` | bold sans-serif uppercase | $\boldsymbol{\mathsf{T}}$ |
| Set / Space | `\set{S}` | calligraphic uppercase | $\mathcal{D}, \mathcal{X}, \mathcal{Y}$ |
| Real / Integer / Natural | `\R`, `\Z`, `\N` | blackboard bold | $\mathbb{R}, \mathbb{Z}, \mathbb{N}$ |
| Expectation / Probability | `\E`, `\Prob` | blackboard bold operator | $\mathbb{E}[\cdot], \mathbb{P}(\cdot)$ |
| Norm | `\norm{x}` / `\norm[2]{x}` | double vertical bars | $\|x\|$, $\|x\|_2$ |
| Inner product | `\inner{u}{v}` | angle brackets | $\langle u, v \rangle$ |
| Transpose / Inverse | `\T`, `\inv` | upright superscripts | $\mathbf{A}^{\top}$, $\mathbf{A}^{-1}$ |
| Argmin / Argmax | `\argmin`, `\argmax` | math operators | $\arg\min_{\theta}$ |
| Indicator function | `\Ind{cond}` | blackboard 1 | $\mathbb{1}[\text{cond}]$ |
| Big-O complexity | `\BigO{n \log n}` | calligraphic O | $\mathcal{O}(n \log n)$ |

## 2. Core Problem Symbols

Keep symbols consistent across all sections. Update this table as your specific report formulation evolves:

| Symbol | Macro / LaTeX | Meaning | First Defined In |
| :--- | :--- | :--- | :--- |
| $\mathcal{D}$ | `\set{D}` | Dataset of labeled samples $\{(\vect{x}_i, y_i)\}_{i=1}^{N}$ | `sec:methodology` |
| $\mathcal{X}, \mathcal{Y}$ | `\set{X}, \set{Y}` | Input feature space and target label space | `sec:methodology` |
| $N$ | `N` | Number of samples in the dataset | `sec:methodology` |
| $d$ | `d` | Input feature dimensionality | `sec:methodology` |
| $K$ | `K` | Number of target classes | `sec:methodology` |
| $f_{\theta}$ | `f_{\theta}` | Parameterized model with parameters $\theta \in \Theta$ | `sec:methodology` |
| $\mathcal{L}$ | `\set{L}` | Objective / loss function | `sec:methodology` |
| $\lambda$ | `\lambda` | Regularization hyperparameter ($\lambda \ge 0$) | `sec:methodology` |

## 3. Acronyms & Abbreviations

| Acronym | Expansion | Notes |
| :--- | :--- | :--- |
| API | Application Programming Interface | — |
| CPU / GPU | Central / Graphics Processing Unit | Specify exact model in Experiments |
| ML | Machine Learning | — |
| PR | Pattern Recognition | — |
| RMSE | Root Mean Square Error | Report with unit matching target |
| SD | Standard Deviation | Report as mean $\pm$ SD across $n$ runs |
| SOTA | State of the Art | Use sparingly; cite concrete baseline |
