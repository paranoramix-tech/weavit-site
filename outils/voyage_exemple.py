#!/usr/bin/env python3
"""Fabrique les voyages d'exemple de voyage-exemple/ (un script par voyage dans outils/voyages/).

Usage : python3 outils/voyage_exemple.py <dossier des photos> [voyage…]   (pip install pillow)
Les photos sources sont rangées par voyage : <dossier>/lisbonne/16.jpg.
"""
import pathlib
import runpy
import sys

ROOT = pathlib.Path(__file__).parent
sys.path.insert(0, str(ROOT))
photos, *names = sys.argv[1:]
for name in names or sorted(p.stem for p in (ROOT / "voyages").glob("*.py")):
    runpy.run_path(str(ROOT / "voyages" / f"{name}.py"))["build"](photos)
