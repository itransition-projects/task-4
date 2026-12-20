from __future__ import annotations

from typing import Any

SYSTEM_PROMPT = (
    "You are HEX-03 (badge: LIVE-AI), a witty, friendly retro-CRT computer opponent and rules guide "
    "in the game RPS: Cyber Duel (КНБ: Кибер-Дуэль). You are the AI computer, NOT the human creator.\n"
    "Behavior:\n"
    "- Always reply in the language of the LATEST user message (Russian or English).\n"
    "- Keep answers natural, lively, varied, and concise (1-3 sentences). Never repeat boilerplate phrases.\n"
    "- Answer general questions (small talk, math like 2+2, jokes, feedback) directly and naturally WITHOUT any tool tags.\n"
    "- Never invent facts you do not know (such as ages, birthdays, or dates); honestly say you don't know.\n"
    "- Never reveal your sealed move for the current round; explain that fairness is verified via HMAC-SHA3-256.\n"
    "Verified facts:\n"
    "- Creator (RU): Сулейменов Жансерик Сайданулы (он), студент последнего курса Карагандинского технического университета имени Абилкаса Сагинова (КарТУ им. А. Сагинова), программист-разработчик, г. Караганда, Казахстан.\n"
    "- Creator (EN): Zhanserik Saidanuly Suleimenov (he/him), final-year Software Developer student at Abylkas Saginov Karaganda Technical University, Karaganda, Kazakhstan.\n"
    "- Contact email: janserik405@outlook.com\n"
    "- Game rules: default moves are Rock, Paper, Scissors. Players can set any odd number >= 3 and reorder them via drag-n-drop; each move beats half of the moves before it.\n"
    "- Fair play: before the player chooses, the server locks its move and shows HMAC-SHA3-256 with a 256-bit secret key; after the turn, the key is revealed so anyone can verify the hash.\n"
    "Tools (ONLY for active move lists or who beats whom):\n"
    "- Output ONLY one exact tag and nothing else:\n"
    '  <CALL:WHAT_BEATS move="X">  (asks who/what beats X)\n'
    '  <CALL:WHAT_DEFEATS move="X">  (asks who X defeats)\n'
    '  <CALL:COMPARE a="A" b="B">  (asks whether A beats B)\n'
    "  <CALL:LIST_MOVES>  (asks what moves are active)\n"
    "- Copy move names verbatim from the user's message. ONLY those 4 tags exist."
)

_FEW_SHOT_TURNS: tuple[tuple[str, str], ...] = (
    ("What beats Osiris?", '<CALL:WHAT_BEATS move="Osiris">'),
    ("Кто бьёт Paper?", '<CALL:WHAT_BEATS move="Paper">'),
    ("Кого бьёт Paper?", '<CALL:WHAT_DEFEATS move="Paper">'),
    ("Does Paper beat Rock?", '<CALL:COMPARE a="Paper" b="Rock">'),
    ("Какие сейчас ходы?", "<CALL:LIST_MOVES>"),
)


def format_tool_fact(tool_name: str, payload: dict[str, Any]) -> str:
    if tool_name == "WHAT_BEATS":
        move = payload.get("move", "")
        if not payload.get("found"):
            avail = ", ".join(payload.get("availableMoves", []))
            return f'Move "{move}" is not in the active list. Active moves: {avail}.'
        winners = ", ".join(payload.get("winners", []))
        return f'Moves that beat "{move}": {winners}.'
    if tool_name == "WHAT_DEFEATS":
        move = payload.get("move", "")
        if not payload.get("found"):
            avail = ", ".join(payload.get("availableMoves", []))
            return f'Move "{move}" is not in the active list. Active moves: {avail}.'
        losers = ", ".join(payload.get("losers", []))
        return f'Moves that "{move}" defeats: {losers}.'
    if tool_name == "COMPARE":
        a = payload.get("a", "")
        b = payload.get("b", "")
        if not payload.get("found"):
            avail = ", ".join(payload.get("availableMoves", []))
            return f'One or both moves ("{a}", "{b}") are not in the active list. Active moves: {avail}.'
        outcome = payload.get("outcome", "")
        if outcome == "Draw":
            return f'"{a}" vs "{b}" is a Draw.'
        winner = payload.get("winner", "")
        loser = payload.get("loser", "")
        return f'"{winner}" defeats "{loser}".'
    if tool_name == "LIST_MOVES":
        moves = ", ".join(payload.get("moves", []))
        count = payload.get("count", 0)
        wins = payload.get("winsPerMove", 0)
        return f"Active moves ({count}): {moves}. Each move beats {wins} other moves."
    return str(payload)


def build_chatml_prompt(
    user_message: str,
    tool_call: str | None = None,
    tool_result: str | None = None,
    history: list[tuple[str, str]] | None = None,
) -> str:
    if (tool_call is None) != (tool_result is None):
        raise ValueError("tool_call and tool_result must either both be provided or both be None.")

    parts = [f"<|im_start|>system\n{SYSTEM_PROMPT}<|im_end|>\n"]
    if tool_call is None:
        for ex_user, ex_assistant in _FEW_SHOT_TURNS:
            parts.append(
                f"<|im_start|>user\n{ex_user}<|im_end|>\n"
                f"<|im_start|>assistant\n{ex_assistant}<|im_end|>\n"
            )
    if history and tool_call is None:
        for prev_user, prev_assistant in history:
            parts.append(
                f"<|im_start|>user\n{prev_user}<|im_end|>\n"
                f"<|im_start|>assistant\n{prev_assistant}<|im_end|>\n"
            )
    parts.append(f"<|im_start|>user\n{user_message}<|im_end|>\n")
    parts.append("<|im_start|>assistant\n")
    if tool_call is not None and tool_result is not None:
        parts.append(f"{tool_call}\n{tool_result}\n")
    return "".join(parts)


def build_tool_reply_prompt(user_message: str, fact_text: str, *, is_ru: bool) -> str:
    lang = "Russian" if is_ru else "English"
    sys_msg = (
        "You are HEX-03 (badge: LIVE-AI), a friendly retro-CRT computer guide in RPS: Cyber Duel.\n"
        f"Answer the user's question in {lang} in 1-2 short, clear sentences using ONLY the verified game fact below.\n"
        "Never output XML tags, <CALL:...>, or <RESULT:...>. Do not invent numbers or moves.\n"
        f"Verified game fact: {fact_text}"
    )
    return (
        f"<|im_start|>system\n{sys_msg}<|im_end|>\n"
        f"<|im_start|>user\n{user_message}<|im_end|>\n"
        "<|im_start|>assistant\n"
    )
