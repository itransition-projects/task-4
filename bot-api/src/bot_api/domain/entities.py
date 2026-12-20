from __future__ import annotations

from dataclasses import dataclass, field
from typing import Any, Literal

ToolName = Literal["WHAT_BEATS", "WHAT_DEFEATS", "COMPARE", "LIST_MOVES"]


class MoveValidationError(ValueError):
    def __init__(self, code: str, message: str) -> None:
        super().__init__(message)
        self.code = code
        self.message = message


@dataclass(frozen=True)
class ToolCall:
    name: ToolName
    raw_tag: str
    args: dict[str, str] = field(default_factory=dict)


@dataclass(frozen=True)
class ToolResult:
    name: ToolName
    found: bool
    raw_tag: str
    payload: dict[str, Any]


@dataclass(frozen=True)
class ChatTurnResult:
    reply: str
    tool_used: ToolName | None = None
    tool_call: str | None = None
    tool_result: str | None = None
    tool_payload: dict[str, Any] | None = None
