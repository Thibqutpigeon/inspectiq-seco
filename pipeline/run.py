"""
Orchestrateur de la pipeline InspectIQ.

    python -m pipeline.run

Étapes : ingestion (PEB + registre) -> extraction IA du rapport ->
normalisation (jointure) -> chargement SQLite -> résumé console.
"""
from __future__ import annotations

from pathlib import Path

from pipeline.extract_report import extract_report, low_confidence_fields
from pipeline.ingest import load_peb, load_registry
from pipeline.normalize import normalize, address_key
from pipeline.load import build_db
from scoring.recommendation import recommendation
from scoring.agenda import asset_status, build_agenda

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "data"
DB_PATH = DATA / "inspectiq.db"

# Adresse du bien disposant d'un rapport d'inspection (candidat à l'acquisition)
REPORT_FILE = DATA / "raw" / "report_liege.txt"
REPORT_ADDR = address_key("rue de la Gare 42", "Liège")


def main() -> None:
    print("→ Ingestion des sources publiques (PEB, registre)…")
    peb = load_peb(DATA / "external" / "peb.csv")
    registry = load_registry(DATA / "external" / "registry.csv")

    print("→ Extraction IA du rapport d'inspection…")
    extract = extract_report(REPORT_FILE)
    flagged = low_confidence_fields(extract)
    print(f"   méthode : {extract['method']} · défauts extraits : {len(extract['defects'])}"
          + (f" · à revoir : {', '.join(flagged)}" if flagged else " · aucun champ à revoir"))

    print("→ Normalisation et jointure des sources…")
    buildings = normalize(registry, peb, extract, REPORT_ADDR)

    print("→ Chargement dans SQLite…")
    build_db(DB_PATH, buildings)

    _summary(buildings)


def _summary(buildings: list) -> None:
    print("\n=== Résumé ===")

    # Bien candidat (celui qui a un rapport / un score technique fondé sur les défauts)
    candidate = next(b for b in buildings if b.defects)
    reco = recommendation(candidate.score, candidate.capex, asking_price=1_450_000)
    print(f"\nAcquisition — {candidate.address} ({candidate.city})")
    print(f"  indice santé : {candidate.score}/100 · capex : {round(candidate.capex/1000)} k€")
    print(f"  recommandation : {reco['label']}")
    print(f"  → {reco['rationale']}")

    print("\nVeille réglementaire — statut du parc")
    for b in buildings:
        print(f"  [{asset_status(b.as_dict()):14}] {b.address}, {b.city} (PEB {b.peb_class})")

    print("\nAgenda réglementaire consolidé")
    for item in build_agenda([b.as_dict() for b in buildings]):
        print(f"  {item['year']} — {item['label']} ({len(item['assets'])} actif(s))")

    print(f"\nBase écrite : {DB_PATH}")


if __name__ == "__main__":
    main()
