from __future__ import annotations

import re

from bot_api.application.interfaces import LlmEngine, RulesPort, ToolCallParser
from bot_api.application.prompts import (
    build_chatml_prompt,
    format_tool_fact,
)
from bot_api.domain.entities import ChatTurnResult, ToolCall
from bot_api.domain.rules import validate_moves

_CYRILLIC_RE = re.compile(r"[\u0400-\u04ff]")
_TAG_STRIP_RE = re.compile(r"<(?:CALL|RESULT):[^>]*>")

_LIST_MOVES_RE = re.compile(
    r"(?:доступн\w*|активн\w*|текущ\w*|какие|покажи|список|all|active|available|current|list|show).{0,25}(?:ход|moves?)"
    r"|(?:ход\w*|moves?).{0,25}(?:доступн\w*|активн\w*|текущ\w*|есть|список|available|active|current|list)",
    re.IGNORECASE,
)
_RU_WHO_BEATS_RE = re.compile(
    r"(?:кто|что|какой\s+ход|какие\s+ходы)\s+(?:бь[её]т|побежда\w*|выигрыва\w*|сильне\w*|контрит)\s+([^\s?!.,;:]+)",
    re.IGNORECASE,
)
_RU_LOSE_TO_RE = re.compile(
    r"(?:от\s+кого|кому)\s+(?:проигра\w*|уступа\w*)\s+([^\s?!.,;:]+)",
    re.IGNORECASE,
)
_RU_WHAT_DEFEATS_RE = re.compile(
    r"(?:кого|что)\s+(?:бь[её]т|побежда\w*|выигрыва\w*|контрит)\s+([^\s?!.,;:]+)",
    re.IGNORECASE,
)
_EN_WHO_BEATS_RE = re.compile(
    r"(?:what|who|which\s+move)\s+(?:beats?|wins?\s+against|defeats?|counters?)\s+([^\s?!.,;:]+)",
    re.IGNORECASE,
)
_EN_WHAT_DEFEATS_RE = re.compile(
    r"(?:what|who)\s+does\s+([^\s?!.,;:]+)\s+(?:beat|win\s+against|defeat|counter)",
    re.IGNORECASE,
)
_EN_COMPARE_RE = re.compile(
    r"(?:does|can|will)\s+([^\s?!.,;:]+)\s+(?:beat|defeat|win\s+against)\s+([^\s?!.,;:]+)",
    re.IGNORECASE,
)
_RU_COMPARE_RE = re.compile(
    r"([^\s?!.,;:]+)\s+(?:побед\w*|бь[её]т|выигра\w*)\s+([^\s?!.,;:]+)",
    re.IGNORECASE,
)


def _match_known_move(token: str, moves: list[str]) -> str | None:
    low = token.strip("\"'«»`()").lower()
    for m in moves:
        if m.lower() == low:
            return m
    return None


def _route_tool_call(message: str, moves: list[str]) -> ToolCall | None:
    m_cmp = _EN_COMPARE_RE.search(message)
    if m_cmp:
        a = _match_known_move(m_cmp.group(1), moves) or m_cmp.group(1).strip("\"'«»`()")
        b = _match_known_move(m_cmp.group(2), moves) or m_cmp.group(2).strip("\"'«»`()")
        return ToolCall(name="COMPARE", raw_tag=f'<CALL:COMPARE a="{a}" b="{b}">', args={"a": a, "b": b})

    m_en_def = _EN_WHAT_DEFEATS_RE.search(message)
    if m_en_def:
        mv = _match_known_move(m_en_def.group(1), moves) or m_en_def.group(1).strip("\"'«»`()")
        return ToolCall(name="WHAT_DEFEATS", raw_tag=f'<CALL:WHAT_DEFEATS move="{mv}">', args={"move": mv})

    m_en_beat = _EN_WHO_BEATS_RE.search(message)
    if m_en_beat:
        mv = _match_known_move(m_en_beat.group(1), moves) or m_en_beat.group(1).strip("\"'«»`()")
        return ToolCall(name="WHAT_BEATS", raw_tag=f'<CALL:WHAT_BEATS move="{mv}">', args={"move": mv})

    m_ru_def = _RU_WHAT_DEFEATS_RE.search(message)
    if m_ru_def:
        mv = _match_known_move(m_ru_def.group(1), moves) or m_ru_def.group(1).strip("\"'«»`()")
        return ToolCall(name="WHAT_DEFEATS", raw_tag=f'<CALL:WHAT_DEFEATS move="{mv}">', args={"move": mv})

    m_ru_beat = _RU_WHO_BEATS_RE.search(message) or _RU_LOSE_TO_RE.search(message)
    if m_ru_beat:
        mv = _match_known_move(m_ru_beat.group(1), moves) or m_ru_beat.group(1).strip("\"'«»`()")
        return ToolCall(name="WHAT_BEATS", raw_tag=f'<CALL:WHAT_BEATS move="{mv}">', args={"move": mv})

    m_ru_cmp = _RU_COMPARE_RE.search(message)
    if m_ru_cmp:
        a = _match_known_move(m_ru_cmp.group(1), moves)
        b = _match_known_move(m_ru_cmp.group(2), moves)
        if a and b:
            return ToolCall(name="COMPARE", raw_tag=f'<CALL:COMPARE a="{a}" b="{b}">', args={"a": a, "b": b})

    if _LIST_MOVES_RE.search(message):
        return ToolCall(name="LIST_MOVES", raw_tag="<CALL:LIST_MOVES>", args={})

    return None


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


def _format_grounded_tool_reply(
    tool_name: str,
    payload: dict,
    *,
    is_ru: bool,
) -> str:
    if tool_name == "LIST_MOVES":
        moves = ", ".join(payload.get("moves", []))
        count = payload.get("count", 0)
        wins = payload.get("winsPerMove", 0)
        if is_ru:
            return f"Сейчас активно {count} ходов: {moves}. Каждый ход побеждает {wins} других."
        return f"There are {count} active moves right now: {moves}. Each move beats {wins} others."
    if tool_name == "WHAT_BEATS":
        move = payload.get("move", "")
        if not payload.get("found"):
            avail = ", ".join(payload.get("availableMoves", []))
            return (
                f"Хода «{move}» сейчас нет на арене. Доступны: {avail}."
                if is_ru
                else f'Move "{move}" is not active right now. Available: {avail}.'
            )
        winners = ", ".join(payload.get("winners", []))
        if is_ru:
            return f"Против {move} побеждают: {winners}."
        return f"To beat {move}, pick: {winners}."
    if tool_name == "WHAT_DEFEATS":
        move = payload.get("move", "")
        if not payload.get("found"):
            avail = ", ".join(payload.get("availableMoves", []))
            return (
                f"Хода «{move}» сейчас нет на арене. Доступны: {avail}."
                if is_ru
                else f'Move "{move}" is not active right now. Available: {avail}.'
            )
        defeated = ", ".join(payload.get("defeated", []))
        if is_ru:
            return f"{move} побеждает: {defeated}."
        return f"{move} defeats: {defeated}."
    if tool_name == "COMPARE":
        a = payload.get("moveA") or payload.get("a", "")
        b = payload.get("moveB") or payload.get("b", "")
        if not payload.get("found"):
            avail = ", ".join(payload.get("availableMoves", []))
            return (
                f"Не нашёл один из ходов ({a}, {b}). Доступны: {avail}."
                if is_ru
                else f"Couldn't find both moves ({a}, {b}). Available: {avail}."
            )
        outcome = payload.get("outcome", "")
        if outcome == "Draw":
            return f"{a} vs {b} — ничья!" if is_ru else f"{a} vs {b} is a draw!"
        winner = payload.get("winner", "")
        loser = payload.get("loser", "")
        if is_ru:
            return f"{winner} побеждает {loser}!"
        return f"{winner} beats {loser}!"
    return format_tool_fact(tool_name, payload)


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

        call = _route_tool_call(clean_msg, valid_moves)
        if call is None:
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
        reply = _format_grounded_tool_reply(
            call.name,
            result.payload,
            is_ru=bool(_CYRILLIC_RE.search(clean_msg)),
        )

        return ChatTurnResult(
            reply=reply,
            tool_used=call.name,
            tool_call=call.raw_tag,
            tool_result=result.raw_tag,
            tool_payload=result.payload,
        )
