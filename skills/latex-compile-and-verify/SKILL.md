---
name: latex-compile-and-verify
description: >-
  Compile the LaTeX report using config/latexmkrc so auxiliary files stay in
  temp/ and the compiled PDF lands in pdf/, then audit logs, ChkTeX warnings,
  and cross-references. Use whenever building, debugging compilation errors, or
  verifying edits to src/ or config/.
---

# LaTeX Compile and Verify

Use this procedure whenever building the report or verifying LaTeX edits. Never invoke `pdflatex` or `xelatex` directly inside `src/` or the repository root.

## Steps

1. **Run the standardized build script** from the repository root:
   - Windows (PowerShell):
     ```powershell
     .\config\build.ps1
     ```
     Optional flags: `-Engine xelatex`, `-Engine lualatex`, `-Clean`, `-Clean -All`, `-Lint`.
   - Linux / macOS (Bash):
     ```bash
     ./config/build.sh
     ```
     Optional flags: `--engine xelatex`, `--engine lualatex`, `--clean`, `--clean-all`, `--lint`.
   - Direct `latexmk` fallback:
     ```bash
     latexmk -r config/latexmkrc src/main.tex
     ```

2. **Inspect compilation logs** in `temp/report.log` (and `temp/report.blg` for Biber):
   - Check for fatal errors (`! ` lines).
   - Check for undefined references (`LaTeX Warning: Reference .* undefined`) or undefined citations (`Citation .* undefined`).
   - Check for severe box overflows (`Overfull \hbox` > 5pt) and missing graphics (`File .* not found`).
   - Check `temp/report.blg` for Biber errors or missing BibLaTeX fields.

3. **Run ChkTeX linting** on modified `.tex` files:
   - Windows: `.\config\build.ps1 -Lint`
   - Linux / macOS: `./config/build.sh --lint`

4. **Verify workspace cleanliness**:
   - Confirm `pdf/report.pdf` exists and has an updated timestamp.
   - Confirm intermediate files (`.aux`, `.log`, `.fls`, `.fdb_latexmk`, `.bbl`, `.bcf`, `.out`, `.toc`) exist only in `temp/`.
   - Confirm zero stray `.aux`, `.log`, or `.pdf` files were created inside `src/` or the repository root.

## Validation Criteria

A build passes verification only when:
- Exit code is `0`.
- `pdf/report.pdf` is generated and non-empty.
- Zero LaTeX errors, zero Biber errors, and zero undefined references/citations appear in `temp/report.log`.
