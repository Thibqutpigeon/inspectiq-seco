"""
Normalisation : réconcilie les sources hétérogènes (registre + PEB + rapport)
en enregistrements `Building` unifiés, joints sur une clé d'adresse robuste.
"""
from __future__ import annotations

import re
import unicodedata
from dataclasses import dataclass, field, asdict
from typing import Any


@dataclass
class Building:
    address: str
    city: str
    country: str
    year: int
    surface: int
    units: int
    type: str
    heating: str
    peb_class: str | None = None
    peb_value: int | None = None
    defects: list[dict[str, Any]] = field(default_factory=list)
    score: int | None = None          # indice santé 0-100 (calculé)
    capex: int | None = None          # capex 3 ans estimé (calculé)

    def as_dict(self) -> dict[str, Any]:
        return asdict(self)


def address_key(address: str, city: str) -> str:
    """Clé de jointure insensible à la casse et aux accents."""
    raw = f"{address} {city}".lower().strip()
    no_accent = "".join(c for c in unicodedata.normalize("NFD", raw) if unicodedata.category(c) != "Mn")
    return re.sub(r"\s+", " ", no_accent)


def _health_score(defects: list[dict[str, Any]], peb_value: int | None) -> int:
    """Indice santé : à partir des défauts si disponibles, sinon estimé via le PEB."""
    if defects:
        mean_sev = sum(d["severity"] for d in defects) / len(defects)
        return round(100 - mean_sev)
    if peb_value is not None:
        # Sans rapport, on dérive un proxy grossier de la consommation énergétique
        return max(10, min(95, round(100 - peb_value / 6)))
    return 50


def _capex_estimate(defects: list[dict[str, Any]], surface: int) -> int:
    """Capex 3 ans : pondéré par la sévérité des défauts et la surface (heuristique transparente)."""
    if not defects:
        return round(surface * 30)  # entretien courant
    weighted = sum(d["severity"] for d in defects) / 100  # ~ nb de postes pleins
    return round(weighted * surface * 90)


def normalize(
    registry: list[dict[str, Any]],
    peb: list[dict[str, Any]],
    report_extract: dict[str, Any],
    report_address_key: str,
) -> list[Building]:
    """Construit les enregistrements unifiés en joignant les trois sources."""
    peb_by_key = {address_key(r["address"], r["city"]): r for r in peb}

    buildings: list[Building] = []
    for r in registry:
        key = address_key(r["address"], r["city"])
        peb_row = peb_by_key.get(key)

        # Le rapport (défauts) n'existe que pour l'adresse inspectée
        defects = report_extract["defects"] if key == report_address_key else []

        peb_value = peb_row["peb_kwh"] if peb_row else None
        b = Building(
            address=r["address"], city=r["city"], country=r["country"],
            year=r["year"], surface=r["surface"], units=r["units"],
            type=r["type"], heating=r["heating"],
            peb_class=peb_row["peb_class"] if peb_row else None,
            peb_value=peb_value,
            defects=defects,
        )
        b.score = _health_score(defects, peb_value)
        b.capex = _capex_estimate(defects, r["surface"])
        buildings.append(b)

    return buildings
