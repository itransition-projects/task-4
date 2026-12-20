from __future__ import annotations

import re

from bot_api.application.interfaces import LlmEngine, RulesPort, ToolCallParser
from bot_api.application.prompts import (
    build_chatml_prompt,
    build_tool_reply_prompt,
    format_tool_fact,
)
from bot_api.domain.entities import ChatTurnResult
from bot_api.domain.rules import validate_moves

_CYRILLIC_RE = re.compile(r"[\u0400-\u04ff]")
_TAG_STRIP_RE = re.compile(r"<(?:CALL|RESULT):[^>]*>")


def _strip_tags(text: str) -> str:
    return _TAG_STRIP_RE.sub("", text).strip()


def _unknown_tag_fallback(user_message: str, raw_output: str, moves: list[str]) -> str:
    cleaned = _strip_tags(raw_output)
    if cleaned:
        return cleaned
    is_ru = bool(_CYRILLIC_RE.search(user_message))
    upper = raw_output.upper()
    if "HMAC" in upper or "SECRET" in upper or "KEY" in upper:
        if is_ru:
            return (
                "Текущий HMAC-SHA3-256 уже светится в верхней панели арены! "
                "А секретный ключ и мой ход откроются только после того, как ты сделаешь свой выбор."
            )
        return (
            "The current round's HMAC-SHA3-256 is right in the top bar of the arena! "
            "The secret key and my move unlock only after you pick yours."
        )
    avail = ", ".join(moves)
    if is_ru:
        return f"Не совсем понял запрос — уточни вопрос или назови ход. Активные ходы: {avail}."
    return f"I didn't quite catch that — rephrase or name a move explicitly. Active moves: {avail}."


class ChatOrchestratorUseCase:
    def __init__(
        self,
        llm: LlmEngine,
        parser: ToolCallParser,
        rules: RulesPort,
        *,
        max_new_tokens: int = 160,
        default_temperature: float = 0.25,
    ) -> None:
        self._llm = llm
        self._parser = parser
        self._rules = rules
        self._max_new_tokens = max_new_tokens
        self._default_temperature = default_temperature

    def execute(
        self,
        message: str,
        moves: list[str],
        *,
        history: list[tuple[str, str]] | None = None,
        temperature: float | None = None,
    ) -> ChatTurnResult:
        valid_moves = validate_moves(moves)
        clean_msg = message.strip()
        if not clean_msg:
            raise ValueError("Message cannot be empty.")

        temp = self._default_temperature if temperature is None else temperature
        do_sample = temp > 0.0

        p1_prompt = build_chatml_prompt(clean_msg)
        p1_out = self._llm.generate(
            p1_prompt,
            max_new_tokens=self._max_new_tokens,
            do_sample=False,
        )

        call = self._parser.parse(p1_out)
        if call is None:
            if "<CALL:" in p1_out or "<RESULT:" in p1_out:
                return ChatTurnResult(reply=_unknown_tag_fallback(clean_msg, p1_out, valid_moves))

            if history:
                static_prompt = build_chatml_prompt(clean_msg, history=history)
                reply = self._llm.generate(
                    static_prompt,
                    max_new_tokens=self._max_new_tokens,
                    do_sample=do_sample,
                    temperature=temp,
                    top_p=0.9,
                )
                if "<CALL:" in reply or "<RESULT:" in reply:
                    reply = _unknown_tag_fallback(clean_msg, reply, valid_moves)
            else:
                reply = p1_out
            return ChatTurnResult(reply=reply)

        result = self._rules.execute_tool(valid_moves, call)
        fact_text = format_tool_fact(call.name, result.payload)
        p2_prompt = build_tool_reply_prompt(
            clean_msg,
            fact_text,
            is_ru=bool(_CYRILLIC_RE.search(clean_msg)),
        )
        reply = self._llm.generate(
            p2_prompt,
            max_new_tokens=self._max_new_tokens,
            do_sample=do_sample,
            temperature=min(temp, 0.3),
            top_p=0.9,
        )
        if "<CALL:" in reply or "<RESULT:" in reply:
            reply = _unknown_tag_fallback(clean_msg, reply, valid_moves)

        return ChatTurnResult(
            reply=reply,
            tool_used=call.name,
            tool_call=call.raw_tag,
            tool_result=result.raw_tag,
            tool_payload=result.payload,
        )
