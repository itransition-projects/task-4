from __future__ import annotations

import re

from bot_api.domain.entities import ToolCall, ToolName

_CALL_PATTERN = re.compile(
    r'^<CALL:(?P<tool>WHAT_BEATS|WHAT_DEFEATS|COMPARE|LIST_MOVES)(?P<attrs>[^>]*)>$'
)
_ATTR_PATTERN = re.compile(r'(\w+)="([^"]*)"')


class RegexToolCallParser:
    def parse(self, text: str) -> ToolCall | None:
        stripped = text.strip()
        if not (stripped.startswith("<CALL:") and stripped.endswith(">")):
            return None
        match = _CALL_PATTERN.match(stripped)
        if not match:
            return None
        tool_name: ToolName = match.group("tool")  # type: ignore[assignment]
        attrs = dict(_ATTR_PATTERN.findall(match.group("attrs")))
        return ToolCall(name=tool_name, raw_tag=stripped, args=attrs)
