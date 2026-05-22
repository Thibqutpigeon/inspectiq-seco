"""Tests de la logique métier — exécutables sans dépendance (stdlib)."""
import os
import sys
import unittest

sys.path.insert(0, os.path.dirname(os.path.dirname(__file__)))

from scoring.recommendation import recommendation
from scoring.diagnostics import diagnostics
from scoring.agenda import asset_status, asset_milestones, build_agenda


def building(**kw):
    base = {"address": "x", "city": "y", "country": "BE", "year": 1990,
            "surface": 1000, "units": 5, "type": "collectif", "heating": "gaz",
            "peb_class": "C", "peb_value": 150}
    base.update(kw)
    return base


class TestRecommendation(unittest.TestCase):
    def test_levels(self):
        self.assertEqual(recommendation(85, 50_000)["level"], "go")
        self.assertEqual(recommendation(60, 200_000)["level"], "conditional")
        self.assertEqual(recommendation(30, 600_000)["level"], "no")

    def test_decote_only_with_price(self):
        self.assertIn("%", recommendation(30, 600_000, asking_price=1_000_000)["rationale"])
        self.assertNotIn("%", recommendation(30, 600_000)["rationale"])


class TestDiagnostics(unittest.TestCase):
    def test_passoire_triggers_audit(self):
        titles = [d["title"] for d in diagnostics(building(peb_class="F"))]
        self.assertIn("Audit énergétique + plan de rénovation", titles)

    def test_mazout_triggers_heating_study(self):
        titles = [d["title"] for d in diagnostics(building(heating="mazout"))]
        self.assertIn("Étude de remplacement du chauffage", titles)

    def test_luxembourg_requires_passport(self):
        titles = [d["title"] for d in diagnostics(building(country="LU"))]
        self.assertIn("Passeport énergétique", titles)
        self.assertNotIn("Contrôle de conformité électrique", titles)


class TestAgenda(unittest.TestCase):
    def test_status(self):
        self.assertEqual(asset_status(building(peb_class="F")), "Action urgente")
        self.assertEqual(asset_status(building(peb_class="D", heating="gaz")), "À surveiller")
        self.assertEqual(asset_status(building(peb_class="B", heating="pac")), "Conforme")

    def test_milestones_sorted(self):
        years = [m["year"] for m in asset_milestones(building(heating="mazout", peb_class="F"))]
        self.assertEqual(years, sorted(years))

    def test_agenda_groups_assets(self):
        parc = [building(address="A", heating="mazout"), building(address="B", heating="mazout")]
        agenda = build_agenda(parc)
        mazout_2025 = next(x for x in agenda if x["year"] == 2025)
        self.assertEqual(len(mazout_2025["assets"]), 2)


if __name__ == "__main__":
    unittest.main(verbosity=2)
