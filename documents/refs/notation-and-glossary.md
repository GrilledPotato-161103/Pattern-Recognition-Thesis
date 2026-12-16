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
| Indicator function | `\Ind{cond}` | blackboard 1 | $\mathbb{1}[\text{cond}]$ |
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
| $\vect{u} \in \R^{k}$ | `\vect{u}` | Vector hệ số khái niệm của một mẫu đơn lẻ | Per-sample concept representation |
| $\vect{\varphi}(\vect{u}) \in \R^{k}$ | `\vect{\varphi}(\vect{u})` | Vector điểm độ quan trọng khái niệm cục bộ | Local concept importance / attribution vector |
| $\set{D}_c, \set{D}_{c,j}$ | `\set{D}_c, \set{D}_{c,j}` | Tập mẫu của lớp $c$ và tập con có khái niệm $j$ chi phối mạnh nhất | Class sample set and its subset dominated by concept $j$ |
| $P_c(j), R_c(j)$ | `P_c(j), R_c(j)` | Độ phổ biến và độ tin cậy của khái niệm $j$ đối với lớp $c$ | Concept prevalence and reliability |
| $\mat{W}, b$ | `\mat{W}, b` | Ma trận trọng số và độ lệch ở tầng tuyến tính cuối | Linear classifier head weight and bias |
| $\mathcal{W}_1(\mu_a, \mu_u)$ | `\set{W}_1(\mu_a, \mu_u)` | Khoảng cách 1-Wasserstein giữa phân phối gốc và phân phối tái tạo | 1-Wasserstein distributional distance |
| $\lambda \ge 0$ | `\lambda` | Hệ số điều chuẩn | Regularization weight |

## 3. Acronyms & Bilingual Terminology Registry

| Acronym | Vietnamese Expansion | English Expansion |
| :--- | :--- | :--- |
| ANN | Mạng nơ-ron nhân tạo | Artificial Neural Network |
| AUC | Diện tích dưới đường cong | Area Under the Curve |
| CAV | Vector kích hoạt khái niệm | Concept Activation Vector |
| CNN | Mạng nơ-ron tích chập | Convolutional Neural Network |
| FID | Khoảng cách phân phối đặc trưng (Fréchet / Wasserstein) | Fréchet Inception / Distributional Distance |
| LLM | Mô hình ngôn ngữ lớn | Large Language Model |
| LRP | Lan truyền độ liên quan theo tầng | Layer-wise Relevance Propagation |
| mAP | Trung bình độ chính xác trung bình | mean Average Precision |
| ML | Học máy | Machine Learning |
| NMF | Phân tích ma trận không âm | Non-negative Matrix Factorization |
| NMSE | Sai số bình phương trung bình chuẩn hóa | Normalized Mean Squared Error |
| OOD | Ngoài phân phối | Out-of-Distribution |
| PCA | Phân tích thành phần chính | Principal Component Analysis |
| PR | Nhận dạng mẫu | Pattern Recognition |
| SAE | Bộ tự mã hóa thưa | Sparse Autoencoder |
| SD | Độ lệch chuẩn | Standard Deviation |
| SpRAy | Phân tích độ liên quan theo phổ | Spectral Relevance Analysis |
| SURF | Thước đo độ trung thực thay thế | Surrogate Faithfulness |
| SVD | Phân tích giá trị suy biến | Singular Value Decomposition |
| UMAP | Xấp xỉ và chiếu đa tạp đồng nhất | Uniform Manifold Approximation and Projection |
| ViT | Mô hình Transformer thị giác | Vision Transformer |
| XAI | Trí tuệ nhân tạo có thể giải thích được | eXplainable Artificial Intelligence |
