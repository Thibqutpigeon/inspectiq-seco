# Pipeline de données InspectIQ

Pipeline qui transforme des **sources hétérogènes** (rapport d'inspection non structuré, PEB tabulaire, registre des bâtiments) en une base **SQLite** unifiée, avec une composante **IA** d'extraction.

## Lancer

```bash
python -m pipeline.run          # ingestion → extraction → normalisation → SQLite + résumé
python -m unittest discover -s tests -v
```

> La pipeline tourne avec la **bibliothèque standard** de Python (≥ 3.10) — aucune installation requise.

## Étapes

1. **Ingestion** (`pipeline/ingest.py`) — lit les sources publiques tabulaires (PEB, registre).
2. **Extraction IA** (`pipeline/extract_report.py`) — extrait du rapport l'année, la surface et les défauts.
   - Avec `ANTHROPIC_API_KEY` → extraction par **LLM (Claude)**.
   - Sinon → **repli par règles** (regex), déterministe et hors-ligne.
   - Chaque champ porte un **score de confiance** ; sous 0,85 il est signalé pour revue humaine.
3. **Normalisation** (`pipeline/normalize.py`) — joint les sources sur une **clé d'adresse** insensible à la casse et aux accents, calcule l'indice santé et le capex.
4. **Chargement** (`pipeline/load.py` + `schema.sql`) — écrit `buildings`, `defects`, `diagnostics` dans SQLite.

## Logique métier (testable, isolée de l'UI)

- `scoring/recommendation.py` — recommandation d'acquisition (go / conditional / no).
- `scoring/diagnostics.py` — diagnostics réglementaires déclenchés par le bien (BE/LU).
- `scoring/agenda.py` — échéances datées, statut de conformité, agenda consolidé du parc.

## Structure

```
inspectiq/
├── data/{raw,external}/      # rapport .txt + CSV publics ; inspectiq.db en sortie
├── pipeline/                 # ingest, extract_report, normalize, load, run, schema.sql
├── scoring/                  # recommendation, diagnostics, agenda (fonctions pures)
└── tests/                    # 12 tests stdlib (logique métier + extraction + jointure)
```
