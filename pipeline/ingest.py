"""Ingestion des sources tabulaires publiques (PEB, registre des bâtiments)."""
from __future__ import annotations

import csv
from pathlib import Path
from typing import Any


def _read_csv(path: str | Path) -> list[dict[str, str]]:
    with open(path, encoding="utf-8", newline="") as f:
        return list(csv.DictReader(f))


def load_peb(path: str | Path) -> list[dict[str, Any]]:
    """Certificats PEB : classe énergétique + consommation par adresse."""
    rows = _read_csv(path)
    for r in rows:
        r["peb_kwh"] = int(r["peb_kwh"])
    return rows


def load_registry(path: str | Path) -> list[dict[str, Any]]:
    """Registre des bâtiments : année, surface, lots, typologie, chauffage."""
    rows = _read_csv(path)
    for r in rows:
        r["year"] = int(r["year"])
        r["surface"] = int(r["surface"])
        r["units"] = int(r["units"])
    return rows
