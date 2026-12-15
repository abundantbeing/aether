from __future__ import annotations

import pytest

from aether_plugin._base import with_base
from aether_plugin._presets import preset_records
from aether_plugin._spec import ENGINE_WEATHER, ENGINES, REACTIONS, SpecError, normalize

BASE = {"name": "Snowbound Cabin", "background": "#0d1420", "accent": "#ffb45a", "scene": {"engine": "cabin"}}


def spec(**extra):
    return {**BASE, **extra}


def test_weather_takes_a_kind_or_an_object():
    assert normalize(spec(weather="snow"))["scene"]["weather"]["default"] == "snow"
    record = normalize(spec(weather={"default": "auto", "allow": ["snow", "clear"], "density": 0.3}))
    assert record["scene"]["weather"] == {"default": "auto", "allow": ["snow", "clear"], "density": 0.3}


def test_weather_the_engine_cannot_show_is_dropped_with_a_note():
    record = normalize({**BASE, "scene": {"engine": "temple"}, "weather": {"default": "storm"}})
    weather = record["scene"].get("weather")
    if weather:
        assert weather["default"] == "auto"
        assert set(weather["allow"]) <= set(ENGINE_WEATHER.get("temple", ("clear",)))


def test_weather_density_is_clamped():
    record = normalize(spec(weather={"default": "snow", "density": 5}))
    assert record["scene"]["weather"]["density"] == 0.4


def test_weather_must_be_text_or_object():
    with pytest.raises(SpecError):
        normalize(spec(weather=3))


def test_living_keeps_known_reactions_and_drops_the_rest():
    record = normalize(spec(living={"send": "gust", "done": "flare", "tool": "explode"}))
    assert record["scene"]["living"] == {"send": "gust", "thinking": "auto", "tool": "auto", "done": "flare"}
    assert "living" not in normalize(spec(living={"send": "auto"}))["scene"]
    assert set(REACTIONS) >= {"auto", "gust", "flare"}


def test_touches_and_snow_colour():
    record = normalize(spec(touches={"chatbox_snow": True, "garland": True, "snow_color": "#fffaf0", "glitter": True}))
    touches = record["scene"]["touches"]
    assert touches["chatbox_snow"] is True and touches["garland"] is True and touches["frost"] is False
    assert touches["snow_color"] == "#fffaf0"
    assert "touches" not in normalize(spec(touches={"frost": False}))["scene"]


def test_touches_read_text_flags():
    touches = normalize(spec(touches={"chatbox_snow": "true", "frost": "false", "icicles": "no"}))["scene"]["touches"]
    assert touches["chatbox_snow"] is True and touches["frost"] is False and touches["icicles"] is False


def test_false_means_none_for_weather_touches_and_living():
    for key in ("weather", "touches", "living"):
        assert key not in normalize(spec(**{key: False}))["scene"]


def test_touches_true_turns_on_the_winter_set():
    touches = normalize(spec(touches=True))["scene"]["touches"]
    assert touches["chatbox_snow"] and touches["frost"] and touches["icicles"]


def test_schedule_hint():
    assert normalize(spec(schedule_hint="Night"))["scene"]["schedule_hint"] == "night"
    assert "schedule_hint" not in normalize(spec(schedule_hint="brunch"))["scene"]


def test_a_new_look_over_a_base_keeps_its_weather_touches_and_living():
    base = normalize(spec(weather="snow", touches={"chatbox_snow": True}, living={"done": "flare"}))
    args, _notes = with_base({"accent": "#7fd3ff"}, base)
    record = normalize(args)
    assert record["scene"]["weather"]["default"] == "snow"
    assert record["scene"]["touches"]["chatbox_snow"] is True
    assert record["scene"]["living"]["done"] == "flare"


def test_winter_presets_are_a_collection_with_the_new_engines():
    winter = [r for r in preset_records() if r.get("collection") == "winter"]
    assert len(winter) == 8
    for record in winter:
        assert record["scene"]["engine"] in ENGINES
        assert record["scene"].get("touches", {}).get("chatbox_snow") is True
    assert {r["scene"]["engine"] for r in winter} >= {"hearth", "drift", "pines", "lanterns", "fireworks", "cabin"}


def test_presets_without_living_fields_are_unchanged():
    year_round = [r for r in preset_records() if r.get("collection") != "winter"]
    assert year_round
    for record in year_round:
        assert "touches" not in record["scene"]
        assert "living" not in record["scene"]


class _Ctx:
    def __init__(self, live: bool):
        self.live = live
        self.sent = []

    def emit_to_session(self, session_id, event, payload):
        self.sent.append(payload)
        return self.live


def test_schedule_command_reaches_a_live_window_and_never_queues(monkeypatch):
    from aether_plugin import _store as store
    from aether_plugin._tools import Runtime

    queued = []
    monkeypatch.setattr(store, "set_pending", lambda *a: queued.append(a))
    live = _Ctx(True)
    assert Runtime(live).command("schedule on", session_id="s1") == "Theme schedule on."
    assert live.sent == [{"action": "schedule", "mode": "on"}]
    assert Runtime(live).command("schedule", session_id="s1").startswith("Opened")
    away = _Ctx(False)
    assert "Open Hermes Desktop" in Runtime(away).command("schedule resume", session_id="s1")
    assert queued == []
    assert Runtime(live).command("schedule later", session_id="s1").startswith("Usage")
