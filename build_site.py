#!/usr/bin/env python3
"""Prepara la cartella docs/ pronta per GitHub Pages."""
from pathlib import Path
import shutil

ROOT = Path(__file__).resolve().parent
SOURCE = ROOT / "web"
DEST = ROOT / "docs"

if not SOURCE.is_dir():
    raise SystemExit("Cartella web/ non trovata.")

if DEST.exists():
    shutil.rmtree(DEST)
shutil.copytree(SOURCE, DEST)
print("Sito creato in docs/. Pubblica la cartella docs/ con GitHub Pages.")
