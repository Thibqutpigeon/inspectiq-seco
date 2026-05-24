# InspectIQ — Intelligence du Bâtiment pour gestionnaires d'actifs

> Transformer les rapports d'inspection et les données publiques du bâtiment en **décisions d'acquisition** sûres et en une **veille réglementaire** continue sur le parc détenu — avec, à la clé, les missions SECO à programmer au bon moment.

Challenge « Mini-produit d'Intelligence du Bâtiment » — SECO.

---

## En résumé

InspectIQ est un outil web à destination des **gestionnaires d'actifs immobiliers** (asset / portfolio managers) actifs en Belgique et au Luxembourg. Il couvre les deux moments clés de leur métier :

- **Acquisition** — sur un bien candidat : une recommandation d'achat, un indice de santé, un capex prévisionnel ventilé (réglementaire vs état initial) et les diagnostics imposés par la réglementation.
- **Veille réglementaire** — sur le parc déjà détenu : un suivi des échéances réglementaires (EPBD, interdiction des chaudières fossiles, sanctions passoires, passeport énergétique…) actif par actif, et les inspections à planifier.

> Les données du dépôt sont **illustratives, publiques et reproductibles**. Aucune donnée confidentielle SECO n'est utilisée.

### Vue d'ensemble

Des sources hétérogènes — dont les rapports d'inspection qui **simulent la donnée SECO** — alimentent un moteur d'IA et de scoring, qui produit les deux livrables du produit et la valeur pour l'utilisateur cible.

```mermaid
flowchart LR
  A1["Rapports d'inspection<br/>(simulent la donnée SECO)"] --> E
  A2["PEB · STATEC · BATI3D<br/>(open data publiques)"] --> E
  E["Pipeline + IA<br/>OCR · LLM · scoring"] --> O1["Acquisition<br/>recommandation + capex"]
  E --> O2["Veille réglementaire<br/>agenda d'échéances"]
  O1 --> V["Gestionnaire d'actifs<br/>décide & reste conforme"]
  O2 --> V
  O1 -.-> S["SECO<br/>missions déclenchées"]
  O2 -.-> S
```

---

## 1. Quel problème, pour quel utilisateur ?

**Utilisateur : le gestionnaire d'actifs immobiliers.**

Deux douleurs concrètes :

1. **À l'acquisition**, il décide sous incertitude technique. Un audit complet prend des semaines et coûte cher ; sans lui, il achète « à l'aveugle » des risques structurels, énergétiques et réglementaires qui se paient ensuite en capex non anticipé.
2. **En détention**, il doit garder un parc conforme à une réglementation qui se durcit vite (directive EPBD IV, sortie des énergies fossiles, sanctions sur les passoires). Suivre, actif par actif, quelle obligation tombe quand relève vite du casse-tête — et un oubli devient une sanction ou une perte de valeur.

Le promoteur classique a été écarté volontairement : il construit et revend, alors qu'InspectIQ analyse du **bâti existant détenu dans la durée** — ce qui est précisément le métier de l'asset manager.

---

## 2. Pourquoi est-ce pertinent pour SECO ?

### Sur le métier

SECO inspecte des bâtiments et accumule depuis des décennies des rapports, photos, mesures et observations de défauts — un actif data largement **sous-exploité**, comme le souligne le brief. InspectIQ le réactive : il transforme cet historique (ici simulé par des données publiques) en un produit qui parle directement aux clients de SECO.

### La dimension business (ce qui en fait un levier, pas un gadget)

InspectIQ ouvre un **modèle de revenu à deux étages** pour SECO :

| Étage | Nature | Description |
|-------|--------|-------------|
| **Récurrent** | Abonnement SaaS mensuel | Le client paie pour le monitoring de son portefeuille et la veille réglementaire continue (par actif ou par parc). Revenu prévisible, faible coût marginal, forte rétention. |
| **Variable** | Missions d'inspection | Chaque diagnostic ou échéance détecté se convertit en mission SECO réelle (audit énergétique, contrôle électrique AREI, repérage amiante, réception périodique, étude de décarbonation…). L'outil devient un **canal de génération de demande** pour le cœur de métier. |

S'y ajoute une **douve de données** : le scoring se nourrit de l'historique d'inspections propre à SECO. Un concurrent peut copier l'interface, pas les données — l'avantage est durable.

### La garantie de neutralité

SECO est un **organisme agréé indépendant**. InspectIQ ne « vend » pas des missions : il **rend visibles des obligations réglementaires** via des déclencheurs objectifs et datés (texte de loi + échéance). La recommandation reste fondée sur la norme, ce qui préserve la position d'indépendance — condition de la confiance des clients.

---

## 3. Quelles sources de données, et pourquoi ?

InspectIQ croise volontairement des sources **hétérogènes** (non structuré, structuré, géospatial) pour démontrer la robustesse de la pipeline.

| Source | Pays | Nature | Pourquoi |
|--------|------|--------|----------|
| **Rapports d'inspection** (PDF) | BE / LU | Non structuré | Signal terrain direct sur les défauts ; extrait par OCR + LLM. Tient lieu des rapports SECO réels. |
| **Certificats PEB Wallonie** (ODWB) | BE | Tabulaire / API | Classe énergétique, kWh/m²·an, année — proxy fiable de l'état général et déclencheur EPBD. |
| **BD-L-BATI3D & GeoBase** (ACT) | LU | Géospatial | Géométrie 3D des bâtiments, emprises, toitures — contexte structurel. |
| **STATEC / Statbel** | LU / BE | Tabulaire | Âge du bâti, typologie, permis — contexte de risque. |
| **Géocodage (BAN)** | BE / LU | API | Clé d'adresse commune pour réconcilier les sources. |

Toutes sont publiques et accessibles en open data, conformément à la contrainte du brief.

---

## 4. Choix techniques et compromis

### Stack

- **Front-end : React** — c'est la stack de SECO, et l'interactivité (master-détail, filtres, recherche) le justifie.
- **Back-end : Python (FastAPI)** — écosystème data/IA mûr.
- **Stockage : SQLite** — zéro infrastructure, 100 % reproductible ; un fichier suffit pour un MVP, et le schéma migre vers PostgreSQL sans réécriture.
- **IA : OCR + LLM** pour l'extraction structurée des rapports, avec **score de confiance par champ** et seuil de revue humaine.

### Composante IA — à vraie valeur ajoutée

L'IA n'est pas décorative : sans OCR + LLM, le rapport PDF reste inexploitable. Le modèle produit un JSON structuré (année, surface, défauts, classe énergétique, type de structure) avec un **niveau de confiance** par champ ; les valeurs sous 85 % sont signalées pour vérification humaine. Un jeu d'évaluation mesure la précision d'extraction sur des rapports annotés à la main — pour assumer aussi les **limites** du modèle.

### La logique métier est isolée et testable

Le scoring (recommandation), les diagnostics réglementaires et l'agenda sont des **fonctions pures** séparées de l'affichage (`buildRecommendation`, `buildDiagnostics`, `buildAssetMilestones`, `assetStatus`, `buildAgenda`). Elles se testent sans rendre aucune UI — gage de qualité logicielle.

### Compromis assumés

- **Données simulées plutôt que réelles** : la contrainte « tout public » interdit les données SECO ; je reconstitue des cas représentatifs à partir de l'open data. Compromis honnête, documenté.
- **MVP terminé plutôt qu'ambition à moitié faite** : périmètre resserré sur deux parcours utilisables de bout en bout.
- **SQLite plutôt que data warehouse** : suffisant et reproductible au stade MVP ; over-engineering écarté volontairement.

### Limites connues

- **Indice santé à pondération uniforme** : l'indice est calculé comme `100 − moyenne(sévérités des défauts)`, chaque poste pesant autant (moyenne arithmétique simple). C'est volontairement transparent et testable, mais un défaut structurel grave y compte autant qu'un défaut cosmétique. L'évolution prévue est une **pondération par criticité de poste** (ex. structure et énergie surpondérées) et/ou un effet plancher où un seul poste critique tire l'indice vers le bas.
- **Front sur données figées** : la maquette React affiche des valeurs de démonstration ; elle n'est pas encore branchée sur l'API, qui recalcule ces valeurs. À l'intégration, le front doit consommer les scores calculés par la pipeline.
- **Extraction IA validée sur un échantillon réduit** : la robustesse aux formats de rapports variés reste à éprouver à plus grande échelle (cf. `eval/`).

---

## 5. En production dès demain / ce que j'abandonnerais

**En production demain**

- La pipeline d'ingestion PEB + l'extraction OCR/LLM des rapports.
- Le moteur de scoring et de recommandation d'acquisition.
- La veille réglementaire (agenda d'échéances par actif), qui a une valeur immédiate et autonome.
- L'interface React (deux pages) telle quelle.

**Ce que j'abandonnerais (au stade MVP)**

- Le géocodage 3D fin (BATI3D au LoD2) : coûteux à exploiter pour un gain marginal à ce stade.
- Toute infrastructure data lourde : inutile tant que le volume reste modéré.

---

## 6. Avec trois mois de plus

- **Connexion aux données SECO réelles** : remplacer les rapports simulés par l'historique d'inspections, et entraîner un **modèle de prédiction de défauts** par type de construction, région et âge.
- **Moteur réglementaire versionné** : règles datées par entrée en vigueur, mises à jour automatiquement à mesure que les régions transposent l'EPBD IV.
- **Vue portefeuille consolidée** : tableau de bord multi-actifs, alertes proactives à l'approche des échéances, export pour les comités d'investissement.
- **Multi-pays** : étendre BE/LU vers la France (filiale SECO France) avec ses propres normes.
- **Intégration BIM / Digital Twin** (clin d'œil à GEOLUX) : relier le scoring aux maquettes numériques des ouvrages.

---

## Architecture

```
Sources hétérogènes ─┐
  PDF (rapports)     │   OCR + LLM ──► extraction structurée (+ confiance)
  PEB / STATEC (CSV) │   normalisation ──► SQLite (schéma unifié, clé adresse)
  BATI3D / BAN (géo) ┘                          │
                                                ▼
                              Moteur de scoring & règles réglementaires
                                                │
                                                ▼
                                   API FastAPI ──► Front React (2 pages)
```

## Structure du dépôt

```
inspectiq/
├── README.md
├── data/
│   ├── raw/                # rapports PDF (échantillons synthétiques)
│   ├── external/           # PEB, STATEC, BATI3D (open data)
│   └── inspectiq.db        # sortie de la pipeline (SQLite)
├── pipeline/               # ingestion, OCR/LLM, normalisation, chargement
├── scoring/                # recommandation, capex, diagnostics, agenda
├── api/                    # API FastAPI (expose la base au front)
├── frontend/               # application React (InspectIQ.jsx)
├── tests/                  # tests de la logique métier et de la pipeline (stdlib)
└── eval/                   # évaluation de la précision d'extraction IA
```

## Lancer le projet

```bash
# Pipeline (bibliothèque standard — aucune installation requise)
cd inspectiq
python -m pipeline.run               # ingère les sources et construit inspectiq.db
python -m unittest discover -s tests # 12 tests de la logique métier
python -m eval.evaluate_extraction   # précision de l'extraction IA

# API (optionnelle : pip install fastapi uvicorn)
uvicorn api.main:app --reload        # expose les résultats au front

# Front-end
cd frontend
npm install
npm run dev
```

---

## Critères d'évaluation — où les retrouver

| Dimension | Dans le projet |
|-----------|----------------|
| Réflexion produit | Utilisateur et problème définis (§1), deux parcours métier distincts |
| Esprit entrepreneurial | Choix autonome de la cible, modèle de revenu récurrent + variable (§2) |
| Ingénierie des données | Pipeline sur sources hétérogènes PDF / tabulaire / géospatial (§3, Architecture) |
| IA / Machine Learning | Extraction OCR + LLM avec confiance et évaluation des limites (§4) |
| Qualité logicielle | Logique métier en fonctions pures isolées de l'UI, dépôt structuré, tests |
| Communication | Ce README + interface auto-explicative |

---

*InspectIQ — démo réalisée pour le challenge SECO. Données illustratives, sources publiques et reproductibles.*
