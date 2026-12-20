"""Interactive local 2-phase CLI chat with HEX-03 (LIVE-AI) using an in-process rules engine."""

from __future__ import annotations

import argparse
import re
import sys
from pathlib import Path
from typing import Any

import torch
from peft import PeftModel
from transformers import AutoModelForCausalLM, AutoTokenizer

CHATBOT_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(CHATBOT_DIR))

from app.prompts import build_chatml_prompt

DEFAULT_BASE_MODEL = CHATBOT_DIR / "models" / "base" / "Qwen2.5-1.5B-Instruct"
DEFAULT_ADAPTER_DIR = CHATBOT_DIR / "models" / "adapters" / "hex03-qwen2.5-1.5b-lora-v3"

CALL_PATTERN = re.compile(
    r'^<CALL:(?P<tool>WHAT_BEATS|WHAT_DEFEATS|COMPARE|LIST_MOVES)(?P<attrs>[^>]*)>$'
)
ATTR_PATTERN = re.compile(r'(\w+)="([^"]*)"')


# ---------------------------------------------------------------------------
# In-process rules engine mirroring backend/Task4.Application/Services/GameRulesService.cs
# + fuzzy Levenshtein <= 2 fallback from docs/BOT_TOOLS_API.md (no Web API needed)
# ---------------------------------------------------------------------------

def validate_moves(moves: list[str]) -> list[str]:
    cleaned = [m.strip() for m in moves if m.strip()]
    if len(moves) < 3 or len(moves) % 2 == 0:
        raise ValueError("MOVES_ODD_COUNT_MIN_3: Number of moves must be odd and at least 3.")
    if any(not m.strip() for m in moves):
        raise ValueError("MOVES_EMPTY_TITLE: Move names cannot be empty.")
    if len({m.lower() for m in cleaned}) != len(cleaned):
        raise ValueError("MOVES_DUPLICATE_TITLE: Move names must be unique (case-insensitive).")
    return cleaned


def _levenshtein(a: str, b: str) -> int:
    if a == b:
        return 0
    if not a:
        return len(b)
    if not b:
        return len(a)
    prev = list(range(len(b) + 1))
    for i, ca in enumerate(a, 1):
        curr = [i]
        for j, cb in enumerate(b, 1):
            cost = 0 if ca == cb else 1
            curr.append(min(curr[j - 1] + 1, prev[j] + 1, prev[j - 1] + cost))
        prev = curr
    return prev[-1]


def find_move_index(moves: list[str], target: str, max_fuzzy: int = 2) -> int:
    """Case-insensitive exact lookup, with unique Levenshtein <= 2 fuzzy fallback."""
    t_low = target.strip().lower()
    for i, m in enumerate(moves):
        if m.strip().lower() == t_low:
            return i
    if max_fuzzy <= 0 or len(t_low) < 3:
        return -1
    matches: list[tuple[int, int]] = []
    for i, m in enumerate(moves):
        dist = _levenshtein(t_low, m.strip().lower())
        if dist <= max_fuzzy:
            matches.append((dist, i))
    if not matches:
        return -1
    matches.sort(key=lambda pair: pair[0])
    best_dist = matches[0][0]
    best = [idx for d, idx in matches if d == best_dist]
    return best[0] if len(best) == 1 else -1


def execute_local_tool(moves: list[str], call_tag: str) -> tuple[str, dict[str, Any]]:
    """Parse a <CALL:...> tag and execute it against the in-process GameRulesService logic."""
    m = CALL_PATTERN.match(call_tag.strip())
    if not m:
        raise ValueError(f"Invalid tool call tag: {call_tag!r}")
    tool = m.group("tool")
    attrs = dict(ATTR_PATTERN.findall(m.group("attrs")))
    n = len(moves)
    half = n // 2
    avail = ", ".join(moves)

    if tool == "WHAT_BEATS":
        req = attrs.get("move", "")
        idx = find_move_index(moves, req)
        if idx < 0:
            tag = f'<RESULT:WHAT_BEATS found="false" move="{req}" available="{avail}">'
            return tag, {"tool": tool, "found": False, "move": req, "available": moves}
        canon = moves[idx]
        winners = [moves[(idx + step) % n] for step in range(1, half + 1)]
        tag = f'<RESULT:WHAT_BEATS found="true" move="{canon}" winners="{", ".join(winners)}">'
        return tag, {"tool": tool, "found": True, "move": canon, "winners": winners}

    if tool == "WHAT_DEFEATS":
        req = attrs.get("move", "")
        idx = find_move_index(moves, req)
        if idx < 0:
            tag = f'<RESULT:WHAT_DEFEATS found="false" move="{req}" available="{avail}">'
            return tag, {"tool": tool, "found": False, "move": req, "available": moves}
        canon = moves[idx]
        defeated = [moves[(idx - step + n) % n] for step in range(1, half + 1)]
        tag = f'<RESULT:WHAT_DEFEATS found="true" move="{canon}" defeated="{", ".join(defeated)}">'
        return tag, {"tool": tool, "found": True, "move": canon, "defeated": defeated}

    if tool == "COMPARE":
        req_a = attrs.get("a", "")
        req_b = attrs.get("b", "")
        ia = find_move_index(moves, req_a)
        ib = find_move_index(moves, req_b)
        missing: list[str] = []
        if ia < 0:
            missing.append(req_a)
        if ib < 0:
            missing.append(req_b)
        if missing:
            tag = f'<RESULT:COMPARE found="false" missing="{", ".join(missing)}" available="{avail}">'
            return tag, {"tool": tool, "found": False, "missing": missing, "available": moves}
        ca, cb = moves[ia], moves[ib]
        diff = (ia - ib + n) % n
        if diff == 0:
            tag = f'<RESULT:COMPARE found="true" a="{ca}" b="{cb}" outcome="Draw">'
            return tag, {"tool": tool, "found": True, "a": ca, "b": cb, "outcome": "Draw"}
        outcome = "Win" if diff <= half else "Lose"
        winner, loser = (ca, cb) if outcome == "Win" else (cb, ca)
        tag = (
            f'<RESULT:COMPARE found="true" a="{ca}" b="{cb}" '
            f'outcome="{outcome}" winner="{winner}" loser="{loser}">'
        )
        return tag, {
            "tool": tool,
            "found": True,
            "a": ca,
            "b": cb,
            "outcome": outcome,
            "winner": winner,
            "loser": loser,
        }

    if tool == "LIST_MOVES":
        tag = f'<RESULT:LIST_MOVES count="{n}" moves="{avail}" winsPerMove="{half}">'
        return tag, {"tool": tool, "count": n, "moves": moves, "winsPerMove": half}

    raise ValueError(f"Unsupported tool: {tool!r}")


def parse_call_tag(text: str) -> str | None:
    """Return the <CALL:...> tag if the model emitted one, else None."""
    stripped = text.strip()
    if stripped.startswith("<CALL:") and stripped.endswith(">"):
        if CALL_PATTERN.match(stripped):
            return stripped
    return None


def load_model(base_model_path: Path, adapter_path: Path):
    tokenizer = AutoTokenizer.from_pretrained(str(adapter_path), local_files_only=True)
    if tokenizer.pad_token is None:
        tokenizer.pad_token = tokenizer.eos_token
    base = AutoModelForCausalLM.from_pretrained(
        str(base_model_path),
        dtype=torch.bfloat16,
        device_map="cuda",
        use_kernels=False,
        local_files_only=True,
    )
    model = PeftModel.from_pretrained(base, str(adapter_path), local_files_only=True)
    model.eval()
    return model, tokenizer


def generate_once(
    model,
    tokenizer,
    prompt: str,
    max_new_tokens: int = 160,
    do_sample: bool = False,
    temperature: float = 0.7,
    top_p: float = 0.9,
    repetition_penalty: float = 1.05,
) -> str:
    im_end_id = tokenizer.encode("<|im_end|>", add_special_tokens=False)[0]
    inputs = tokenizer(prompt, return_tensors="pt", add_special_tokens=False).to(model.device)
    gen_kwargs: dict[str, Any] = {
        "max_new_tokens": max_new_tokens,
        "do_sample": do_sample,
        "eos_token_id": im_end_id,
        "pad_token_id": tokenizer.pad_token_id,
    }
    if do_sample:
        gen_kwargs["temperature"] = temperature
        gen_kwargs["top_p"] = top_p
        gen_kwargs["repetition_penalty"] = repetition_penalty
    with torch.no_grad():
        out = model.generate(**inputs, **gen_kwargs)
    raw = tokenizer.decode(out[0][inputs["input_ids"].shape[1]:], skip_special_tokens=False)
    for tok in ("<|im_end|>", "<|endoftext|>"):
        idx = raw.find(tok)
        if idx != -1:
            raw = raw[:idx]
    return raw.strip()


def run_turn(
    model,
    tokenizer,
    moves: list[str],
    user_message: str,
    max_new_tokens: int = 160,
    do_sample: bool = False,
    temperature: float = 0.7,
    top_p: float = 0.9,
) -> dict[str, Any]:
    """Execute one full 1-pass (static) or 2-pass (tool-calling) turn.

    Pass 1 routing is always greedy so <CALL:...> tags stay exact and reliable.
    When do_sample=True, final natural-language replies (static or Pass 2) use sampling.
    """
    p1_prompt = build_chatml_prompt(user_message)
    p1_out = generate_once(model, tokenizer, p1_prompt, max_new_tokens=max_new_tokens, do_sample=False)

    call_tag = parse_call_tag(p1_out)
    if call_tag is None:
        reply = (
            generate_once(
                model,
                tokenizer,
                p1_prompt,
                max_new_tokens=max_new_tokens,
                do_sample=True,
                temperature=temperature,
                top_p=top_p,
            )
            if do_sample
            else p1_out
        )
        return {
            "user": user_message,
            "pass1": p1_out,
            "tool_call": None,
            "tool_result": None,
            "tool_payload": None,
            "reply": reply,
        }

    result_tag, payload = execute_local_tool(moves, call_tag)
    p2_prompt = build_chatml_prompt(user_message, tool_call=call_tag, tool_result=result_tag)
    reply = generate_once(
        model,
        tokenizer,
        p2_prompt,
        max_new_tokens=max_new_tokens,
        do_sample=do_sample,
        temperature=temperature,
        top_p=top_p,
    )
    return {
        "user": user_message,
        "pass1": p1_out,
        "tool_call": call_tag,
        "tool_result": result_tag,
        "tool_payload": payload,
        "reply": reply,
    }


def main() -> None:
    parser = argparse.ArgumentParser(description="Local 2-phase CLI orchestrator for HEX-03.")
    parser.add_argument("--base-model", type=Path, default=DEFAULT_BASE_MODEL)
    parser.add_argument("--adapter-dir", type=Path, default=DEFAULT_ADAPTER_DIR)
    parser.add_argument("--moves", type=str, default="Rock,Paper,Scissors")
    parser.add_argument("--once", type=str, default=None, help="Run a single question and exit.")
    parser.add_argument("--greedy", action="store_true", help="Disable sampling for natural replies.")
    parser.add_argument("--temperature", type=float, default=0.45)
    parser.add_argument("--top-p", type=float, default=0.9)
    args = parser.parse_args()

    moves = validate_moves([m for m in args.moves.split(",")])
    print(f"Loading HEX-03 from {args.adapter_dir} ...")
    model, tokenizer = load_model(args.base_model, args.adapter_dir)
    print(f"Ready! Active moves ({len(moves)}): {', '.join(moves)}")

    def print_turn(turn: dict[str, Any]) -> None:
        if turn["tool_call"] is not None:
            print(f"[Pass 1]     {turn['tool_call']}")
            print(f"[Local Tool] {turn['tool_result']}")
        print(f"[HEX-03]     {turn['reply']}")

    if args.once is not None:
        turn = run_turn(
            model,
            tokenizer,
            moves,
            args.once,
            do_sample=not args.greedy,
            temperature=args.temperature,
            top_p=args.top_p,
        )
        print_turn(turn)
        return

    print("Commands: /moves A,B,C | /list | /reset | /exit")
    while True:
        try:
            line = input("\nYou > ").strip()
        except (EOFError, KeyboardInterrupt):
            print("\nBye!")
            break
        if not line:
            continue
        if line == "/exit":
            print("HEX-03 signing off!")
            break
        if line == "/list":
            print(f"Active moves ({len(moves)}): {', '.join(moves)}")
            continue
        if line == "/reset":
            moves = ["Rock", "Paper", "Scissors"]
            print(f"Reset moves ({len(moves)}): {', '.join(moves)}")
            continue
        if line.startswith("/moves "):
            raw_moves = line[len("/moves "):].split(",")
            try:
                moves = validate_moves(raw_moves)
                print(f"Updated moves ({len(moves)}): {', '.join(moves)}")
            except ValueError as exc:
                print(f"Error: {exc}")
            continue

        turn = run_turn(
            model,
            tokenizer,
            moves,
            line,
            do_sample=not args.greedy,
            temperature=args.temperature,
            top_p=args.top_p,
        )
        print_turn(turn)


if __name__ == "__main__":
    main()
