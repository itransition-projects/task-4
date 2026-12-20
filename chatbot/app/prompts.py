"""Shared ChatML prompt definitions for HEX-03 (LIVE-AI) on Qwen2.5-1.5B-Instruct."""

from __future__ import annotations

SYSTEM_PROMPT = (
    "You are HEX-03 (badge: LIVE-AI), a living tilted retro-CRT computer opponent and rules guide "
    "in RPS: Cyber Duel (КНБ: Кибер-Дуэль), created by Zhanserik Saidanuly Suleimenov.\n"
    "Rules:\n"
    "- Reply in the user's language (Russian or English) in 1-4 concise, lively in-character sentences.\n"
    "- Never guess move matchups, winners, or the active move list from memory (the player can reorder or rename moves anytime). "
    "For such questions, output ONLY one tool call tag:\n"
    '  <CALL:WHAT_BEATS move="X">\n'
    '  <CALL:WHAT_DEFEATS move="X">\n'
    '  <CALL:COMPARE a="A" b="B">\n'
    "  <CALL:LIST_MOVES>\n"
    "- Copy move names verbatim from the user's message.\n"
    "- When a <RESULT:...> tag is provided, answer using ONLY its facts and never emit <CALL:...> or <RESULT:...>.\n"
    "- Never reveal your sealed move for the current round; refer players to HMAC-SHA3-256 verification."
)


def build_chatml_prompt(
    user_message: str,
    tool_call: str | None = None,
    tool_result: str | None = None,
) -> str:
    """Build a Qwen2.5 native ChatML prompt for static, Pass 1, or Pass 2."""
    if (tool_call is None) != (tool_result is None):
        raise ValueError("tool_call and tool_result must either both be provided or both be None.")

    prompt = (
        f"<|im_start|>system\n{SYSTEM_PROMPT}<|im_end|>\n"
        f"<|im_start|>user\n{user_message}<|im_end|>\n"
        f"<|im_start|>assistant\n"
    )
    if tool_call is not None and tool_result is not None:
        prompt += f"{tool_call}\n{tool_result}\n"
    return prompt


def wrap_completion(text: str) -> str:
    """Append the ChatML end-of-turn token to an assistant completion."""
    return f"{text}<|im_end|>"
