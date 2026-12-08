#!/usr/bin/env bash
# Builds the competition PDFs from src/*.html with headless Chrome.
set -euo pipefail
cd "$(dirname "$0")"
declare -A OUT=(
  [1-business-plan]="1-Business-Plan.pdf"
  [2-financial-plan]="2-Financial-Plan-and-Budget.pdf"
  [3-pitch-deck]="3-Pitch-Deck.pdf"
  [4-technical-managerial-capacity]="4-Technical-and-Managerial-Capacity.pdf"
  [5-problem-customers-evidence]="5-Problem-Customers-and-Evidence.pdf"
)
for src in "${!OUT[@]}"; do
  google-chrome --headless=new --disable-gpu --no-pdf-header-footer \
    --virtual-time-budget=15000 \
    --print-to-pdf="$PWD/${OUT[$src]}" "file://$PWD/src/$src.html" 2>/dev/null
  echo "built ${OUT[$src]}"
done
