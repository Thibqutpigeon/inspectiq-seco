"""
API FastAPI — expose les résultats de la pipeline (SQLite) au front-end React.

    uvicorn api.main:app --reload

Endpoints :
    GET /buildings                  liste des bâtiments + statut de conformité
    GET /buildings/{id}             détail : recommandation, défauts, diagnostics, agenda
    GET /agenda                     agenda réglementaire consolidé du parc

Nécessite fastapi + uvicorn (cf. requirements). La pipeline doit avoir été
exécutée au préalable (python -m pipeline.run) pour produire data/inspectiq.db.
"""
from __future__ import annotations

import sqlite3
from pathlib import Path

from fastapi import FastAPI, HTTPException

from scoring.recommendation import recommendation
from scoring.agenda import asset_status, build_agenda

DB_PATH = Path(__file__).resolve().parent.parent / "data" / "inspectiq.db"

app = FastAPI(title="InspectIQ API", version="1.0")


def _connect() -> sqlite3.Connection:
    if not DB_PATH.exists():
        raise HTTPException(503, "Base absente : lancez d'abord `python -m pipeline.run`.")
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def _building_dict(row: sqlite3.Row) -> dict:
    return dict(row)


@app.get("/buildings")
def list_buildings() -> list[dict]:
    conn = _connect()
    try:
        rows = conn.execute("SELECT * FROM buildings ORDER BY id").fetchall()
        return [{**_building_dict(r), "status": asset_status(_building_dict(r))} for r in rows]
    finally:
        conn.close()


@app.get("/buildings/{building_id}")
def get_building(building_id: int) -> dict:
    conn = _connect()
    try:
        row = conn.execute("SELECT * FROM buildings WHERE id = ?", (building_id,)).fetchone()
        if row is None:
            raise HTTPException(404, "Bâtiment introuvable.")
        b = _building_dict(row)
        defects = [dict(d) for d in conn.execute(
            "SELECT poste, severity, note FROM defects WHERE building_id = ?", (building_id,))]
        diags = [dict(d) for d in conn.execute(
            "SELECT title, urgency, driver, deadline, mission FROM diagnostics WHERE building_id = ?", (building_id,))]
        return {
            **b,
            "status": asset_status(b),
            "recommendation": recommendation(b["score"], b["capex"]),
            "defects": defects,
            "diagnostics": diags,
        }
    finally:
        conn.close()


@app.get("/agenda")
def get_agenda() -> list[dict]:
    conn = _connect()
    try:
        buildings = [dict(r) for r in conn.execute("SELECT * FROM buildings").fetchall()]
        return build_agenda(buildings)
    finally:
        conn.close()
