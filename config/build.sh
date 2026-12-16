#!/usr/bin/env bash
# ==============================================================================
# Build, watch, lint, or clean the collaborative LaTeX report or presentation.
# Routes intermediate compilation files to temp/ and compiled PDFs to pdf/.
# ==============================================================================
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "${SCRIPT_DIR}/.." && pwd)"

TARGET="report"
ENGINE="pdflatex"
JOBNAME=""
MODE="build"

usage() {
  cat <<'EOF'
Usage: ./config/build.sh [OPTIONS]

Options:
  --target <report|presentation|all>    Build target (default: report)
  --engine <pdflatex|xelatex|lualatex>  LaTeX engine (default: pdflatex)
  --jobname <name>                      Override output PDF base name
  --watch                               Continuous rebuild on file change
  --clean                               Clean intermediate files in temp/
  --clean-all                           Clean temp/ and compiled PDFs in pdf/
  --lint                                Run ChkTeX linter on target .tex files
  -h, --help                            Show this help message
EOF
}

while [[ $# -gt 0 ]]; do
  case "$1" in
    --target)
      TARGET="${2:?Missing value for --target}"
      shift 2
      ;;
    --engine)
      ENGINE="${2:?Missing value for --engine}"
      shift 2
      ;;
    --jobname)
      JOBNAME="${2:?Missing value for --jobname}"
      shift 2
      ;;
    --watch)
      MODE="watch"
      shift
      ;;
    --clean)
      MODE="clean"
      shift
      ;;
    --clean-all)
      MODE="clean-all"
      shift
      ;;
    --lint)
      MODE="lint"
      shift
      ;;
    -h|--help)
      usage
      exit 0
      ;;
    *)
      echo "Unknown option: $1" >&2
      usage
      exit 1
      ;;
  esac
done

cd "${REPO_ROOT}"

build_one() {
  local entry="$1"
  local job="$2"
  if [[ "${MODE}" == "watch" ]]; then
    LATEX_ENGINE="${ENGINE}" latexmk -r config/latexmkrc -jobname="${job}" -pvc "${entry}"
  else
    LATEX_ENGINE="${ENGINE}" latexmk -r config/latexmkrc -jobname="${job}" "${entry}"
    echo "Build succeeded: pdf/${job}.pdf"
  fi
}

case "${MODE}" in
  lint)
    if ! command -v chktex >/dev/null 2>&1; then
      echo "Error: chktex not found on PATH." >&2
      exit 1
    fi
    LINT_DIRS=()
    [[ "${TARGET}" == "report" || "${TARGET}" == "all" ]] && LINT_DIRS+=("src")
    [[ "${TARGET}" == "presentation" || "${TARGET}" == "all" ]] && LINT_DIRS+=("presentation")
    mapfile -t TEX_FILES < <(find "${LINT_DIRS[@]}" -type f -name '*.tex' | sort)
    chktex -l config/chktexrc -I0 -q "${TEX_FILES[@]}"
    ;;
  clean)
    find temp -mindepth 1 ! -name '.gitkeep' -exec rm -rf {} +
    echo "Cleaned temp/."
    ;;
  clean-all)
    find temp -mindepth 1 ! -name '.gitkeep' -exec rm -rf {} +
    find pdf -mindepth 1 ! -name '.gitkeep' -exec rm -rf {} +
    echo "Cleaned temp/ and pdf/."
    ;;
  watch|build)
    if [[ "${MODE}" == "watch" && "${TARGET}" == "all" ]]; then
      echo "Error: --watch cannot be combined with --target all." >&2
      exit 1
    fi
    if [[ "${TARGET}" == "report" || "${TARGET}" == "all" ]]; then
      build_one "src/main.tex" "${JOBNAME:-report}"
    fi
    if [[ "${TARGET}" == "presentation" || "${TARGET}" == "all" ]]; then
      build_one "presentation/main.tex" "${JOBNAME:-presentation}"
    fi
    ;;
esac
