"""Recommandation d'acquisition, dérivée de l'indice santé et du capex."""
from __future__ import annotations

from typing import Any


def recommendation(score: int, capex: int, asking_price: int | None = None) -> dict[str, Any]:
    """Renvoie un niveau (go / conditional / no), un libellé et une justification."""
    capex_k = round(capex / 1000)
    adj = round(capex / asking_price * 100) if asking_price else None

    if score >= 70:
        return {
            "level": "go",
            "label": "Acquisition recommandée",
            "rationale": f"Actif sain. Capex de maintien limité (~{capex_k} k€).",
        }
    if score >= 50:
        decote = f" Négocier une décote d'environ {adj}%." if adj else ""
        return {
            "level": "conditional",
            "label": "Acquérir sous conditions",
            "rationale": f"Risque modéré. Capex à intégrer (~{capex_k} k€).{decote}",
        }
    decote = f" Décote forte requise (≥ {adj}%)." if adj else ""
    return {
        "level": "no",
        "label": "Acquisition déconseillée en l'état",
        "rationale": f"Risque élevé. Capex ~{capex_k} k€.{decote}",
    }
