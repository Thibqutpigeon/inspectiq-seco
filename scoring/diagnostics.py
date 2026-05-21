"""
Diagnostics réglementaires : déclenchés par les caractéristiques du bien et la
réglementation BE/LU en vigueur. Chaque règle porte sa source (déclencheur) et
la mission SECO associée -> traçabilité et neutralité (on rend visible une
obligation, on ne « vend » pas une mission).
"""
from __future__ import annotations

from typing import Any


def diagnostics(building: dict[str, Any]) -> list[dict[str, Any]]:
    is_be = building["country"] == "BE"
    peb = building.get("peb_class")
    out: list[dict[str, Any]] = []

    if peb in ("E", "F", "G"):
        out.append({
            "title": "Audit énergétique + plan de rénovation", "urgency": "Critique",
            "driver": "EPBD IV (dir. 2024/1275) — trajectoire de sortie des passoires, transposition d'ici mai 2026",
            "deadline": "Échéances 2030–2033", "mission": "Audit énergétique réglementaire",
        })
    if building["heating"] == "mazout":
        out.append({
            "title": "Étude de remplacement du chauffage", "urgency": "Élevée",
            "driver": ("Interdiction de pose d'une chaudière mazout (06/2025) ; gaz dès 2030" if is_be
                       else "Sortie des combustibles fossiles (EPBD IV)"),
            "deadline": "Au prochain remplacement", "mission": "Étude PAC / chauffage décarboné",
        })
    if building["year"] < 2001:
        out.append({
            "title": "Repérage amiante", "urgency": "Élevée",
            "driver": "Obligation de repérage avant travaux pour le bâti antérieur à 2001",
            "deadline": "Avant tout chantier", "mission": "Inventaire amiante",
        })
    if is_be:
        out.append({
            "title": "Contrôle de conformité électrique", "urgency": "Élevée",
            "driver": "Contrôle AREI/RGIE obligatoire lors de la vente (Belgique)",
            "deadline": "Avant l'acte de vente", "mission": "Contrôle électrique agréé",
        })
    else:
        out.append({
            "title": "Passeport énergétique", "urgency": "Standard" if peb in ("A", "B", "C") else "Élevée",
            "driver": "Passeport énergétique obligatoire à la vente/location (Luxembourg)",
            "deadline": "Avant transaction", "mission": "Établissement du passeport énergétique",
        })
    if building["units"] > 1:
        out.append({
            "title": "Réception périodique réglementaire", "urgency": "Standard",
            "driver": "Contrôles périodiques (sécurité, incendie, levage) sur immeuble collectif",
            "deadline": "Cycle réglementaire", "mission": "Réception périodique en organisme agréé",
        })
    return out
