"""Tests d'extraction IA (repli par règles) et de normalisation."""
import os
import sys
import unittest

sys.path.insert(0, os.path.dirname(os.path.dirname(__file__)))

from pipeline.extract_report import _extract_with_rules
from pipeline.normalize import address_key, normalize

SAMPLE = """Année de construction: 1968
Surface plancher estimée: 1240 m2
[Toiture / étanchéité] sévérité 85 — Infiltrations.
[Électricité] sévérité 71 — Tableau non conforme.
"""


class TestExtraction(unittest.TestCase):
    def test_rules_extract_fields(self):
        e = _extract_with_rules(SAMPLE)
        self.assertEqual(e["year"], 1968)
        self.assertEqual(e["surface"], 1240)
        self.assertEqual(len(e["defects"]), 2)
        self.assertEqual(e["defects"][0]["severity"], 85)

    def test_confidence_present(self):
        e = _extract_with_rules(SAMPLE)
        self.assertGreater(e["confidence"]["year"], 0.9)


class TestNormalize(unittest.TestCase):
    def test_address_key_accent_insensitive(self):
        self.assertEqual(address_key("Rue de la Gare 42", "Liège"),
                         address_key("rue de la gare 42", "LIEGE"))

    def test_join_attaches_peb_and_defects(self):
        registry = [{"address": "rue de la Gare 42", "city": "Liège", "country": "BE",
                     "year": 1968, "surface": 1240, "units": 9,
                     "type": "collectif", "heating": "mazout"}]
        peb = [{"address": "rue de la Gare 42", "city": "Liège", "peb_class": "F", "peb_kwh": 412}]
        extract = {"defects": [{"poste": "Toiture", "severity": 85, "note": "x"}]}
        key = address_key("rue de la Gare 42", "Liège")
        out = normalize(registry, peb, extract, key)
        self.assertEqual(out[0].peb_class, "F")
        self.assertEqual(len(out[0].defects), 1)
        self.assertIsInstance(out[0].score, int)


if __name__ == "__main__":
    unittest.main(verbosity=2)
