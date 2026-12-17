# Notation & Glossary Registry

This file is the **single source of truth** for mathematical symbols, macros (`src/macros.tex`), units, and domain acronyms (Vietnamese + canonical English). Whenever you introduce a new symbol or abbreviation in `src/`, register it here and in `src/macros.tex` / `src/frontmatter/nomenclature.tex` in the same commit.

## 1. Typography & Mathematical Conventions

| Concept | Macro (`src/macros.tex`) | Rendered Style | Example |
| :--- | :--- | :--- | :--- |
| Scalar | plain lowercase italic | $x, y, \alpha, \lambda$ | $x_i$ |
| Vector | `\vect{x}` | bold lowercase | $\mathbf{x} \in \mathbb{R}^d$ |
| Matrix | `\mat{A}` | bold uppercase | $\mathbf{A} \in \mathbb{R}^{n \times p}$ |
| Tensor | `\tens{T}` | bold sans-serif uppercase | $\boldsymbol{\mathsf{T}}$ |
| Set / Space | `\set{S}` | calligraphic uppercase | $\mathcal{D}, \mathcal{X}, \mathcal{H}, \mathcal{Y}$ |
| Real / Integer / Natural | `\R`, `\Z`, `\N` | blackboard bold | $\mathbb{R}, \mathbb{Z}, \mathbb{N}$ |
| Expectation / Variance / Probability | `\E`, `\Var`, `\Prob` | blackboard bold operator | $\mathbb{E}[\cdot], \mathbb{V}(\cdot), \mathbb{P}(\cdot)$ |
| Norm / Frobenius norm | `\norm{x}` / `\norm[F]{\mat{A}}` | double vertical bars | $\|x\|$, $\|\mathbf{A}\|_F$ |
| Inner product | `\inner{u}{v}` | angle brackets | $\langle u, v \rangle$ |
| Transpose / Inverse | `\T`, `\inv` | upright superscripts | $\mathbf{V}^{\top}$, $\mathbf{W}^{-1}$ |
| Argmin / Argmax | `\argmin`, `\argmax` | math operators | $\arg\min_{\mathbf{U}, \mathbf{V}}$ |
| Indicator function | `\Ind{cond}` | bold 1 | $\mathbf{1}[\text{cond}]$ |
| Big-O complexity | `\BigO{n \log n}` | calligraphic O | $\mathcal{O}(n \log n)$ |

## 2. Core Problem Symbols (Concept Extraction & Concept Importance)

| Symbol | Macro / LaTeX | Vietnamese Meaning | Canonical English Term |
| :--- | :--- | :--- | :--- |
| $f = g \circ h$ | `f = g \circ h` | Phân rã mô hình thành bộ trích xuất $h$ và phần dự đoán $g$ | Decomposed classifier ($h: \set{X} \to \set{H}$, $g: \set{H} \to \set{Y}$) |
| $\set{X}, \set{H}, \set{Y}$ | `\set{X}, \set{H}, \set{Y}` | Không gian đầu vào, không gian ẩn trung gian và không gian đầu ra | Input, latent intermediate, and output spaces |
| $\mat{X} \in \R^{n \times d}$ | `\mat{X}` | Ma trận $n$ mẫu dữ liệu đầu vào chiều $d$ | Input data matrix |
| $\mat{A} = h(\mat{X}) \in \R^{n \times p}$ | `\mat{A}` | Ma trận kích hoạt trung gian chiều $p$ | Intermediate activation matrix |
| $\mat{V} \in \R^{p \times k}$ | `\mat{V}` | Từ điển gồm $k$ vector khái niệm cơ sở | Concept dictionary / concept basis |
| $\mat{U} \in \R^{n \times k}$ | `\mat{U}` | Ma trận hệ số biểu diễn (tọa độ) trong không gian khái niệm | Concept coefficient / loading matrix |
| $\hat{\vect{a}}_i = \vect{u}_i\mat{V}\T$ | `\hat{\vect{a}}_i` | Kích hoạt tái tạo của mẫu thứ $i$ | Reconstructed activation |
| $\set{K}, \mat{U}_{:m}, \mat{V}_{:m}$ | `\set{K}, \mat{U}_{:m}, \mat{V}_{:m}` | Tập kích thước của các từ điển lồng nhau và các ma trận gồm $m$ cột đầu của $\mat{U}$, $\mat{V}$ | Nested dictionary sizes and first-$m$-column submatrices (Matryoshka SAE) |
| $\vect{u} \in \R^{k}$ | `\vect{u}` | Vector hệ số khái niệm của một mẫu đơn lẻ | Per-sample concept representation |
| $\vect{u}_{S}, \vect{u}_{\setminus S}$ | `\vect{u}_{S}, \vect{u}_{\setminus S}` | Vector $\vect{u}$ khi chỉ giữ, hoặc khi loại bỏ, các khái niệm thuộc tập $S$ | Coefficients restricted to / with subset $S$ removed |
| $\vect{u}', \vect{m}$ | `\vect{u}', \vect{m}` | Điểm cơ sở và mặt nạ ngẫu nhiên trên các khái niệm | Attribution baseline and random concept mask |
| $g_{\mat{V}}(\vect{u}) = g(\vect{u}\mat{V}\T)$ | `g_{\mat{V}}(\vect{u})` | Điểm dự đoán của lớp quan tâm, xem như hàm của hệ số khái niệm | Class score as a function of concept coefficients |
| $\vect{\varphi}(\vect{u}) \in \R^{k}$ | `\vect{\varphi}(\vect{u})` | Vector điểm độ quan trọng khái niệm cục bộ | Local concept importance / attribution vector |
| $w_i = u_i \vect{v}_i\T \mat{W}$ | `w_i` | Đóng góp của khái niệm $i$ vào logit tại tầng kề cuối | Per-concept logit contribution |
| $\mathrm{S}^{\mathrm{tot}}_i$ | `\mathrm{S}^{\mathrm{tot}}_i` | Chỉ số Sobol toàn phần của khái niệm $i$ | Total Sobol index |
| $\mu\mathrm{F}_m$ | `\mu\mathrm{F}_m` | Tương quan nhiễu động trên các tập gồm $m$ khái niệm | Concept $\mu$Fidelity on size-$m$ subsets |
| $\set{D}_c, \set{D}_{c,j}$ | `\set{D}_c, \set{D}_{c,j}` | Tập mẫu của lớp $c$ và tập con có khái niệm $j$ chi phối mạnh nhất | Class sample set and its subset dominated by concept $j$ |
| $P_c(j), R_c(j)$ | `P_c(j), R_c(j)` | Độ phổ biến và độ tin cậy của khái niệm $j$ đối với lớp $c$ | Concept prevalence and reliability |
| $\mat{W}, b$ | `\mat{W}, b` | Ma trận trọng số và độ lệch ở tầng tuyến tính cuối | Linear classifier head weight and bias |
| $\mathcal{W}_1(\mu_a, \mu_u)$ | `\set{W}_1(\mu_a, \mu_u)` | Khoảng cách 1-Wasserstein giữa phân phối gốc và phân phối tái tạo | 1-Wasserstein distributional distance |
| $L_g$ | `L_g` | Hằng số Lipschitz của phần dự đoán $g$ | Lipschitz constant of the prediction head |
| $\beta$ | `\beta` | Hằng số Lipschitz của đạo hàm $\nabla g_{\mat{V}}$ | Smoothness (gradient-Lipschitz) constant |
| $\lambda \ge 0$ | `\lambda` | Hệ số điều chuẩn | Regularization weight |

## 3. Acronyms & Terminology Registry (`C01` Standard)

Use concise international acronyms/English terms directly when no short Vietnamese equivalent exists; never translate acronyms into verbose explanatory phrases in running prose.

| Acronym | Full English Name | Concise Vietnamese Usage / Gloss |
| :--- | :--- | :--- |
| ANN | Artificial Neural Network | Mạng nơ-ron nhân tạo / ANN |
| AUC | Area Under the Curve | AUC |
| CAV | Concept Activation Vector | CAV (vector khái niệm) |
| CBM | Concept Bottleneck Model | CBM |
| CLIP | Contrastive Language–Image Pre-training | CLIP |
| CNN | Convolutional Neural Network | CNN / mạng tích chập |
| FID | Fréchet Inception / Distributional Distance | FID |
| HSIC | Hilbert–Schmidt Independence Criterion | HSIC |
| LLM | Large Language Model | LLM / mô hình ngôn ngữ lớn |
| LRP | Layer-wise Relevance Propagation | LRP |
| mAP | mean Average Precision | mAP |
| mIoU | mean Intersection over Union | mIoU |
| ML | Machine Learning | ML / học máy |
| NMF | Non-negative Matrix Factorization | NMF |
| NMSE | Normalized Mean Squared Error | NMSE |
| OOD | Out-of-Distribution | OOD (ngoài phân phối) |
| PCA | Principal Component Analysis | PCA |
| PR | Pattern Recognition | Nhận dạng mẫu |
| RISE | Randomized Input Sampling for Explanation | RISE |
| SAE | Sparse Autoencoder | SAE |
| SD | Standard Deviation | SD (độ lệch chuẩn) |
| SpRAy | Spectral Relevance Analysis | SpRAy |
| SURF | Surrogate Faithfulness | SURF |
| SVD | Singular Value Decomposition | SVD |
| TCAV | Testing with Concept Activation Vectors | TCAV |
| UMAP | Uniform Manifold Approximation and Projection | UMAP |
| USAE | Universal Sparse Autoencoder | USAE |
| VCC | Visual Concept Connectome | VCC |
| ViT | Vision Transformer | ViT |
| XAI | Explainable Artificial Intelligence | XAI |
