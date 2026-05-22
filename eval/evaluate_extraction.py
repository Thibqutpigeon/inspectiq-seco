"""
Évaluation de la composante IA : compare l'extraction à une vérité terrain
annotée à la main, et reporte la précision champ par champ.

    python -m eval.evaluate_extraction

But : assumer explicitement les performances ET les limites du modèle, comme
attendu par le critère « IA / Machine Learning ». S'étend simplement en
ajoutant des rapports annotés dans eval/ground_truth.json.
"""
from __future__ import annotations

import json
from pathlib import Path

from pipeline.extract_report import extract_report

ROOT = Path(__file__).resolve().parent.parent
GROUND_TRUTH = ROOT / "eval" / "ground_truth.json"
RAW_DIR = ROOT / "data" / "raw"


def evaluate() -> None:
    truth = json.loads(GROUND_TRUTH.read_text(encoding="utf-8"))
    total = {"year": 0, "surface": 0, "defects_count": 0, "severity_exact": 0}
    counts = {"year": 0, "surface": 0, "defects_count": 0, "severity_total": 0}

    for filename, expected in truth.items():
        extract = extract_report(RAW_DIR / filename)

        counts["year"] += 1
        total["year"] += int(extract.get("year") == expected["year"])

        counts["surface"] += 1
        total["surface"] += int(extract.get("surface") == expected["surface"])

        counts["defects_count"] += 1
        total["defects_count"] += int(len(extract["defects"]) == expected["defects_count"])

        # Précision sur la sévérité, défaut par défaut (appariés par ordre)
        for got, exp in zip(extract["defects"], expected["defects"]):
            counts["severity_total"] += 1
            total["severity_exact"] += int(got["severity"] == exp["severity"])

        print(f"· {filename} (méthode : {extract['method']})")

    def pct(n: int, d: int) -> str:
        return f"{(100 * n / d):.0f}%" if d else "n/a"

    print("\n=== Précision de l'extraction ===")
    print(f"  année            : {pct(total['year'], counts['year'])}")
    print(f"  surface          : {pct(total['surface'], counts['surface'])}")
    print(f"  nombre de défauts: {pct(total['defects_count'], counts['defects_count'])}")
    print(f"  sévérité (exacte): {pct(total['severity_exact'], counts['severity_total'])}")
    print("\nLimites connues : extraction validée sur un échantillon réduit ;")
    print("la robustesse aux formats de rapports variés reste à éprouver à plus grande échelle.")


if __name__ == "__main__":
    evaluate()
