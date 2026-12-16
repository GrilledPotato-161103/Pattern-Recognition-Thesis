# Scientific & Technological Report Project

A collaborative, modular LaTeX scientific and technological report workspace designed for multi-author and multi-agent synchronization.

## Project Structure

```text
.
├── AGENTS.md                   # Shared AI agent entrypoint & hard rules
├── .agents/skills.json         # Auto-discovers shared skills/ in Antigravity
├── .vscode/settings.json       # LaTeX Workshop config wired to config/latexmkrc
├── assets/                     # Visual & tabular assets
│   ├── data/                   # Raw/processed CSV/JSON data for plots & tables
│   ├── diagrams/               # Vector diagrams (PDF/SVG/TikZ)
│   ├── figures/                # Experimental plots & raster/vector figures
│   └── logos/                  # Institutional or project logos
├── config/                     # Compilation & linting configuration
│   ├── build.ps1               # Windows PowerShell build/watch/clean script
│   ├── build.sh                # Linux/macOS Bash build/watch/clean script
│   ├── chktexrc                # ChkTeX linting rules
│   └── latexmkrc               # Master latexmk configuration (aux -> temp/, out -> pdf/)
├── documents/                  # Shared workflow & content reference standards
│   ├── refs/                   # Writing style, notation, figures/tables, citations
│   │   ├── citations-guide.md
│   │   ├── figures-tables-guide.md
│   │   ├── notation-and-glossary.md
│   │   └── writing-style.md
│   └── workflow/               # Collaboration & survey execution workflows
│       ├── chapter-survey-blueprint.md
│       ├── literature-survey-guide.md
│       └── workflow.md
├── pdf/                        # Compiled PDF outputs (report.pdf, presentation.pdf)
├── presentation/               # Modular Beamer slide deck (40-minute talk)
│   ├── main.tex                # Beamer entry point
│   ├── preamble.tex            # Theme, palette, Vietnamese localization
│   └── slides/                 # Per-chapter slide modules (00..07)
├── skills/                     # Shared agent skills for synchronized tasks
│   ├── bib-and-citation-sync/
│   ├── latex-compile-and-verify/
│   ├── scientific-writing-style/
│   └── section-review-workflow/
├── src/                        # LaTeX sources
│   ├── main.tex                # Master entry point
│   ├── preamble.tex            # Engine-aware packages, layout, styling
│   ├── macros.tex              # Canonical math/technical macros
│   ├── bibliography/           # BibLaTeX database (references.bib)
│   ├── frontmatter/            # Title page, abstract, nomenclature
│   ├── sections/               # Numbered report chapters/sections
│   └── backmatter/             # Appendices
└── temp/                       # Intermediate compilation files (git-ignored)
```

## Quick Start

### Prerequisites

- **TeX Live** (2023+ recommended, with `latexmk`, `pdflatex`/`xelatex`/`lualatex`, `biber`, and `chktex`).

### Build Commands

**Windows (PowerShell):**
```powershell
# Compile report PDF (pdf/report.pdf) or presentation PDF (pdf/presentation.pdf)
.\config\build.ps1
.\config\build.ps1 -Target presentation
.\config\build.ps1 -Target all

# Compile with XeLaTeX or LuaLaTeX
.\config\build.ps1 -Engine xelatex
.\config\build.ps1 -Engine lualatex

# Continuous watch mode
.\config\build.ps1 -Watch

# Clean temporary build files (add -All to also remove pdf/report.pdf)
.\config\build.ps1 -Clean
.\config\build.ps1 -Clean -All

# Lint LaTeX sources with ChkTeX
.\config\build.ps1 -Lint
```

**Linux / macOS (Bash):**
```bash
# Compile PDF
./config/build.sh

# Compile with XeLaTeX or LuaLaTeX
./config/build.sh --engine xelatex

# Continuous watch mode
./config/build.sh --watch

# Clean temp/ (or --clean-all to also remove pdf/report.pdf)
./config/build.sh --clean

# Lint LaTeX sources
./config/build.sh --lint
```

**Direct `latexmk` invocation:**
```bash
latexmk -r config/latexmkrc src/main.tex
```

## Synchronized Collaboration & AI Agents

All collaborators and AI assistants share the same rulebook:
- Read [`AGENTS.md`](./AGENTS.md) for top-level rules.
- Follow [`documents/workflow/workflow.md`](./documents/workflow/workflow.md) for branching, section ownership, and review handoffs.
- Follow [`documents/workflow/literature-survey-guide.md`](./documents/workflow/literature-survey-guide.md) for kickstarting literature surveys.
- Follow [`documents/workflow/chapter-survey-blueprint.md`](./documents/workflow/chapter-survey-blueprint.md) for the 7-chapter structure and per-chapter survey directives.
- Follow [`documents/refs/writing-style.md`](./documents/refs/writing-style.md) (mandatory Vietnamese report prose) and [`documents/refs/notation-and-glossary.md`](./documents/refs/notation-and-glossary.md) for unified technical prose and symbols.
- Skills in [`skills/`](./skills/) are registered in [`.agents/skills.json`](./.agents/skills.json) and can be invoked across sessions to maintain identical compilation, citation, and review quality.
