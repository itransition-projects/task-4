from __future__ import annotations

from typing import Protocol

from bot_api.domain.entities import ToolCall, ToolResult


class LlmEngine(Protocol):
    def generate(
        self,
        prompt: str,
        *,
        max_new_tokens: int = 160,
        do_sample: bool = False,
        temperature: float = 0.25,
        top_p: float = 0.9,
    ) -> str: ...


class ToolCallParser(Protocol):
    def parse(self, text: str) -> ToolCall | None: ...


class RulesPort(Protocol):
    def execute_tool(self, moves: list[str], call: ToolCall) -> ToolResult: ...
