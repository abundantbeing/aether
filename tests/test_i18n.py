from __future__ import annotations

import json
from pathlib import Path

from aether_plugin._base import plain
from aether_plugin._i18n import t

LOCALES = Path(__file__).resolve().parents[1] / "locales"


def test_english_is_the_default_and_fills_placeholders():
    assert t("agent.unknown", lang="en", name="'x'") == "No Aether theme called 'x'. Try /aether list."


def test_a_translation_is_used_for_its_language():
    german = json.loads((LOCALES / "de.json").read_text(encoding="utf-8"))
    assert t("agent.offLive", lang="de") == german["agent"]["offLive"]


def test_a_regional_code_falls_back_to_its_language_then_english():
    french = json.loads((LOCALES / "fr.json").read_text(encoding="utf-8"))
    assert t("agent.offLive", lang="fr-ca") == french["agent"]["offLive"]
    assert t("agent.offLive", lang="pl") == "Aether backdrop off."


def test_an_unknown_key_comes_back_as_itself():
    assert t("agent.nothing", lang="de") == "agent.nothing"


def test_a_code_that_is_not_a_language_never_reads_a_file():
    assert t("agent.offLive", lang="../../etc/passwd") == "Aether backdrop off."


def test_readability_notes_stay_in_english_by_default():
    note = plain(["foreground #777777 -> #eeeeee to reach 4.50:1 on #101010"])
    assert note == ["Text lightened from #777777 to #eeeeee so it stays readable on the background (4.50:1)."]
