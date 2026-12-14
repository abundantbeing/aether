import json
import re
from functools import lru_cache
from pathlib import Path
from typing import Any, Optional

_DIR = Path(__file__).resolve().parent / "locales"
_CODE = re.compile(r"^[a-z]{2,3}(-[a-z0-9]{2,8})?$")
_PLACEHOLDER = re.compile(r"\{(\w+)\}")


@lru_cache(maxsize=None)
def _load(code: str) -> dict:
    if not _CODE.match(code):
        return {}
    try:
        data = json.loads((_DIR / f"{code}.json").read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return {}
    return data if isinstance(data, dict) else {}


def language() -> str:
    try:
        from agent.i18n import get_language
        return str(get_language() or "en").strip().lower().replace("_", "-")
    except Exception:
        return "en"


def _lookup(tree: Any, key: str) -> Optional[str]:
    for part in key.split("."):
        if not isinstance(tree, dict):
            return None
        tree = tree.get(part)
    return tree if isinstance(tree, str) else None


def t(key: str, lang: Optional[str] = None, **values: Any) -> str:
    code = (lang or language()).lower()
    for candidate in (code, code.split("-")[0], "en"):
        text = _lookup(_load(candidate), key)
        if text is not None:
            return _PLACEHOLDER.sub(lambda m: str(values[m.group(1)]) if m.group(1) in values else m.group(0), text)
    return key
