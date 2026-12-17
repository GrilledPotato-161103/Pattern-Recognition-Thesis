# Kế hoạch xử lý toàn diện 27 nhận xét phản biện (`C01`–`C27`)

> **Tài liệu nguồn đối chiếu:**
> - Danh sách chuẩn hóa 27 nhận xét hoạt động (và 3 thread đã xóa): `comments_intake.json` (từ `review-ui/data/review.sqlite3`).
> - Bản đồ xác minh đối chiếu mã nguồn LaTeX & quy tắc dự án: `verified_mapping.json` (`26 confirmed`, `1 partially_confirmed` [`C24`], `0 needs_clarification`).
> - **Trạng thái hiện tại:** Chưa chỉnh sửa bất kỳ tệp nào trong `src/`, `documents/`, `assets/` hoặc `review-ui/`. Kế hoạch này được trình bày để người dùng rà soát và phê duyệt các quyết định mở (Mục 5) trước khi triển khai.

---

## Tổng quan phân loại 27 nhận xét

| Nhóm phạm vi (`scope`) | Số lượng | Mã nhận xét | Tác động chính |
| :--- | :---: | :--- | :--- |
| **Quy tắc toàn cục (`global_rule`)** | 3 | `C01`, `C02`, `C27` | Xuyên suốt toàn bộ `src/` và yêu cầu đồng bộ lại `documents/refs/` |
| **Chỉnh sửa nội dung & cấu trúc (`content_edit`)** | 9 | `C03`, `C06`, `C07`, `C08`, `C09`, `C11`, `C12`, `C15`, `C23` | Mở rộng lập luận, làm rõ chủ thể/bối cảnh, khai triển kỹ thuật, đổi tên/rút gọn chương |
| **Yêu cầu bổ sung hình minh họa (`figure_request`)** | 12 (+1 tùy chọn `C11`) | `C05`, `C10`, `C13`, `C14`, `C16`, `C17`, `C18`, `C19`, `C20`, `C21`, `C22`, `C26` | Hiện có 6 hình TikZ/PGFPlots; `assets/figures/` và `assets/diagrams/` đang trống |
| **Trích dẫn & Thư mục tài liệu (`citation_bib`)** | 2 | `C04`, `C24` | Bổ sung trích dẫn khảo sát XAI; đổi `sorting=none`; dọn khóa không dùng trong `.bib` |
| **Chứng minh trong Phụ lục (`appendix_proof`)** | 1 | `C25` | Phát biểu lại đầy đủ 4 định lý/mệnh đề trước phần chứng minh ở Phụ lục A.2 |

*(Ghi chú: 3 thread đã xóa trên giao diện review — gồm thread thử nghiệm trang 8, thread đổi tên Chương 2 trang 14 đã được thay bằng `C15`, và thread đánh chữ trang 16 đã được thay bằng `C12` — không nằm trong phạm vi thực thi.)*

---

## 1. Kế hoạch hành động chi tiết cho từng nhận xét (`C01`–`C27`)

### `C01` — Chuẩn hóa thuật ngữ ngắn gọn, đúng tên gọi xuyên suốt báo cáo *(Quy tắc toàn cục — Trang 2)*
- **Tệp & dòng ảnh hưởng:**
  - `src/frontmatter/abstract.tex:L5-L21` (neo tại `L21`: *«trí tuệ nhân tạo có thể giải thích được»*).
  - `src/frontmatter/nomenclature.tex:L36-L73` (30 dòng viết tắt đang dùng cách dịch tường thuật).
  - Toàn bộ 7 chương và phụ lục: `01_introduction.tex`, `02_background.tex`, `03_basic_knowledge.tex`, `04_concept_importance.tex`, `05_benchmark_solution.tex`, `06_research_dev_and_challenges.tex`, `07_conclusion.tex`, `appendix.tex` (tổng cộng 116 lần giải nghĩa `(\emph{English})` cho 82 thuật ngữ và 9 cụm viết tắt bị giải nghĩa lặp lại ở nhiều chương như `PCA` 3 lần, `SAE` 3 lần, `TCAV` 3 lần, `NMF` 2 lần, `CNN` 2 lần, `ViT` 2 lần, `AUC` 2 lần).
- **Xung đột quy tắc cần đồng bộ:** Trực tiếp xung đột với `documents/refs/writing-style.md:L8-L11` và `documents/refs/notation-and-glossary.md:L51-L84` (chi tiết xem Mục 3).
- **Thay đổi đề xuất cụ thể:**
  1. **Nguyên tắc 3 nhóm thuật ngữ** (áp dụng xuyên suốt báo cáo theo reply *«Áp dụng cho tất cả các thuật ngữ xuyên suốt báo cáo»*):
     - **Nhóm 1 — Giữ nguyên tên viết tắt/tên tiếng Anh quốc tế** khi không có tên gọi tiếng Việt ngắn gọn tương đương (chỉ giới thiệu tên tiếng Anh đầy đủ 1 lần duy nhất ở lần xuất hiện đầu tiên hoặc trong Danh mục chữ viết tắt, không dịch diễn giải dài dòng):
       - *«Trí tuệ nhân tạo có thể giải thích được (eXplainable Artificial Intelligence, XAI)»* $\rightarrow$ **XAI (\emph{Explainable AI})** (từ khóa tại `abstract.tex:L21`: `XAI`).
       - *«bộ tự mã hóa thưa (Sparse Autoencoder, SAE)»* $\rightarrow$ **SAE (\emph{Sparse Autoencoder})** (lần đầu) và **SAE** về sau.
       - *«kiểm định bằng vector kích hoạt khái niệm (TCAV)»* $\rightarrow$ **TCAV** (và **CAV**).
       - *«mô hình cổ chai khái niệm (CBM)»* $\rightarrow$ **CBM (\emph{Concept Bottleneck Model})**.
       - *«mô hình Transformer thị giác (ViT)»* $\rightarrow$ **ViT (\emph{Vision Transformer})**.
       - *«tiền huấn luyện tương phản ảnh–văn bản (CLIP)»* $\rightarrow$ **CLIP**.
       - *«bản đồ nổi bật (saliency map)»* $\rightarrow$ **saliency map** (hoặc *bản đồ saliency* — chốt ở Câu hỏi mở Q1).
       - *«đạo hàm nhân đầu vào / tích phân đạo hàm / che khuất»* $\rightarrow$ **Gradient $\times$ Input**, **Integrated Gradients**, **Occlusion** (tên chuẩn quốc tế của toán tử, đồng bộ với `SmoothGrad`, `RISE`, `Shapley`, `Sobol`, `HSIC` đang giữ tiếng Anh).
       - *«lan truyền độ liên quan theo tầng (LRP) / phân tích độ liên quan theo phổ (SpRAy)»* $\rightarrow$ **LRP**, **SpRAy**.
       - *«lấy mẫu đầu vào ngẫu nhiên để giải thích (RISE) / xấp xỉ và chiếu đa tạp đồng nhất (UMAP) / đồ thị kết nối khái niệm thị giác (VCC) / thước đo độ trung thực thay thế (SURF)»* $\rightarrow$ **RISE**, **UMAP**, **VCC**, **SURF**.
       - *«trung bình độ chính xác trung bình (mAP) / trung bình tỷ lệ giao trên hợp (mIoU) / diện tích dưới đường cong (AUC) / sai số bình phương trung bình chuẩn hóa (NMSE)»* $\rightarrow$ **mAP**, **mIoU**, **AUC**, **NMSE**.
       - *«ước lượng đạo hàm xuyên qua / điểm đơn ngữ nghĩa / tính hợp lý trong phân phối / hậu kiểm / diễn giải nội tại / cô-sin»* $\rightarrow$ **straight-through estimator**, **MonoSemanticity score**, **OOD plausibility**, **post-hoc** / **ante-hoc**, **cosine**.
       - Các hiện tượng chuyên ngành không có từ đơn tiếng Việt chuẩn: **shortcut**, **superposition**, **polysemanticity**, **neural collapse**, **concept leakage**, **feature splitting**, **feature absorption**, **dead atoms** (có thể giữ tiếng Anh trực tiếp kèm giải thích khái niệm bằng tiếng Việt tự nhiên ở lần đầu, thay vì ghép từ dịch calque).
     - **Nhóm 2 — Giữ thuật ngữ tiếng Việt ngắn gọn, đã chuẩn hóa trong học thuật Việt Nam** (và bỏ lặp mở ngoặc tiếng Anh ở các chương sau): *nhận dạng mẫu*, *học từ điển*, *phân cụm*, *độ thưa*, *độ trung thực*, *độ ổn định*, *độ đầy đủ*, *độ phổ biến*, *độ tin cậy*, *dịch chuyển phân phối*, *tương quan giả*, *khái niệm*, *mạng tích chập* (hoặc **CNN**), **PCA**, **NMF**, **SVD** (viết tắt trực tiếp sau lần giới thiệu đầu tiên).
     - **Nhóm 3 — Chuẩn hóa `src/frontmatter/nomenclature.tex:L36-L73`:** Thay cột «Giải nghĩa» từ các câu dịch tường thuật dài dòng sang tên tiếng Anh đầy đủ kèm chú giải ngắn gọn bằng tiếng Việt (ví dụ: `XAI` $\rightarrow$ *Explainable Artificial Intelligence (AI giải thích được)*; `TCAV` $\rightarrow$ *Testing with Concept Activation Vectors*; `UMAP` $\rightarrow$ *Uniform Manifold Approximation and Projection*).
  2. Xóa toàn bộ 9 trường hợp giải nghĩa lặp lại ở các chương sau (`PCA`, `SAE`, `TCAV`, `NMF`, `CNN`, `ViT`, `AUC`, `dictionary learning`, `superposition`).

---

### `C02` — Loại bỏ toàn bộ đoạn mô tả chương (*chapter description*) *(Quy tắc toàn cục — Trang 10)*
- **Tệp & dòng ảnh hưởng:**
  - `src/sections/01_introduction.tex:L4-L6` (xóa hoàn toàn).
  - `src/sections/02_background.tex:L4-L6` (xóa hoàn toàn). **Lưu ý bảo toàn:** `L8-L45` chứa `fig:concept_timeline` và 2 câu dẫn — chuyển `fig:concept_timeline` cùng 2 câu dẫn vào đầu Mục 2.1 (hoặc tạo tiểu dẫn ngắn trực tiếp thuộc mạch nội dung tổng quan, không còn đoạn mô tả chương).
  - `src/sections/03_basic_knowledge.tex:L4-L6` (xóa hoàn toàn).
  - `src/sections/04_concept_importance.tex:L4-L6` (xóa hoàn toàn).
  - `src/sections/05_benchmark_solution.tex:L4-L6` (xóa `L4-L5`; **di chuyển `L6`** — câu quy ước mũi tên và chữ đậm trong bảng số liệu — xuống ngay trước bảng định lượng đầu tiên `tab:extraction_benchmark` tại `05_benchmark_solution.tex:L64`).
  - `src/sections/06_research_dev_and_challenges.tex:L4-L5` (xóa hoàn toàn).
  - `src/sections/07_conclusion.tex:L4-L5` (xóa hoàn toàn).
  - `src/backmatter/appendix.tex:L4` (xóa hoàn toàn).
- **Rà soát mở rộng (đề xuất kèm theo):** 10 câu mở đầu cấp Mục mang tính liệt kê cấu trúc (*«Mục này... Phần đầu... phần sau...»* tại `03_basic_knowledge.tex:L166,L276`, `04_concept_importance.tex:L161`, `05_benchmark_solution.tex:L11,L58-L59,L245,L275-L276`, `appendix.tex:L9`) được đề xuất lược bỏ các câu thuần túy mô tả bố cục, đi thẳng vào nội dung học thuật (xác nhận tại Câu hỏi mở Q4).

---

### `C03` — Triển khai rõ ràng và sâu sắc hơn Mục 1.1 *(Chỉnh sửa nội dung — Trang 10)*
- **Tệp & dòng ảnh hưởng:** `src/sections/01_introduction.tex:L8-L23` (`\section{Nhu cầu kiểm định mô hình nhận dạng mẫu}`, `\label{sec:auditing_need}`).
- **Hiện trạng:** Hiện chỉ gồm 3 đoạn rất ngắn (10 câu), mới nêu khái quát accuracy vs. shortcut, ví dụ X-quang ngực và EU AI Act mà chưa làm rõ cơ chế vì sao độ chính xác trên tập kiểm thử phân phối đồng nhất (i.i.d.) không chứng nhận được cơ chế suy luận, chưa mở rộng bối cảnh vượt ra ngoài X-quang, và chưa tách bạch các mục tiêu kiểm định thực tiễn.
- **Thay đổi đề xuất (bản nháp tiếng Việt chuẩn một câu/dòng):**
  - **Đoạn 1 (Giới hạn của độ chính xác i.i.d. và bản chất đường tắt):** Mở rộng từ `L11-L13`, giải thích rõ rằng tối ưu hóa mất mát thực nghiệm trên dữ liệu hữu hạn cho phép mạng sâu khai thác mọi tín hiệu có tương quan thống kê với nhãn, kể cả tín hiệu nhiễu nền (*spurious correlations*) thay vì đặc trưng nhân quả của đối tượng; do tập kiểm thử thường lấy mẫu cùng phân phối với tập huấn luyện, các quy tắc *shortcut* (*Clever Hans*) vẫn đạt độ chính xác rất cao và chỉ bộc lộ sai lệch khi gặp dịch chuyển phân phối (*distribution shift*)~\cite{geirhos2020shortcut,lapuschkin2019unmasking}.
  - **Đoạn 2 (Bằng chứng thực tiễn trên các miền rủi ro cao):** Giữ và làm rõ ví dụ X-quang viêm phổi (`zech2018variable`: AUC giảm từ `0.931` xuống `0.815`, phân biệt nguồn bệnh viện NIH đạt `99.95%`) và COVID-19 (`degrave2021ai`: mất một nửa hiệu năng ngoài phân phối do bám vào ký hiệu chụp và tư thế bệnh nhân), đồng thời bổ sung ngắn bằng chứng ngoài y khoa đã có trong `.bib` (ví dụ: hiện tượng phụ thuộc nền ảnh trong phân loại đối tượng tự nhiên như chó husky/sói hay khung ảnh PASCAL VOC~\cite{ribeiro2016why,lapuschkin2019unmasking}, và yêu cầu giám sát hành vi ở hệ thống tự hành~\cite{kenny2026explainable}).
  - **Đoạn 3 (Bốn mục tiêu kiểm định khoa học–kỹ thuật & khung pháp lý):** Làm rõ kiểm định mô hình nhận dạng mẫu phục vụ bốn nhu cầu cụ thể: (i) phát hiện sớm *shortcut* và thiên lệch dữ liệu trước triển khai; (ii) chẩn đoán và sửa lỗi hệ thống ở các nhóm thiểu số; (iii) hỗ trợ con người hiệu chuẩn mức độ tin cậy khi phối hợp với AI; và (iv) đáp ứng yêu cầu minh bạch pháp lý (EU AI Act Điều 13 & Điều 86~\cite{eu2024aiact,eu2026omnibus}). Kết đoạn dẫn tự nhiên sang Mục 1.2: để kiểm định được *cơ chế ra quyết định*, cần các công cụ XAI có thể truy vết bằng chứng bên trong mô hình.

---

### `C04` — Bổ sung trích dẫn và nhận định khoa học cho khẳng định về vị thế phổ biến của giải thích mức đầu vào *(Trích dẫn — Trang 10)*
- **Tệp & dòng ảnh hưởng:** `src/sections/01_introduction.tex:L28-L31` và `src/bibliography/references.bib`.
- **Hiện trạng:** `L28` khẳng định *«Hướng tiếp cận phổ biến nhất của XAI là gán đóng góp mức đầu vào»* nhưng không có bất kỳ citation nào; `L29` chỉ liệt kê 5 phương pháp cụ thể. Trong `references.bib` hiện chưa có bài khảo sát tổng quan phân loại XAI chung.
- **Thay đổi đề xuất:**
  1. Bổ sung **2–3 bài khảo sát XAI nền tảng** vào `src/bibliography/references.bib` sau khi xác thực DOI HTTP 200 qua Crossref (tuyệt đối tuân thủ Hard Rule 4):
     - `arrieta2020explainable`: Barredo Arrieta et al. (2020), *Explainable Artificial Intelligence (XAI): Concepts, taxonomies, opportunities and challenges toward responsible AI*, Information Fusion, 58, 82–115 (DOI: `10.1016/j.inffus.2019.12.012`).
     - `guidotti2018survey`: Guidotti et al. (2018), *A Survey of Methods for Explaining Black Box Models*, ACM Computing Surveys, 51(5), 1–42 (DOI: `10.1145/3236009`).
     - Kết hợp trích dẫn các công trình đã có trong `.bib`: `kim2018interpretability`, `fel2023holistic`, `poeta2026conceptbased`.
  2. **Văn bản tiếng Việt đề xuất thay cho `L28-L31`:**
     > Trong hệ sinh thái XAI cho mô hình hộp đen, gán đóng góp mức đầu vào (\emph{input-space feature attribution}) được các tổng quan nền tảng ghi nhận là hướng tiếp cận phổ biến và được triển khai rộng rãi nhất, nhờ khả năng áp dụng hậu kiểm trực tiếp trên kiến trúc mạng có sẵn mà không cần huấn luyện lại~\cite{guidotti2018survey,arrieta2020explainable,poeta2026conceptbased}.
     > Các nhà nghiên cứu nhận định sức hấp dẫn của nhóm phương pháp này nằm ở tính trực quan khi ánh xạ tầm quan trọng trực tiếp về không gian đặc trưng gốc như điểm ảnh, song cũng nhấn mạnh rằng biểu diễn mức thấp này khó phản ánh được các khái niệm ngữ nghĩa trừu tượng mà con người sử dụng để lập luận~\cite{kim2018interpretability,fel2023holistic}.
     > Về kỹ thuật, các phương pháp dựa trên đạo hàm~\cite{simonyan2013deep}, Grad-CAM~\cite{selvaraju2017gradcam}, LIME~\cite{ribeiro2016why}, Integrated Gradients~\cite{sundararajan2017axiomatic} và SHAP~\cite{lundberg2017unified} khác nhau ở cơ chế tính toán, nhưng cùng trả về một điểm số cho mỗi điểm ảnh hoặc vùng ảnh và thường được hiển thị dưới dạng \emph{saliency map}.

---

### `C05` — Bổ sung hình minh họa cho các mục 1.2.1, 1.2.2 và đặc biệt 1.2.3 *(Hình minh họa — Trang 11)*
- **Tệp & dòng ảnh hưởng:** `src/sections/01_introduction.tex:L33-L69` (`sec:saliency_reliability`, `sec:saliency_human_utility`, `sec:where_vs_what`).
- **Thay đổi đề xuất:** Bổ sung hình minh họa trực quan cho cả 3 tiểu mục với **ưu tiên trọng tâm cho 1.2.3** theo reply (*«nhất là 1.2.3»*):
  - **Hình cho 1.2.1 & 1.2.2 (`fig:saliency_reliability_utility`):** Sơ đồ vector 2 tiểu hình `(a)` minh họa phép thử ngẫu nhiên hóa tầng (*sanity check* theo Adebayo et al. và độ nhạy nhiễu đối kháng $\ell_\infty$ theo Ghorbani et al.) và `(b)` biểu đồ cột PGFPlots tổng hợp trực tiếp từ các số liệu xác thực ngay trong văn bản 1.2.2 (`colin2022cannot`: 1.34 vs mốc 1.0; `kim2022hive`: 67.2% chấp nhận dự đoán sai; `shen2020useful`: giảm 0.73 $\to$ 0.63; `alqaraawi2020evaluating`: 55.1% $\to$ 60.7%).
  - **Hình riêng, nhấn mạnh cho 1.2.3 (`fig:where_vs_what_ambiguity`):** Sơ đồ trực quan hóa sự nhập nhằng *«ở đâu (where)»* so với *«cái gì (what)»* — một vùng *saliency* đơn lẻ khoanh trên đầu đối tượng tương ứng đồng thời với ít nhất 3 giả thuyết ngữ nghĩa xung đột (hình dạng tai / màu lông / kết cấu nền), đối chiếu trực tiếp với biểu diễn mức khái niệm tách rõ từng khái niệm và độ đóng góp định lượng, kèm minh họa giới hạn cục bộ từng ảnh so với tổng hợp toàn lớp (SpRAy). *(Chi tiết kỹ thuật xem Mục 2.)*

---

### `C06` — Làm rõ chủ thể của cụm từ «người tham gia» *(Chỉnh sửa nội dung — Trang 11 & toàn bài)*
- **Tệp & dòng ảnh hưởng (16 lần xuất hiện trên 4 tệp):**
  - **Neo chính:** `src/sections/01_introduction.tex:L49-L57` (`L50`, `L51`, `L55`, `L57`) và `L65`.
  - **Đồng bộ toàn bài:** `src/sections/02_background.tex:L102,L121,L198`; `src/sections/05_benchmark_solution.tex:L331,L332`; `src/sections/06_research_dev_and_challenges.tex:L140,L206,L210,L224,L226,L229`.
- **Thay đổi đề xuất:** Quy định rõ ngay câu mở đầu Mục 1.2.2 và diễn đạt tường minh ở mọi nghiên cứu người dùng (*human-subject evaluation*), phân biệt dứt khoát giữa **người đánh giá / tình nguyện viên tham gia thực nghiệm người dùng (con người)** với **người gán nhãn dữ liệu** và **mô hình**.
  - **Bản nháp cho `01_introduction.tex:L49-L57`:**
    > Các nghiên cứu đánh giá với người dùng (\emph{user studies}) — trong đó các tình nguyện viên (con người) thực hiện tác vụ dự đoán đầu ra hoặc phát hiện lỗi của mô hình — cho thấy hiệu quả của \emph{saliency map} phụ thuộc mạnh vào từng nhiệm vụ.
    > \textcite{colin2022cannot} đánh giá mức hữu ích bằng tỷ số giữa độ chính xác thực hiện tác vụ của người đánh giá (con người) khi được cung cấp giải thích so với khi không có giải thích, trong đó giá trị \num{1.0} biểu thị giải thích không mang lại lợi ích.
    > Ở tác vụ phát hiện mô hình phân biệt chó husky và sói dựa vào nền tuyết, Grad-CAM đạt tỷ số \num{1.34}, nhưng trên cặp lớp cáo mà mô hình dễ nhầm lẫn, không phương pháp nào giúp người đánh giá vượt mốc đối chứng một cách có ý nghĩa thống kê.
    > ... Trong nghiên cứu HIVE, các tình nguyện viên đánh giá vẫn chấp nhận tới \qty{67.2}{\percent} số dự đoán sai của mô hình trên bộ dữ liệu chim CUB khi được xem bản đồ Grad-CAM~\cite{kim2022hive}.
  - Rà soát và thay thế tường minh tương tự ở 11 lần xuất hiện còn lại (`L65`: *50 tình nguyện viên tham gia thực nghiệm*; `02_background.tex:L102,L121`: *người đánh giá (con người)*; `05_benchmark_solution.tex:L331-L332`: *200 tình nguyện viên tham gia đánh giá*; `06_research_dev_and_challenges.tex:L206`: *116 bác sĩ da liễu tham gia thực nghiệm*; `L210`: *thay người đánh giá bằng LLM*; v.v.).

---

### `C07` — Giới thiệu bối cảnh bài toán trước khi phát biểu nhận định của các công trình chỉ ra sai sót *(Chỉnh sửa nội dung — Trang 11)*
- **Tệp & dòng ảnh hưởng:**
  - **Neo chính:** `src/sections/01_introduction.tex:L69` (`lapuschkin2019unmasking`).
  - **Rà soát các công trình phê bình lân cận:** `src/sections/01_introduction.tex:L56` (`shen2020useful`), `L57` (`alqaraawi2020evaluating`), `L65` (`kim2018interpretability`).
- **Thay đổi đề xuất:** Áp dụng khuôn mẫu lập luận 3 nhịp: *(1) Bài toán, tập dữ liệu và mô hình/phương pháp khảo sát $\to$ (2) Sai sót/hiện tượng quan sát được $\to$ (3) Nhận định khoa học của tác giả*.
  - **Bản nháp cho `01_introduction.tex:L69` (`lapuschkin2019unmasking`):**
    > Chẳng hạn, khi kiểm định bộ phân lớp ảnh trên tập dữ liệu PASCAL VOC 2007 bằng LRP, \textcite{lapuschkin2019unmasking} nhận thấy việc kiểm tra từng bản đồ giải thích riêng lẻ không đủ để phát hiện các chiến lược sai lệch mang tính hệ thống.
    > Chỉ sau khi phân cụm hàng loạt bản đồ đóng góp trên toàn tập dữ liệu bằng SpRAy, nhóm tác giả mới phát hiện mô hình phân loại lớp máy bay dựa vào vùng viền đệm nhân tạo quanh ảnh — hiện tượng mà nhóm gọi là chiến lược *Clever Hans*.
  - **Bổ sung bối cảnh ngắn cho `L56`, `L57`, `L65`:**
    - `L56`: *Trong thực nghiệm phân loại ảnh ImageNet nhằm kiểm tra khả năng người dùng phát hiện lỗi của mạng sâu, \textcite{shen2020useful} ghi nhận...*
    - `L57`: *Ngược lại, trên tác vụ yêu cầu người đánh giá dự đoán nhãn đầu ra của mạng CNN trên dữ liệu ảnh, \textcite{alqaraawi2020evaluating} quan sát...*
    - `L65`: *Trong thí nghiệm kiểm chứng khả năng phân biệt hai yếu tố tác động tới bộ phân lớp ảnh (như lớp đối tượng so với chữ chú thích) với \num{50} tình nguyện viên, \textcite{kim2018interpretability} cho thấy saliency map chỉ truyền đạt đúng khái niệm quan trọng hơn trong \qty{52}{\percent} trường hợp...*

---

### `C08` — Viết lại câu hỏi nghiên cứu thứ tư theo văn phong hàn lâm hơn *(Chỉnh sửa nội dung — Trang 13)*
- **Tệp & dòng ảnh hưởng:**
  - `src/sections/01_introduction.tex:L131` (RQ4 gốc).
  - `src/sections/07_conclusion.tex:L28` (tiêu đề câu trả lời RQ4 trong Chương 7 — **bắt buộc đồng bộ**).
  - `src/sections/01_introduction.tex:L145` (nếu giữ danh sách tổ chức chương).
- **Văn bản tiếng Việt đề xuất:**
  - Tại `01_introduction.tex:L131`:
    > \item Bài toán trích xuất và ước lượng độ quan trọng khái niệm đã được cộng đồng học thuật tiếp nhận và phát triển theo những hướng nghiên cứu chủ đạo nào kể từ năm 2023, đạt được những tiến triển gì và còn tồn đọng những thách thức mở nào?
  - Đồng bộ tại `07_conclusion.tex:L28`:
    > \textbf{Câu hỏi thứ tư: bài toán nghiên cứu đã được giới học thuật tiếp nhận, phát triển như thế nào và còn những thách thức mở nào?}

---

### `C09` — Giải thích tường minh cơ chế hoạt động của Network Dissection *(Chỉnh sửa nội dung — Trang 14)*
- **Tệp & dòng ảnh hưởng:** `src/sections/02_background.tex:L55-L56`.
- **Hiện trạng:** `L55` nén toàn bộ thuật toán Network Dissection thành 1 câu quá cô đọng (*«so vùng kích hoạt mạnh nhất của nó với nhãn phân vùng của 1.197 khái niệm thị giác»*), khiến người đọc không rõ dữ liệu, cơ chế tạo mặt nạ kích hoạt và thước đo gán nhãn.
- **Văn bản tiếng Việt đề xuất thay cho `L55-L56`:**
  > Network Dissection~\cite{bau2017network} đánh giá mức độ căn chỉnh giữa từng kênh tích chập (nơ-ron) của mạng CNN với khái niệm ngữ nghĩa của con người thông qua ba bước trên tập dữ liệu Broden — bộ dữ liệu gán nhãn phân vùng mức điểm ảnh cho \num{1197} khái niệm thị giác (từ màu sắc, kết cấu đến bộ phận và đối tượng).
  > Trước hết, với mỗi đơn vị tích chập $k$, phương pháp thu thập phân phối giá trị kích hoạt trên toàn tập ảnh và xác định ngưỡng phân vị cao (top \qty{0.5}{\percent}) để nhị phân hóa vùng kích hoạt mạnh nhất của đơn vị đó trên từng ảnh.
  > Tiếp theo, bản đồ kích hoạt nhị phân có độ phân giải thấp được nội suy song tuyến tính (\emph{bilinear upsampling}) lên kích thước ảnh gốc nhằm tạo mặt nạ vùng kích hoạt của nơ-ron.
  > Cuối cùng, độ trùng khớp không gian giữa mặt nạ kích hoạt này và mặt nạ phân vùng chuẩn của từng khái niệm $c$ được đo bằng tỷ lệ giao trên hợp ($\mathrm{IoU}_{k,c}$); nếu $\mathrm{IoU}_{k,c}$ vượt ngưỡng quy định (\num{0.04}), đơn vị $k$ được gán nhãn khái niệm đạt $\mathrm{IoU}$ cao nhất.
  > Thông qua quy trình này, nghiên cứu cho thấy các trục nơ-ron gốc mang ý nghĩa đặc biệt: khi xoay ngẫu nhiên không gian kích hoạt của một tầng AlexNet, số khái niệm phân biệt được giảm tới \qty{80}{\percent} dù năng lực phân lớp của biểu diễn không đổi~\cite{bau2017network}.

---

### `C10` — Bổ sung hình minh họa cho bước chuyển từ nơ-ron đơn lẻ sang hướng trong không gian kích hoạt *(Hình minh họa — Trang 14)*
- **Tệp & dòng ảnh hưởng:** `src/sections/02_background.tex:L52-L69` (`\subsection{Từ nơ-ron đơn lẻ tới hướng trong không gian kích hoạt}`).
- **Thay đổi đề xuất:** Bổ sung hình vector TikZ 2 tiểu hình (`fig:neuron_to_direction`) so sánh:
  - `(a)` Góc nhìn nơ-ron đơn lẻ căn chỉnh trục (*axis-aligned*, Network Dissection): mỗi trục tọa độ $(a_1, a_2)$ ứng với một nơ-ron, không tách được các khái niệm khi khái niệm nằm chéo trục hoặc một nơ-ron phản ứng với nhiều khái niệm (*polysemanticity*).
  - `(b)` Góc nhìn hướng tuyến tính bất kỳ (Net2Vec, CAV/TCAV): khái niệm được mã hóa bởi một vector hướng $\vect{v}_C$ là tổ hợp tuyến tính của nhiều nơ-ron, tương ứng với pháp tuyến siêu phẳng phân tách tập mẫu khái niệm và tập mẫu ngẫu nhiên. *(Chi tiết xem Mục 2.)*

---

### `C11` — Khai triển chi tiết luồng tính toán và/hoặc sơ đồ triển khai của TCAV *(Chỉnh sửa nội dung + Hình tùy chọn — Trang 15)*
- **Tệp & dòng ảnh hưởng:** `src/sections/02_background.tex:L60-L64` (và phối hợp tham chiếu với `src/sections/04_concept_importance.tex:L80-L86` chứa `eq:tcav` để tránh đánh số phương trình trùng lặp).
- **Thay đổi đề xuất:** Thay đoạn tóm tắt 5 câu bằng **luồng tính toán 4 bước có công thức tường minh** (sử dụng thống nhất ký hiệu phân rã $f = g \circ h$ tại tầng ẩn khảo sát để khớp `notation-and-glossary.md`, và tham chiếu tới `\cref{eq:tcav}` hoặc đưa định nghĩa `eq:tcav` lên Chương 2 rồi tham chiếu lại ở Chương 4):
  1. **Thu thập tập mẫu và trích xuất kích hoạt:** Chuẩn bị tập ảnh minh họa khái niệm $\set{P}_C$ (khoảng \num{30} ảnh) và tập ảnh đối chứng ngẫu nhiên $\set{N}$; đưa cả hai tập qua phần trích xuất $h$ để thu các vector kích hoạt tại tầng ẩn xét: $\{h(\vect{x}) : \vect{x} \in \set{P}_C\}$ và $\{h(\vect{x}) : \vect{x} \in \set{N}\}$.
  2. **Huấn luyện bộ phân lớp tuyến tính tìm CAV:** Huấn luyện một bộ phân lớp nhị phân tuyến tính phân tách hai tập kích hoạt trên; vector đơn vị pháp tuyến hướng về phía $\set{P}_C$ của siêu phẳng phân tách chính là vector kích hoạt khái niệm $\vect{v}_C$ (CAV).
  3. **Tính độ nhạy khái niệm (*conceptual sensitivity*):** Với mỗi ảnh $\vect{x}$ thuộc lớp mục tiêu $c$, tính đạo hàm có hướng của điểm logit lớp $c$ theo hướng $\vect{v}_C$:
     $$S_{C,c}(\vect{x}) = \nabla g_c\bigl(h(\vect{x})\bigr) \cdot \vect{v}_C.$$
     Nếu $S_{C,c}(\vect{x}) > 0$, việc dịch chuyển biểu diễn ẩn theo hướng khái niệm $C$ làm tăng dự đoán cho lớp $c$.
  4. **Tổng hợp điểm TCAV và kiểm định ý nghĩa thống kê:** Tính tỷ lệ mẫu trong tập $\set{D}_c$ có độ nhạy dương $\mathrm{TCAV}_{c}(\vect{v}_C) = \abs{\{\vect{x} \in \set{D}_c : S_{C,c}(\vect{x}) > 0\}} / \abs{\set{D}_c}$. Để loại trừ CAV ngẫu nhiên, quy trình được lặp lại với nhiều tập ngẫu nhiên độc lập $\set{N}_1, \dots, \set{N}_M$ và so sánh phân phối điểm TCAV của khái niệm với phân phối đối chứng ngẫu nhiên bằng kiểm định $t$ hai phía (kèm hiệu chỉnh Bonferroni)~\cite{kim2018interpretability}.
- **Bổ trợ trực quan (khuyến nghị):** Đính kèm 1 sơ đồ luồng TikZ gọn (`fig:tcav_pipeline`) biểu diễn 4 khối xử lý trên theo chiều ngang ngay sau đoạn khai triển (chốt tại Câu hỏi mở Q5).

---

### `C12` — Bỏ mệnh đề chủ quan trong Mục 2.2.1 *(Chỉnh sửa nội dung — Trang 16)*
- **Tệp & dòng ảnh hưởng:** `src/sections/02_background.tex:L109`.
- **Hiện trạng (`L109`):** *«Các phê bình này đến từ những nhóm đề xuất phương pháp thay thế, và chúng tôi không tìm thấy nghiên cứu nào đo riêng ảnh hưởng của từng lựa chọn.»* (Cũng thuộc phạm vi loại bỏ của `C27`; không chứa trích dẫn nào).
- **Thay đổi đề xuất:** **Xóa hoàn toàn dòng `L109`** (hoặc rút gọn thành câu nhận xét khách quan về mặt học thuật không dùng ngôi thứ nhất: *«Tuy nhiên, mức độ tác động độc lập của từng lựa chọn thiết kế này vẫn chưa được định lượng tách biệt trong một thực nghiệm cắt bỏ thống nhất.»* — khuyến nghị xóa hẳn `L109` theo đúng chỉ đạo trực tiếp *«Bỏ đoạn này»* của người phản biện để đoạn `L105-L108` kết thúc gọn và sắc nét).

---

### `C13` — Bổ sung hình minh họa về NMF trong Mục 2.2.2 *(Hình minh họa — Trang 16)*
- **Tệp & dòng ảnh hưởng:** `src/sections/02_background.tex:L118-L127` (neo tại `L120`).
- **Lưu ý xác minh quan trọng:** Câu trích dẫn tại `L120` mô tả **ICE** (`zhang2021invertible`: áp dụng NMF lên tensor bản đồ đặc trưng không gian **trước** tầng Global Average Pooling — GAP, vừa định vị khái niệm trên không gian ảnh vừa tái tạo được kích hoạt để đưa ngược lại vào mô hình), khác với **CRAFT** (`L125-L127`, áp dụng NMF lên các mảnh ảnh **sau** tầng GAP).
- **Thay đổi đề xuất:** Bổ sung sơ đồ vector TikZ (`fig:nmf_ice_pipeline`) mô tả chính xác cơ chế của **ICE**: bản đồ đặc trưng $\tens{A} \in \R_{+}^{H \times W \times C}$ trước GAP được trải phẳng thành ma trận $\mat{A} \in \R_{+}^{(HW) \times C} \approx \mat{U}\mat{V}\T$ với $\mat{U}, \mat{V} \ge 0$; các cột của $\mat{U}$ khôi phục lại thành $k$ bản đồ nhiệt định vị không gian từng khái niệm trên ảnh, đồng thời tích $\hat{\mat{A}} = \mat{U}\mat{V}\T$ được gộp và đưa trở lại nhánh suy luận $g$ để đánh giá độ trung thực/độ quan trọng. Có thể thêm khung chú giải nhỏ đối chiếu sự khác biệt với CRAFT (NMF trên mảnh ảnh sau GAP). *(Chi tiết xem Mục 2.)*

---

### `C14` — Bổ sung hình minh họa cho Mục 2.4.2 (Rò rỉ khái niệm và khoảng cách nhận thức) *(Hình minh họa — Trang 18)*
- **Tệp & dòng ảnh hưởng:** `src/sections/02_background.tex:L187-L198` (`\label{sec:concept_leakage}`).
- **Thay đổi đề xuất:** Bổ sung hình vector TikZ 2 tiểu hình (`fig:concept_leakage_perception`):
  - `(a)` **Cơ chế rò rỉ khái niệm (*Concept Leakage*) trong CBM:** So sánh luồng lý tưởng ($\vect{x} \to \hat{\vect{c}} \text{ chuẩn} \to \hat{y}$) với luồng rò rỉ thực tế (các giá trị liên tục $\hat{c}_j \in \R$ mã hóa lén thông tin lớp ngoài ngữ nghĩa của khái niệm; chú thích dẫn chứng xác thực từ `havasi2022addressing` trên CUB: độ chính xác đúng toàn bộ khái niệm chỉ `0.1%` nhưng độ chính xác phân lớp vẫn đạt `82.1%`).
  - `(b)` **Khoảng cách nhận thức ở mô hình nguyên mẫu (ProtoPNet):** Minh họa sơ đồ nhiễu đối kháng không nhận thấy bằng mắt làm nguyên mẫu «đầu chim» kích hoạt nhầm vào vùng bụng nhưng nhãn dự đoán vẫn giữ nguyên (`hoffmann2021this`). *(Chi tiết xem Mục 2.)*

---

### `C15` — Đổi tên Chương 3 thành «Trích xuất khái niệm» *(Chỉnh sửa nội dung & cấu trúc — Trang 21)*
- **Tệp & dòng ảnh hưởng:**
  - `src/sections/03_basic_knowledge.tex:L1-L2`: Đổi `\chapter{Kiến thức nền tảng}` $\rightarrow$ **`\chapter{Trích xuất khái niệm}`** (giữ nguyên `\label{sec:basic_knowledge}` để không phá vỡ toàn bộ `\cref{sec:basic_knowledge}` hiện có).
  - `src/sections/01_introduction.tex:L142` và `src/sections/02_background.tex:L298`: Đồng bộ cách gọi nội dung Chương 3 (*«trình bày bài toán trích xuất khái niệm dưới góc nhìn học từ điển và hệ thống tiêu chí đánh giá»*).
  - **Vấn đề cấu trúc phát hiện khi xác minh (`03_basic_knowledge.tex:L272-L300`):** Mục 3.5 (*«Cơ sở phân tích độ nhạy»*, `\label{sec:sensitivity_prelims}`) trình bày tích phân đường dẫn (`eq:path_integral`) và phân rã Sobol–Hoeffding (`eq:sobol_decomposition`), vốn là cơ sở toán học thuần túy cho **Chương 4** (Ước lượng độ quan trọng khái niệm) chứ không phải Trích xuất khái niệm.
    - **Phương án khuyến nghị (Phương án A):** Chuyển Mục 3.5 (`03_basic_knowledge.tex:L272-L300`) sang Chương 4 (đặt thành Mục 4.2 trước khi phân loại các toán tử gán đóng góp, hoặc gộp thành tiểu mục mở đầu của Mục 4.2) — giữ nguyên mọi `\label` (`sec:sensitivity_prelims`, `eq:path_integral`, `eq:sobol_decomposition`) để mọi `\cref` tự động cập nhật số chương/phương trình chính xác.
    - **Phương án B (dự phòng):** Giữ Mục 3.5 tại cuối Chương 3 nếu muốn hạn chế thay đổi đánh số mục giữa Chương 3 và Chương 4. *(Đưa vào Câu hỏi mở Q2.)*

---

### `C16` — Bổ sung hình minh họa không gian miền ẩn trong Mục 3.1 *(Hình minh họa — Trang 21)*
- **Tệp & dòng ảnh hưởng:** `src/sections/03_basic_knowledge.tex:L8-L52` (`\section{Phân rã mạng nơ-ron và biểu diễn không gian kích hoạt}`).
- **Hiện trạng:** Hiện chỉ có sơ đồ 4 khối phẳng `fig:unified_pipeline` (`L24-L52`), chưa có hình trực quan hóa hình học phép phân rã $f = g \circ h$ và không gian kích hoạt ẩn $\set{H} \subseteq \R^p$.
- **Thay đổi đề xuất:** Bổ sung (hoặc nâng cấp thay thế trực tiếp `fig:unified_pipeline` bằng) sơ đồ trực quan hóa không gian miền ẩn (`fig:latent_space_decomposition`) phỏng theo khung của Fel et al.~\cite{fel2023holistic}: thể hiện không gian đầu vào $\set{X} \subseteq \R^d$ $\xrightarrow{h}$ đám mây điểm kích hoạt $\mat{A}$ trong không gian ẩn $\set{H} \subseteq \R^p$ kèm các vector cơ sở khái niệm $\vect{v}_1, \dots, \vect{v}_k$ tạo hệ tọa độ $\mat{U}$ ($\mat{A} \approx \mat{U}\mat{V}\T$) $\xrightarrow{g}$ không gian đầu ra $\set{Y} \subseteq \R^c$. *(Lựa chọn vẽ lại vector sắc nét vs. trích hình gốc Fel et al. nêu tại Mục 2 và Câu hỏi mở Q3.)*

---

### `C17` — Bổ sung hình so sánh trực quan PCA, K-Means và NMF trong Mục 3.2.2 *(Hình minh họa — Trang 23)*
- **Tệp & dòng ảnh hưởng:** `src/sections/03_basic_knowledge.tex:L118-L135` (`\subsection{Phân cụm, ràng buộc không âm và biểu diễn theo bộ phận}`).
- **Thay đổi đề xuất:** Bổ sung hình vector TikZ/PGFPlots 3 tiểu hình đặt cạnh nhau (`fig:pca_kmeans_nmf_geometry`) biểu diễn cùng một đám mây điểm kích hoạt không âm $\mat{A} \subset \R_+^2$:
  - `(a)` **PCA:** Hệ trục trực giao $\vect{v}_1 \perp \vect{v}_2$ đi qua tâm dữ liệu, cho phép hệ số âm (tái tạo có thể rơi ra ngoài góc phần tư không âm).
  - `(b)` **K-Means:** $k$ tâm cụm rời rạc cùng phân hoạch Voronoi, mỗi điểm gán mã *one-hot* về đúng 1 tâm cụm.
  - `(c)` **NMF:** Các tia cơ sở không âm tạo thành **hình nón lồi** ($\mat{U} \ge 0, \mat{V} \ge 0$) bao lấy đám mây dữ liệu, mỗi điểm là tổ hợp cộng tính không âm của các bộ phận — đồng thời minh họa trực quan ví dụ 3 điểm $(1,0), (3,0), (0,1)$ với $k=2$ đã nêu sẵn ở `L126`. *(Chi tiết xem Mục 2.)*

---

### `C18` — Bổ sung hình về *layer choice ablation study* của Fel et al. trong Mục 3.4 *(Hình minh họa — Trang 26)*
- **Tệp & dòng ảnh hưởng:** `src/sections/03_basic_knowledge.tex:L266-L270` (và tham chiếu chéo từ `05_benchmark_solution.tex:L49-L53`).
- **Cảnh báo kiểm định (`Hard Rule 4`):** `assets/data/benchmark-evidence.csv` hiện **chỉ chứa Bảng 1** (tầng kề cuối trên 3 CNN), **KHÔNG chứa số liệu từng tầng/khối của ResNet-50** trong nghiên cứu cắt bỏ (*layer choice ablation*) của Fel et al.~\cite{fel2023holistic}. Tuyệt đối không được bịa đặt điểm số cho biểu đồ.
- **Thay đổi đề xuất:** Trong Wave 3, sử dụng trực tiếp bản PDF chính thức NeurIPS 2023 của `fel2023holistic` (Vol. 36, tr. 54805--54818, Hình 3 trang 6 — khảo sát các khối B2--B5 trên ResNet-50) để thực hiện một trong hai phương án đã duyệt tại Câu hỏi mở Q3:
  - **Phương án 1:** Trích xuất trực tiếp đồ thị gốc độ phân giải vector/cao của nghiên cứu khảo sát tầng trên ResNet-50 (các khối tầng từ nông tới sâu theo Relative $\ell_2$, Sparsity, Stability, FID, OOD) lưu vào `assets/figures/fel2023_layer_ablation.pdf/.png` kèm chú thích ghi nguồn đầy đủ.
  - **Phương án 2:** Nếu bài báo gốc công bố bảng số liệu phụ lục hoặc kho mã nguồn chính thức (`FOR-sight` / `holistic-concepts`), trích số liệu xác thực lưu vào `assets/data/fel2023_layer_ablation.csv` và vẽ lại bằng PGFPlots đồng bộ font/màu toàn báo cáo.

---

### `C19` — Bổ sung hình mô tả sự phân rã hai lớp chỉ số Prevalence và Reliability trong Mục 5.3 *(Hình minh họa — Trang 40)*
- **Tệp & dòng ảnh hưởng:** `src/sections/05_benchmark_solution.tex:L247-L266` (`\section{Phân tích chiến lược quyết định từ cục bộ đến toàn cục}`).
- **Thay đổi đề xuất:** Bổ sung sơ đồ vector TikZ (`fig:prevalence_reliability_decomp`) minh họa tường minh luồng phân rã:
  - Từ tập mẫu $\set{D}_c$ của lớp $c$ và các vector độ quan trọng cục bộ $\vect{\varphi}(\vect{u}_i)$ $\xrightarrow{\argmax_l \varphi_l(\vect{u}_i)}$ phân hoạch thành các tập con theo khái niệm chi phối $\set{D}_{c,1}, \dots, \set{D}_{c,k}$.
  - Từ mỗi tập con $\set{D}_{c,j}$ tách thành 2 nhánh trực quan: **Độ phổ biến** $P_c(j) = \abs{\set{D}_{c,j}} / \abs{\set{D}_c}$ (tỷ trọng mẫu) và **Độ tin cậy** $R_c(j)$ (tỷ lệ dự đoán đúng $\hat{y}_i = y_i$ trong nhóm), hợp lại thành đồng nhất thức độ chính xác lớp $\mathrm{Acc}_c = \sum_j P_c(j) R_c(j)$.
  - Kèm khung ví dụ minh họa đúng số liệu xác thực đã có ở `L265-L266` trên lớp *«lemon»* (ImageNet, Fel et al.~\cite{fel2023holistic}): khái niệm kết cấu vỏ chanh ($P = 90\%$) đối chiếu khái niệm «đống vật thể tròn màu vàng» ($R = 40\%$).

---

### `C20` — Bổ sung hình minh họa phân cụm chiến lược trong không gian khái niệm (UMAP / SpRAy) *(Hình minh họa — Trang 41)*
- **Tệp & dòng ảnh hưởng:** `src/sections/05_benchmark_solution.tex:L281-L285` (`\subsection{Phân cụm theo độ quan trọng và theo không gian nhúng}`).
- **Thay đổi đề xuất:** Bổ sung hình minh họa (`fig:strategy_umap_clustering`) biểu diễn phép chiếu UMAP các vector độ quan trọng $\vect{\varphi}(\vect{u})$ tô màu theo khái niệm chi phối của Fel et al.~\cite{fel2023holistic} (minh họa cách các mẫu cùng chiến lược tụ cụm và cách truy vết dương tính giả như quả cam / mái nhà thờ bị nhận nhầm là *lemon*), hoặc biểu đồ vector 2 tiểu hình đối chiếu *Không gian nhúng đặc trưng* vs *Không gian độ quan trọng khái niệm*. *(Chọn phương án trích ảnh gốc arXiv có ghi nguồn vs. vẽ lại sơ đồ vector tại Câu hỏi mở Q3.)*

---

### `C21` — Bổ sung hình mô tả các giải pháp dựa trên CLIP *(Hình minh họa — Trang 46)*
- **Tệp & dòng ảnh hưởng:** `src/sections/06_research_dev_and_challenges.tex:L129-L142` (`\subsection{Mở rộng sang kiến trúc phi tích chập và mô hình đa phương thức}`).
- **Thay đổi đề xuất:** Bổ sung sơ đồ kiến trúc vector TikZ (`fig:clip_based_methods`) so sánh 3 cơ chế khai thác không gian nhúng ảnh–văn bản của CLIP được trình bày trong mục:
  1. **CLIP-Dissect**~\cite{oikarinen2023clipdissect}: Ảnh thăm dò $\to$ ma trận kích hoạt nơ-ron + ma trận tương đồng CLIP với tập khái niệm văn bản $\to$ khớp nơ-ron với nhãn văn bản (không cần dữ liệu gán nhãn khái niệm).
  2. **SpLiCE**~\cite{bhalla2024interpreting}: Ảnh $\to$ vector nhúng CLIP $\to$ phân rã thưa trực tiếp trên từ điển cố định gồm các vector văn bản CLIP (mọi khái niệm có tên ngay từ đầu).
  3. **SAE trên CLIP & kiểm chứng đặt tên / điều hướng**~\cite{zaigrajew2025interpreting,pach2025sparse}: Học từ điển SAE trên kích hoạt CLIP $\to$ gán tên tự động & lọc tiêu chí tin cậy (chỉ 238/6144 nguyên tử đạt chuẩn) $\to$ can thiệp điều hướng đầu ra đa phương thức (LLaVA).

---

### `C22` — Bổ sung hình tổng hợp (survey figure) các ứng dụng thực tế *(Hình minh họa — Trang 48)*
- **Tệp & dòng ảnh hưởng:** `src/sections/06_research_dev_and_challenges.tex:L192-L204` (`\subsection{Ứng dụng thực tiễn và đánh giá hướng con người}`).
- **Thay đổi đề xuất:** Bổ sung một hình tổng hợp đa miền (`fig:real_world_applications_survey`) trực quan hóa các ca sử dụng thực tế trải đều 3 miền được khảo sát trong mục:
  1. **Ảnh y sinh:** Hình thái tế bào máu (`CytoSAE`~\cite{dasdelen2025cytosae}), nhũ ảnh phát hiện nhiễu loạn chẩn đoán ung thư vú (`Mammo-SAE`~\cite{nakka2025mammosae}), và lát cắt CT/MRI (`wesp2026sparse`).
  2. **Viễn thám:** Phân tích ảnh vệ tinh/ảnh chụp từ trên cao bằng TCAV dự đoán thu nhập và chất lượng sống (`obadic2024contrastive`).
  3. **Xe tự hành:** Gắn quyết định lập kế hoạch quỹ đạo với khái niệm trực quan trong vận hành thực tế (`CW-Net`~\cite{kenny2026explainable}).
  - *(Đề xuất bố cục lưới 3–4 khung ảnh trích trực tiếp từ các bài báo gốc kèm nguồn rõ ràng, hoặc sơ đồ ca sử dụng vector nếu cần thuần vector — chốt tại Câu hỏi mở Q3.)*

---

### `C23` — Thu gọn Chương 7 chỉ dừng lại ở phần Kết luận, loại bỏ hướng phát triển & lộ trình nghiên cứu *(Chỉnh sửa nội dung — Trang 52)*
- **Tệp & dòng ảnh hưởng:**
  - `src/sections/07_conclusion.tex:L1-L2`: Đổi `\chapter{Kết luận và hướng phát triển}` $\rightarrow$ **`\chapter{Kết luận}`** (giữ nguyên `\label{sec:conclusion}`).
  - `src/sections/07_conclusion.tex:L4-L5`: Xóa (theo `C02`).
  - `src/sections/07_conclusion.tex:L57-L94`: **Xóa hoàn toàn** `\section{Lộ trình nghiên cứu tiếp theo}` (`\label{sec:future_work}`) cùng bảng `tab:research_agenda` (`L66-L94`). *(Kiểm tra: đoạn này không có lệnh `\cite`, không làm mồ côi tài liệu tham khảo nào.)*
  - `src/sections/07_conclusion.tex:L96-L98`: **Giữ lại và đưa lên** làm đoạn tổng kết khép lại Chương 7 (sau Mục 7.2 Khuyến nghị thực hành), giữ mạch kết thúc cô đọng, trọn vẹn.
  - `src/sections/07_conclusion.tex:L49-L55` (Mục 7.3 *Giới hạn của báo cáo*): Phối hợp xử lý với `C27` — xóa phần tự thuật quy trình nhóm (`L53-L54`), lồng ghép nhận định khoa học khách quan của `L55` (khoảng cách bằng chứng SAE giữa LLM và dữ liệu ảnh) vào cuối Mục 7.1 (trả lời RQ4) hoặc đoạn kết luận.
  - **Đồng bộ các vị trí nhắc tới lộ trình nghiên cứu ở đầu báo cáo:**
    - `src/frontmatter/abstract.tex:L18`: Xóa câu *«Lộ trình nghiên cứu được đề xuất ưu tiên...»*, thay bằng câu kết ngắn nhấn mạnh nhận định cốt lõi về khoảng cách giữa độ trung thực toán học và giá trị thực tiễn trên dữ liệu ảnh.
    - `src/sections/01_introduction.tex:L137`: Bỏ cụm *«và một lộ trình nghiên cứu»*.
    - `src/sections/01_introduction.tex:L146`: Đổi *«tổng kết, nêu khuyến nghị thực hành và đề xuất lộ trình nghiên cứu»* $\rightarrow$ *«tổng kết các nhận định chính và khuyến nghị thực hành»*.

---

### `C24` — Sắp xếp tài liệu tham khảo theo thứ tự xuất hiện và loại bỏ trích dẫn không được nhắc tới *(Trích dẫn & BibLaTeX — Trang 55)*
- **Tệp & dòng ảnh hưởng:**
  - `src/preamble.tex:L144`: Đổi **`sorting=nyt`** $\rightarrow$ **`sorting=none`**.
  - `src/bibliography/references.bib`: Kiểm toán và xóa mọi mục không được trích dẫn.
- **Kết quả kiểm toán thực tế (từ `@verifier`):**
  1. **Thứ tự đánh số (`confirmed`):** `src/preamble.tex:L144` hiện cấu hình `sorting=nyt` (theo họ tác giả–năm–tiêu đề), khiến các trích dẫn đầu tiên ở trang 10 bị đánh số `[16, 87, 136]`. Đổi sang `sorting=none` sẽ đánh số liên tiếp `[1], [2], [3], ...` đúng theo trình tự xuất hiện lần đầu trong văn bản.
  2. **Các mục không được trích dẫn (`partially_confirmed`):**
     - Ở trạng thái hiện tại trước khi sửa, **149/149** mục trong `src/bibliography/references.bib` đều đang được trích dẫn (301 lượt gọi `\cite`/`\textcite`, không có `\nocite`). Người phản biện có thể cảm giác có mục thừa do nhảy số thứ tự từ `sorting=nyt`.
     - **Tuy nhiên**, sau khi áp dụng `C27` (xóa `src/sections/02_background.tex:L292` về việc nhóm chỉ đọc được phần tóm tắt), khóa **`alharith2026conceptbased`** (`src/bibliography/references.bib:L33-L42`) sẽ trở thành **không còn được trích dẫn** và **bắt buộc phải xóa** khỏi `references.bib`.
     - **Bổ sung mới:** Các bài khảo sát XAI thêm vào ở `C04` (`arrieta2020explainable`, `guidotti2018survey`) sẽ được trích dẫn trực tiếp ở `01_introduction.tex:L28`.
     - **Kiểm định cuối Wave 4:** Chạy script đối chiếu tự động 100% khóa trong `references.bib` so với `temp/report.bcf` sau khi hoàn tất mọi Wave 1–3, đảm bảo **0 khóa thừa**, rồi biên dịch sạch qua Biber (`.\config\build.ps1 -Target report`).

---

### `C25` — Phát biểu lại đầy đủ mệnh đề/định lý trước mỗi phần chứng minh ở Phụ lục A.2 *(Phụ lục — Trang 68)*
- **Tệp & dòng ảnh hưởng:** `src/backmatter/appendix.tex:L50-L135` (`\section{Chứng minh các kết quả lý thuyết}`) và `src/preamble.tex:L199-L206`.
- **Giải pháp kỹ thuật LaTeX sạch nhất (bảo toàn đúng số hiệu gốc ở Chương 3–4):**
  - Thêm môi trường nhẹ `\newenvironment{restated}[1]{\par\medskip\noindent\textbf{#1.}\itshape}{\par\medskip}` vào `src/preamble.tex` (hoặc nạp `thmtools` + `restatable`). Dùng môi trường `restated` nhận tham số tiêu đề kèm `\ref{...}` (ví dụ `\begin{restated}{Mệnh đề~\ref{prop:near_orthogonal} (Số hướng gần trực giao)}`) giúp tránh rủi ro tương thích `thmtools` với `babel[vietnamese]`/`cleveref`, đồng thời hiển thị chính xác đúng số hiệu gốc mà không làm nhảy bộ đếm Phụ lục.
- **Nội dung phát biểu lại chính xác cho cả 4 kết quả (đặt ngay trước mỗi `\begin{proof}`):**
  1. **Trước `appendix.tex:L55` (từ `03_basic_knowledge.tex:L145-L148`):**
     > **Mệnh đề~\ref{prop:near_orthogonal} (Số hướng gần trực giao).** *Với mọi $0 < \varepsilon < 1$ và mọi số nguyên $N \le \exp(\varepsilon^{2} p / 4)$, tồn tại $N$ vector đơn vị trong $\R^{p}$ sao cho $\abs{\inner{\vect{v}_i}{\vect{v}_j}} \le \varepsilon$ với mọi $i \ne j$.*
  2. **Trước `appendix.tex:L65` (từ `03_basic_knowledge.tex:L205-L215`):**
     > **Mệnh đề~\ref{prop:wasserstein_bound} (Sai số tái tạo, khoảng cách phân phối và đầu ra).** *Nếu nhánh suy luận vô hướng $g$ liên tục Lipschitz với hằng số $L_g$ theo chuẩn $\ell_2$ thì $\abs{\frac{1}{n}\sum_{i=1}^{n} g(\vect{a}_i) - \frac{1}{n}\sum_{i=1}^{n} g(\hat{\vect{a}}_i)} \le L_g\,\set{W}_1(\mu_a, \mu_u) \le \frac{L_g}{n}\sum_{i=1}^{n}\norm[2]{\vect{a}_i - \hat{\vect{a}}_i}$. Dấu bằng ở bất đẳng thức thứ hai xảy ra khi mỗi $\hat{\vect{a}}_i$ là điểm gần $\vect{a}_i$ nhất trong một tập cố định chứa mọi điểm tái tạo.*
  3. **Trước `appendix.tex:L80` (từ `04_concept_importance.tex:L278-L287`):**
     > **Định lý~\ref{thm:linear_optimality} (Tính tối ưu tại tầng kề cuối).** *Giả sử $g_{\mat{V}}$ có dạng \cref{eq:additive_head} và điểm cơ sở bằng không. (i) Nếu $\vect{\varphi}$ bảo toàn thứ tự đóng góp theo nghĩa $w_i > w_j \Rightarrow \varphi_i(\vect{u}) > \varphi_j(\vect{u})$ với mọi $i, j$, thì thứ tự theo $\vect{\varphi}$ đạt C-Insertion lớn nhất và C-Deletion nhỏ nhất trong mọi thứ tự khái niệm. (ii) Nếu cả $\vect{\varphi}(\vect{u})$ và $\vect{w}$ đều có ít nhất hai tọa độ khác nhau, thì với mọi $1 \le m \le k - 1$, $\mu\mathrm{F}_m(\vect{\varphi})$ bằng hệ số tương quan Pearson giữa hai vector $\vect{\varphi}(\vect{u})$ và $\vect{w}$; do đó $\mu\mathrm{F}_m(\vect{\varphi}) = 1$ khi và chỉ khi $\varphi_i(\vect{u}) = \alpha w_i + \beta_0$ với $\alpha > 0$ và $\beta_0$ không phụ thuộc $i$. Gradient $\times$ Input, Integrated Gradients, Occlusion, Shapley và RISE thỏa mãn cả hai điều kiện.*
  4. **Trước `appendix.tex:L108` (từ `04_concept_importance.tex:L350-L363`):**
     > **Mệnh đề~\ref{prop:smooth_bound} (Cận sai lệch khi nhánh suy luận trơn).** *Giả sử $g_{\mat{V}}$ có đạo hàm liên tục Lipschitz với hằng số $\beta$ trên hình hộp chứa mọi vector $\vect{u}_{\setminus S}$, và điểm cơ sở bằng không. Ký hiệu $\varphi^{\mathrm{GI}}_i = u_i\,\partial_i g_{\mat{V}}(\vect{u})$, còn $\varphi^{\mathrm{OC}}_i$ và $\varphi^{\mathrm{IG}}_i$ là điểm theo Occlusion và Integrated Gradients. Khi đó: (a) $\abs{\varphi^{\mathrm{OC}}_i - \varphi^{\mathrm{GI}}_i} \le \frac{\beta}{2} u_i^{2}$ và $\abs{\varphi^{\mathrm{IG}}_i - \varphi^{\mathrm{GI}}_i} \le \frac{\beta}{2}\abs{u_i}\,\norm[2]{\vect{u}}$ với mọi $i$; (b) Nếu $S_r$ gồm $r$ khái niệm có $\varphi^{\mathrm{GI}}_i$ lớn nhất thì $g_{\mat{V}}(\vect{u}_{\setminus S_r}) - \min_{\abs{S}=r} g_{\mat{V}}(\vect{u}_{\setminus S}) \le \beta \norm[2]{\vect{u}}^{2}$.*

---

### `C26` — Bổ sung đồ thị tư duy (mindmap) hệ thống hóa các chủ đề và trích dẫn khảo sát *(Hình minh họa — Trang 69)*
- **Tệp & dòng ảnh hưởng:** `src/backmatter/appendix.tex:L1-L2` và `L137-L159` (kết hợp chặt với `C27`).
- **Tương tác cốt lõi với `C27`:** Toàn bộ Mục A.3 hiện tại (`Quy trình khảo sát tài liệu`) là văn bản tự thuật quy trình làm việc của nhóm tác giả (bị loại bỏ bởi `C27`). Do đó, giải pháp tối ưu là:
  - Đổi tiêu đề Phụ lục A (`L1`) thành **`\chapter{Chi tiết toán học, chứng minh và bản đồ tổng quan khảo sát}`**.
  - Đổi Mục A.3 (`L137`) thành **`\section{Bản đồ tư duy hệ thống hóa chủ đề và tài liệu khảo sát}`** (`\label{app:survey_mindmap}`, thay thế nội dung tự thuật `L140-L159`).
  - Đặt **Đồ thị tư duy vector TikZ** (`fig:survey_mindmap`, bố cục trang ngang `pdflscape` hoặc cây phân cấp toàn trang khổ A4 rõ nét) liên kết nút trung tâm (*Giải thích dựa trên khái niệm trong nhận dạng mẫu*) với 5 nhánh lớn tương ứng mạch các chương:
    1. **Động lực & Giới hạn mức đầu vào (Ch. 1):** Đường tắt~\cite{geirhos2020shortcut,zech2018variable}, giới hạn *saliency map*~\cite{adebayo2018sanity,colin2022cannot,lapuschkin2019unmasking}.
    2. **Phân loại tiền 2023 (Ch. 2):** Có giám sát (Network Dissection, Net2Vec, TCAV, CAR), Không giám sát (ACE, ConceptSHAP, ICE, CRAFT, CDISCO, MCD), Nội tại (CBM, ProtoPNet, SENN, rò rỉ khái niệm).
    3. **Khung học từ điển & Tiêu chí trích xuất (Ch. 3):** Phân rã $f=g\circ h$~\cite{fel2023holistic}, 4 họ ràng buộc (K-Means, PCA, NMF, SAE), 5 thước đo & hình học tầng sâu (*neural collapse*).
    4. **Độ quan trọng khái niệm & Đánh giá thực nghiệm (Ch. 4–5):** 3 họ toán tử, định lý tối ưu tầng kề cuối, cận phi tuyến, thước đo C-Del/C-Ins/$\mu$F/SURF, Prevalence–Reliability & phân cụm chiến lược.
    5. **Phát triển sau 2023 & Thách thức mở (Ch. 6):** SAE quá hoàn chỉnh (Gated/TopK/JumpReLU/Matryoshka/Archetypal), ViT & CLIP (USAE, CLIP-Dissect, SpLiCE), can thiệp & mạch (VCC, SHIFT, LEACE, AxBench), ứng dụng thực tế & 4 thách thức mở.

---

### `C27` — Loại bỏ toàn bộ nội dung tự thuật phương pháp xử lý và lịch sử hoạt động của người viết *(Quy tắc toàn cục — Trang 70 & toàn bài)*
- **Tệp & dòng ảnh hưởng (rà soát toàn bộ `src/`):**
  1. **Nhóm bắt buộc xóa/viết lại hoàn toàn:**
     - `src/backmatter/appendix.tex:L137-L159` (**neo chính `L158-L159`**): Xóa toàn bộ mô tả quy trình tổng quan tường thuật vs PRISMA, 4 bước tìm từ khóa của nhóm, ngày truy vấn OpenAlex `16/12/2026`, câu *«Báo cáo không huấn luyện mô hình... Các phép tính do nhóm tự thực hiện...»*. Tái định mục đích Mục A.3 để chứa bản đồ tư duy `C26`.
     - `src/sections/07_conclusion.tex:L49-L55` (Mục 7.3 *Giới hạn của báo cáo*): Xóa `L53-L54` (*«báo cáo không thực hiện thực nghiệm mới»*, *«tài liệu được chọn theo mức độ liên quan...»*, tham chiếu `app:survey_reproducibility`). Chuyển ý khoa học thuần túy ở `L55` (nhiều bằng chứng phản biện SAE hiện đến từ LLM, cần kiểm chứng thêm trên dữ liệu ảnh) sang kết đoạn của Chương 7.
     - `src/sections/02_background.tex:L109`: Xóa câu tự thuật *«...và chúng tôi không tìm thấy nghiên cứu nào...»* (trùng `C12`).
     - `src/sections/02_background.tex:L289`: Xóa cụm tự thuật cá nhân *«bản tiền công bố mà chúng tôi đọc»* $\rightarrow$ viết khách quan: *«...tổng quan của \textcite{poeta2026conceptbased} bao quát các công trình tới giữa năm 2023, trước làn sóng nghiên cứu SAE trên mô hình thị giác.»*
     - `src/sections/02_background.tex:L292`: Xóa hoàn toàn câu kể chuyện truy cập paywall (*«Một tổng quan mới hơn của \textcite{alharith2026conceptbased}... nhưng chúng tôi chỉ tiếp cận được phần tóm tắt nên không đưa vào so sánh này.»*) và **xóa khóa mồ côi `alharith2026conceptbased`** trong `references.bib:L33-L42` (theo `C24`).
  2. **Nhóm trung bình / ranh giới (chỉnh sang văn phong học thuật khách quan):**
     - `src/sections/06_research_dev_and_challenges.tex:L13-L14`: Rút gọn câu kể ngày truy vấn (`truy vấn ngày 16/12/2026`) thành chú giải nguồn dữ liệu trung lập cho biểu đồ (ví dụ: *«Số liệu thống kê từ cơ sở dữ liệu OpenAlex theo nhóm từ khóa chuyên ngành trên cả mô hình ngôn ngữ lẫn thị giác máy tính (dữ liệu năm 2026 chưa đầy đủ).»*).
     - `src/sections/03_basic_knowledge.tex:L167`: Bỏ cụm tự quy chiếu *«nên các công thức dưới đây là cách hình thức hóa của báo cáo»* $\rightarrow$ viết trung lập: *«Dưới đây là dạng hình thức hóa toán học của năm tiêu chí này dựa trên mô tả trong \textcite{fel2023holistic}.»*
     - `src/sections/01_introduction.tex:L134-L147`: Lược bỏ giọng tự thuật quy trình, chỉ giữ câu hỏi nghiên cứu và đóng góp khoa học/cấu trúc súc tích (xác nhận mức cắt ở Câu hỏi mở Q4).

---

## 2. Kế hoạch sản xuất chuyên biệt cho toàn bộ 12 hình minh họa (+1 hình TCAV tùy chọn)

> **Nguyên tắc ưu tiên mới (đã cập nhật theo chỉ đạo người dùng):**
> - **Ưu tiên số 1 — Trích xuất hình gốc từ bài báo tài liệu tham khảo (`Loại C`):** Tìm và tải bản PDF chính thức (NeurIPS/CVPR/ICLR/ICML/arXiv/Open Access) của các bài báo đã có trong `src/bibliography/references.bib`, trích xuất hình gốc độ phân giải cao ($\ge 300\text{ DPI}$ hoặc cắt vector PDF sạch) lưu vào `assets/figures/<key>_fig<n>.png/.pdf`, trình bày bằng `\includegraphics` (hoặc ghép nhiều tiểu hình bằng `subcaption`) kèm chú thích ghi nguồn rõ ràng: *(Nguồn: \textcite{...})*.
> - **Ngoại lệ tự vẽ Vector TikZ (`Loại A`):** Chỉ áp dụng cho **`C26`** (đồ thị tư duy tổng hợp 5 chương và các khóa `\cite{...}` riêng của chính báo cáo này, không tồn tại sẵn ở một bài báo đơn lẻ) và làm phương án dự phòng có ghi chú rõ ràng nếu một bài báo tham khảo bị khóa paywall không có bản tiền công bố công khai.
> - **Kỷ luật xác thực (Hard Rule 4):** Tuyệt đối không bịa đặt số liệu hay ảnh giả; mọi hình trích xuất phải kiểm tra trực quan rõ nét, không vỡ chữ khi đặt vào khung báo cáo A4.

| Mã | Vị trí chèn (`.tex`) | Nhãn LaTeX đề xuất | Nguồn bài báo tham khảo ưu tiên (trích hình gốc) | Phương án dự phòng (nếu paywall/thiếu ảnh) |
| :---: | :--- | :--- | :--- | :--- |
| **`C05a`** | `01_introduction.tex` (Mục 1.2.1–1.2.2) | `fig:saliency_reliability_utility` | Ghép tiểu hình gốc từ **`adebayo2018sanity`** (NeurIPS 2018, hình *cascading randomization sanity check*) & **`kim2022hive`** (ECCV 2022, kết quả HIVE) / **`colin2022cannot`** (NeurIPS 2022). | Biểu đồ PGFPlots dùng đúng số liệu đã trích dẫn trong Mục 1.2.2. |
| **`C05b`** *(Ưu tiên)* | `01_introduction.tex` (Mục 1.2.3) | `fig:where_vs_what_ambiguity` | Trích hình gốc từ **`lapuschkin2019unmasking`** (Nature Communications 2019, CC-BY — phát hiện *Clever Hans* trên PASCAL VOC qua LRP/SpRAy) kết hợp hình đối chiếu *where vs. what* từ **`kim2018interpretability`** / **`fel2023craft`**. | Sơ đồ vector TikZ minh họa nhập nhằng *where* vs *what*. |
| **`C10`** | `02_background.tex` (Mục 2.1.1) | `fig:neuron_to_direction` | Ghép tiểu hình gốc từ **`bau2017network`** (CVPR 2017, Network Dissection — đơn vị nơ-ron đơn lẻ căn chỉnh trục) & **`fong2018net2vec`** (ECCV 2018, tổ hợp tuyến tính nhiều bộ lọc) hoặc **`kim2018interpretability`**. | Sơ đồ vector TikZ 2 tiểu hình trục nơ-ron vs hướng $\vect{v}_C$. |
| **`C11`** *(Tùy chọn)* | `02_background.tex` (Mục 2.1.1 — TCAV) | `fig:tcav_pipeline` | Trích trực tiếp **Figure 1** từ **`kim2018interpretability`** (ICML 2018, arXiv:1711.11279) — sơ đồ luồng đầy đủ CAV & TCAV. | Sơ đồ luồng TikZ 4 bước (song hành cùng công thức 4 bước trong văn bản). |
| **`C13`** | `02_background.tex` (Mục 2.2.2) | `fig:nmf_ice_pipeline` | Trích trực tiếp **Figure 1 / Figure 2** từ **`zhang2021invertible`** (AAAI 2021, arXiv:2006.15417 — ICE áp dụng NMF lên bản đồ đặc trưng trước GAP để định vị và tái tạo ngược). | Sơ đồ vector TikZ phân rã tensor trước GAP của ICE. |
| **`C14`** | `02_background.tex` (Mục 2.4.2) | `fig:concept_leakage_perception` | Ghép 2 hình gốc: hình *concept leakage* từ **`havasi2022addressing`** (NeurIPS 2022) / **`mahinpei2021promises`** và **Figure 1** từ **`hoffmann2021this`** (sai lệch nhận thức nguyên mẫu ProtoPNet dưới nhiễu đối kháng). | Sơ đồ vector TikZ minh họa cơ chế rò rỉ CBM & sai lệch ProtoPNet. |
| **`C16`** | `03_basic_knowledge.tex` (Mục 3.1) | `fig:latent_space_decomposition` | Trích hình gốc minh họa phân rã không gian miền ẩn $f = g \circ h$, $\mat{A} \approx \mat{U}\mat{V}\T$ từ **`fel2023craft`** (CVPR 2023, arXiv:2211.10154, Figure 2) hoặc **`fel2023holistic`** (NeurIPS 2023). | Vẽ lại bằng vector TikZ phỏng theo `fel2023holistic` có ghi nguồn. |
| **`C17`** | `03_basic_knowledge.tex` (Mục 3.2.2) | `fig:pca_kmeans_nmf_comparison` | **Trích trực tiếp Figure 2 (trang 5) từ PDF NeurIPS 2023 của `fel2023holistic`** (đã có sẵn bản gốc: so sánh trực quan K-Means, PCA, NMF và Sparse Autoencoder trên lớp *rabbit* ResNet-50). | Giữ Figure 2 của Fel et al. làm hình chính; không cần tự vẽ thêm. |
| **`C18`** | `03_basic_knowledge.tex` (Mục 3.4) | `fig:fel2023_layer_ablation` | **Trích trực tiếp Figure 3 (trang 6) từ PDF NeurIPS 2023 của `fel2023holistic`** (đã có sẵn bản gốc: *Concept extraction metrics across layers* B2–B5 trên ResNet-50 cho PCA, NMF, K-Means). | Không tự bịa số liệu (Hard Rule 4); dùng nguyên bản Figure 3. |
| **`C19`** | `05_benchmark_solution.tex` (Mục 5.3) | `fig:prevalence_reliability_decomp` | **Trích trực tiếp Figure 5 (trang 9) từ PDF NeurIPS 2023 của `fel2023holistic`** (đã có sẵn bản gốc: phân rã *Global Importance* thành *Reliability* và *Prevalence* trên lớp *Espresso* ResNet-50). | Sơ đồ TikZ bổ trợ công thức $\mathrm{Acc}_c = \sum_j P_c(j)R_c(j)$ nếu cần. |
| **`C20`** | `05_benchmark_solution.tex` (Mục 5.4.1) | `fig:strategy_umap_clustering` | **Trích trực tiếp Figure 6 (trang 10)** (và/hoặc Figure 1 trang 2) từ PDF NeurIPS 2023 của **`fel2023holistic`** (*Strategic cluster graph* lớp *lemon* + truy vết dương tính giả quả cam / mái nhà thờ). | Không cần tự vẽ; bản gốc NeurIPS 2023 đã có sẵn độ phân giải cao. |
| **`C21`** | `06_research_dev_and_challenges.tex` (Mục 6.1.2) | `fig:clip_based_methods` | Ghép tiểu hình kiến trúc gốc từ **`oikarinen2023clipdissect`** (ICLR 2023, CLIP-Dissect Figure 1) và **`bhalla2024interpreting`** (NeurIPS 2024, SpLiCE Figure 1) / **`zaigrajew2025interpreting`** (SAE trên CLIP). | Sơ đồ kiến trúc TikZ so sánh 3 cơ chế CLIP-based. |
| **`C22`** | `06_research_dev_and_challenges.tex` (Mục 6.1.4) | `fig:real_world_applications_survey` | Ghép lưới hình ứng dụng thực tế gốc từ **`dasdelen2025cytosae`** (tế bào máu), **`nakka2025mammosae`** (nhũ ảnh), **`obadic2024contrastive`** (TCAV viễn thám) và **`kenny2026explainable`** (CW-Net xe tự hành). | Bỏ ô nào bị paywall không có bản mở và thay bằng bài Open Access tương đương đã trích dẫn trong Mục 6.1.4. |
| **`C26`** | `appendix.tex` (Mục A.3 mới) | `fig:survey_mindmap` | **Tự vẽ Vector TikZ (ngoại lệ duy nhất):** Đồ thị tư duy tổng hợp 5 trụ cột chủ đề toàn báo cáo gắn trực tiếp mã `\cite{...}` (không tồn tại trong một bài báo đơn lẻ). | — |

---

## 3. Đồng bộ hệ thống quy tắc chung của dự án (`documents/`)

Ba nhận xét toàn cục (`C01`, `C02`, `C27`) trực tiếp điều chỉnh các quy ước hiện hành trong `documents/`. Để mọi tác giả và tác nhân AI về sau không vô tình viết ngược lại yêu cầu phản biện, cần đồng bộ các tệp sau trong Wave 1:

1. **`documents/refs/writing-style.md`:**
   - **Mục 1 (`L8-L11` — Thuật ngữ chuyên ngành, đồng bộ `C01`):** Sửa quy định từ *«dịch tất cả khái niệm sang tiếng Việt kèm tiếng Anh trong ngoặc»* (bỏ ví dụ *Trí tuệ nhân tạo có thể giải thích được*, *Bộ tự mã hóa thưa*) sang quy tắc mới: **Ưu tiên tên gọi ngắn gọn, đúng thuật ngữ chuyên ngành; nếu không có tên tiếng Việt chuẩn và súc tích tương đương thì giữ nguyên thuật ngữ/viết tắt tiếng Anh gốc (chỉ giải nghĩa đầy đủ 1 lần ở lần đầu hoặc trong Danh mục chữ viết tắt, không dịch tường thuật dài dòng và không lặp lại giải nghĩa ở các chương sau).**
   - **Mục 2 (`L22` — Văn phong học thuật, đồng bộ `C27`):** Bổ sung quy tắc cấm viết văn tự thuật về quy trình làm việc nội bộ, lịch sử tìm kiếm/đọc bài hay giới hạn thao tác của nhóm tác giả (*«chúng tôi đọc bản tiền công bố»*, *«nhóm không huấn luyện mô hình»*, *«chúng tôi không tìm thấy»*). Báo cáo chỉ tập trung trình bày tri thức khoa học khách quan xoay quanh chủ đề nghiên cứu.
   - **Mục 3 (`L31` — Mở đầu chương, đồng bộ `C02`):** Đổi quy định *«Open each chapter/major section with 2–3 sentences stating its objective and roadmap»* thành **Không viết đoạn mô tả cấu trúc chương (*chapter description*) sau `\chapter{...}`**; đi thẳng vào `\section{...}` đầu tiên (và tránh các câu mở đầu cấp mục chỉ thuần túy liệt kê bố cục *«Phần đầu... phần sau...»*).
2. **`documents/refs/notation-and-glossary.md`:**
   - **Mục 3 (`L51-L84` — Bảng chữ viết tắt & thuật ngữ song ngữ, đồng bộ `C01`):** Cập nhật toàn bộ 30 dòng để loại bỏ các cách dịch tường thuật máy móc, đồng bộ 1-1 với `src/frontmatter/nomenclature.tex` và bổ sung cột/nhóm phân biệt rõ thuật ngữ giữ tiếng Anh vs. thuật ngữ tiếng Việt chuẩn.
3. **`documents/workflow/literature-survey-guide.md`:**
   - Bổ sung ghi chú ở Mục 5 (`Stage 3`): Nhật ký truy vấn cơ sở dữ liệu, số đếm PRISMA và quá trình sàng lọc tài liệu của nhóm được lưu nội bộ trong `assets/data/` hoặc thư mục làm việc để tái lập nội bộ, **không đưa vào nội dung báo cáo `src/` dưới dạng tự thuật lịch sử làm việc của tác giả** (tránh mâu thuẫn với `C27`).
4. *(Lưu ý về `AGENTS.md`)*: Quy tắc cứng số 7 trong `AGENTS.md` tham chiếu trực tiếp sang `documents/refs/writing-style.md`, nên khi cập nhật `documents/refs/writing-style.md`, hệ thống quy tắc vẫn hoàn toàn nhất quán mà không cần sửa `AGENTS.md` (trừ khi người dùng muốn bổ sung tóm tắt quy tắc mới vào `AGENTS.md`).

---

## 4. Lộ trình thực thi theo đợt (*Execution Waves*)

| Đợt | Trọng tâm & Mã nhận xét | Công việc cụ thể | Tiêu chí hoàn thành (*Definition of Done*) |
| :---: | :--- | :--- | :--- |
| **Wave 1** | **Quy tắc toàn cục & Khung cấu trúc**<br>`C01`, `C02`, `C15`, `C23`, `C27` | 1. Cập nhật `documents/refs/writing-style.md`, `notation-and-glossary.md`, `literature-survey-guide.md`.<br>2. Xóa toàn bộ 8 đoạn *chapter description* (`C02`), bảo toàn `fig:concept_timeline` (Ch. 2) và di chuyển quy ước bảng (Ch. 5).<br>3. Đổi tên Chương 3 (`C15`) & xử lý Mục 3.5 theo quyết định Q2.<br>4. Rút gọn Chương 7 (`C23`) & đồng bộ `abstract.tex`, `01_introduction.tex`.<br>5. Cắt bỏ toàn bộ meta-text tự thuật (`C27`) và chuẩn hóa thuật ngữ (`C01`) xuyên suốt `src/` + `nomenclature.tex`. | Biên dịch thử sạch lỗi; không còn *chapter description*, không còn meta-text tự thuật, thuật ngữ thống nhất 100% theo bảng chuẩn đã duyệt. |
| **Wave 2** | **Nội dung học thuật, Trích dẫn & Phụ lục chứng minh**<br>`C03`, `C04`, `C06`, `C07`, `C08`, `C09`, `C11`, `C12`, `C25` | 1. Mở rộng Mục 1.1 (`C03`).<br>2. Xác thực DOI Crossref cho khảo sát XAI (`arrieta2020explainable`, `guidotti2018survey`), bổ sung vào `references.bib` và cập nhật Mục 1.2 (`C04`).<br>3. Làm rõ 16 vị trí «người tham gia» (`C06`); thêm bối cảnh bài toán cho Lapuschkin et al. và các công trình phê bình (`C07`).<br>4. Viết lại RQ4 đồng bộ Ch. 1 & Ch. 7 (`C08`).<br>5. Viết lại chi tiết Network Dissection (`C09`), luồng tính toán TCAV (`C11`), xóa `L109` (`C12`).<br>6. Thêm môi trường `restated` vào `preamble.tex` và phát biểu lại 4 định lý/mệnh đề tại Phụ lục A.2 (`C25`). | Mọi nhận định có trích dẫn xác thực; không còn câu tối nghĩa; 4 chứng minh ở Phụ lục A.2 hiển thị đúng phát biểu và số hiệu gốc ở Ch. 3–4. |
| **Wave 3** | **Trích xuất 12 (+1) hình từ bài báo gốc & dựng Mindmap**<br>`C05`, `C10`, `C11*`, `C13`, `C14`, `C16`, `C17`, `C18`, `C19`, `C20`, `C21`, `C22`, `C26` | 1. Trích xuất trực tiếp 4 hình sẵn có từ PDF NeurIPS 2023 `fel2023holistic` (`C17` Fig.2, `C18` Fig.3, `C19` Fig.5, `C20` Fig.6) vào `assets/figures/`.<br>2. Tải PDF chính thức (arXiv/CVPR/ICML/ICLR/AAAI/Nature Comm.) và cắt trích độ phân giải cao kèm ghi nguồn cho `C05`, `C10`, `C11`, `C13`, `C14`, `C16`, `C21`, `C22` vào `assets/figures/` (chỉ dùng TikZ dự phòng nếu một nguồn bị khóa paywall).<br>3. Dựng đồ thị tư duy Vector TikZ `C26` tại Phụ lục A.3 mới (sau khi cấu trúc và khóa trích dẫn đã ổn định).<br>4. Gắn `\cref{fig:...}` và chú thích tiếng Việt ghi nguồn đầy đủ cho từng hình. | Toàn bộ 12 (+1) hình sắc nét ($\ge 300\text{ DPI}$ hoặc vector), không tràn lề, ghi rõ nguồn `\textcite{...}`, thống nhất thuật ngữ `C01`, 0 số liệu bịa đặt. |
| **Wave 4** | **Chuẩn hóa BibLaTeX, Kiểm định cuối & Đóng Review**<br>`C24` + QA tổng thể | 1. Đổi `sorting=none` ở `src/preamble.tex:L144`.<br>2. Chạy kiểm toán tự động đối chiếu `references.bib` với `temp/report.bcf`, xóa `alharith2026conceptbased` và mọi khóa thừa (nếu có).<br>3. Biên dịch sạch qua `.\config\build.ps1 -Target report` (kèm `-Lint`), kiểm tra 0 lỗi LaTeX, 0 undefined ref/cite, kiểm tra trực quan từng trang `pdf/report.pdf` (đặc biệt số trích dẫn bắt đầu từ `[1]`, danh mục hình/bảng, phụ lục).<br>4. Đánh dấu `resolved` cho 27 thread trong `review-ui` (nếu được duyệt ở Q6). | `pdf/report.pdf` sạch tuyệt đối, thứ tự trích dẫn đúng 100% theo lần xuất hiện đầu, 0 tài liệu tham khảo thừa. |

---

## 5. Các quyết định mở cần người dùng phê duyệt trước khi thực thi

Để quá trình triển khai diễn ra chính xác ngay từ đầu mà không phải sửa đi sửa lại, xin người dùng xác nhận **6 quyết định** sau:

1. **Q1 — Danh mục chuẩn hóa thuật ngữ (`C01`):**
   - Người dùng có đồng ý áp dụng nguyên tắc: **giữ tiếng Anh/viết tắt quốc tế** cho các thuật ngữ chuyên ngành không có tên tiếng Việt ngắn gọn (`XAI`, `SAE`, `TCAV`, `CAV`, `CBM`, `ViT`, `CLIP`, `LRP`, `SpRAy`, `RISE`, `UMAP`, `VCC`, `SURF`, `mAP`, `mIoU`, `AUC`, `NMSE`, `saliency map`, `Gradient × Input`, `Integrated Gradients`, `Occlusion`, `shortcut`, `superposition`, `polysemanticity`, `neural collapse`, `concept leakage`, `feature splitting`, `feature absorption`, `dead atoms`, `post-hoc`/`ante-hoc`, `cosine`), và **giữ tiếng Việt chuẩn** cho các thuật ngữ phổ thông ngắn gọn (*nhận dạng mẫu*, *học từ điển*, *phân cụm*, *độ thưa*, *độ trung thực*, *độ ổn định*, *độ đầy đủ*, *độ phổ biến*, *độ tin cậy*, *dịch chuyển phân phối*, *tương quan giả*)?
   - Có thuật ngữ nào cụ thể người dùng muốn chuyển nhóm (ví dụ: muốn giữ tiếng Việt cho *bản đồ saliency* hay *tích phân đạo hàm* hay *hậu kiểm*) không?
2. **Q2 — Vị trí Mục 3.5 sau khi đổi tên Chương 3 thành «Trích xuất khái niệm» (`C15`):**
   - **Phương án A (Khuyến nghị):** Chuyển Mục 3.5 (*Cơ sở phân tích độ nhạy* — tích phân đường dẫn & Sobol–Hoeffding) sang **Chương 4** (*Ước lượng độ quan trọng khái niệm và các đảm bảo lý thuyết*) để Chương 3 thuần túy về Trích xuất khái niệm.
   - **Phương án B:** Giữ nguyên Mục 3.5 ở cuối Chương 3 làm mục cầu nối sang Chương 4.
3. **Q3 — Chính sách hình ảnh (ĐÃ CHỐT THEO CHỈ ĐẠO NGƯỜI DÙNG):**
   - **Đã chốt:** Ưu tiên tìm và trích xuất **hình gốc trực tiếp từ các bài báo reference** (NeurIPS/CVPR/ICML/ICLR/AAAI/arXiv/Open Access) vào `assets/figures/` kèm chú thích ghi nguồn đầy đủ cho toàn bộ `C05`, `C10`, `C11`, `C13`, `C14`, `C16`, `C17`, `C18`, `C19`, `C20`, `C21`, `C22`.
   - Chỉ tự vẽ Vector TikZ cho **`C26`** (đồ thị tư duy tổng hợp 5 chương của chính báo cáo này) hoặc làm phương án dự phòng nếu nguồn gốc bị khóa paywall.
4. **Q4 — Phạm vi tinh gọn câu mở đầu cấp Mục (`C02`) và Mục 1.5 (`C27`):**
   - Ngoài việc xóa chắc chắn 8 đoạn *chapter description*, người dùng có muốn xóa luôn **10 câu mở đầu cấp Mục** dạng *«Mục này trình bày... Phần đầu... phần sau...»* không? *(Khuyến nghị: Có, để văn phong gọn và đi thẳng vào kỹ thuật.)*
   - Với Mục 1.5 (`01_introduction.tex:L134-L147` — Đóng góp và danh sách bố cục các chương), người dùng muốn **giữ ngắn gọn phần Câu hỏi nghiên cứu + Đóng góp chính** (bỏ danh sách gạch đầu dòng liệt kê lại tên từng chương để đồng bộ tinh thần `C02`), hay giữ cả danh sách bố cục các chương?
5. **Q5 — Bố cục hình cho `C05` và `C11`:**
   - **`C05`:** Tách thành **2 hình** gồm `fig:saliency_reliability_utility` (gộp 1.2.1 & 1.2.2) và một **hình lớn riêng cho 1.2.3** (`fig:where_vs_what_ambiguity`, ưu tiên đúng theo nhấn mạnh *«nhất là 1.2.3»*) — hay gộp cả 3 vào 1 hình chung? *(Khuyến nghị: 2 hình để 1.2.3 thật nổi bật.)*
   - **`C11` (TCAV):** Kết hợp **cả khai triển luồng toán học 4 bước lẫn 1 sơ đồ TikZ gọn** (khuyến nghị), hay chỉ khai triển công thức?
6. **Q6 — Quyền cập nhật tài liệu quy tắc & trạng thái `review-ui`:**
   - Xác nhận cho phép đồng bộ `documents/refs/writing-style.md`, `documents/refs/notation-and-glossary.md` và `documents/workflow/literature-survey-guide.md` trong Wave 1.
   - Xác nhận sau khi Wave 4 biên dịch hoàn tất `pdf/report.pdf`, hệ thống **có tự động đánh dấu `resolved`** cho 27 thread trong `review-ui/data/review.sqlite3` hay để người phản biện tự kiểm tra và đóng thủ công?
