"""Veille réglementaire : échéances datées par actif, statut, agenda consolidé du parc."""
from __future__ import annotations

from typing import Any

CURRENT_YEAR = 2026


def asset_milestones(building: dict[str, Any]) -> list[dict[str, Any]]:
    """Échéances réglementaires datées applicables à un actif détenu."""
    m: list[dict[str, Any]] = []
    if building["heating"] == "mazout":
        m.append({"year": 2025, "label": "Interdiction de pose d'une chaudière mazout",
                  "mission": "Étude PAC / chauffage décarboné", "urgency": "Élevée"})
    m.append({"year": 2026, "label": "Transposition EPBD IV",
              "mission": "Mise à jour du diagnostic de conformité", "urgency": "Standard"})
    if building["heating"] in ("gaz", "mazout"):
        m.append({"year": 2030, "label": "Fin des chaudières fossiles neuves",
                  "mission": "Plan de décarbonation du chauffage", "urgency": "Élevée"})
    if building.get("peb_class") in ("E", "F", "G"):
        m.append({"year": 2033, "label": "Sanctions passoires énergétiques (F/G)",
                  "mission": "Audit énergétique + rénovation", "urgency": "Critique"})
    return sorted(m, key=lambda x: x["year"])


def asset_status(building: dict[str, Any]) -> str:
    """Statut de conformité synthétique d'un actif."""
    peb = building.get("peb_class")
    if peb in ("F", "G") or building["heating"] == "mazout":
        return "Action urgente"
    if peb in ("D", "E") or building["heating"] == "gaz":
        return "À surveiller"
    return "Conforme"


def build_agenda(buildings: list[dict[str, Any]]) -> list[dict[str, Any]]:
    """Agenda consolidé : regroupe les échéances du parc par (année, obligation)."""
    grouped: dict[tuple[int, str], dict[str, Any]] = {}
    for b in buildings:
        for m in asset_milestones(b):
            key = (m["year"], m["label"])
            entry = grouped.setdefault(key, {**m, "assets": []})
            entry["assets"].append(b["address"])
    return sorted(grouped.values(), key=lambda x: x["year"])
