"""Chargement dans SQLite : schéma + insertion des bâtiments, défauts et diagnostics."""
from __future__ import annotations

import sqlite3
from pathlib import Path
from typing import Any

from scoring.diagnostics import diagnostics

SCHEMA_PATH = Path(__file__).with_name("schema.sql")


def build_db(db_path: str | Path, buildings: list[Any]) -> None:
    """Construit la base à partir des enregistrements unifiés (objets Building)."""
    db_path = Path(db_path)
    if db_path.exists():
        db_path.unlink()  # repartir propre à chaque exécution

    conn = sqlite3.connect(db_path)
    try:
        conn.executescript(SCHEMA_PATH.read_text(encoding="utf-8"))
        for b in buildings:
            d = b.as_dict()
            cur = conn.execute(
                """INSERT INTO buildings
                   (address, city, country, year, surface, units, type, heating, peb_class, peb_value, score, capex)
                   VALUES (?,?,?,?,?,?,?,?,?,?,?,?)""",
                (d["address"], d["city"], d["country"], d["year"], d["surface"], d["units"],
                 d["type"], d["heating"], d["peb_class"], d["peb_value"], d["score"], d["capex"]),
            )
            bid = cur.lastrowid

            for defect in d["defects"]:
                conn.execute(
                    "INSERT INTO defects (building_id, poste, severity, note) VALUES (?,?,?,?)",
                    (bid, defect["poste"], defect["severity"], defect["note"]),
                )

            for diag in diagnostics(d):
                conn.execute(
                    """INSERT INTO diagnostics (building_id, title, urgency, driver, deadline, mission)
                       VALUES (?,?,?,?,?,?)""",
                    (bid, diag["title"], diag["urgency"], diag["driver"], diag["deadline"], diag["mission"]),
                )
        conn.commit()
    finally:
        conn.close()
