from __future__ import annotations

from collections.abc import Callable

from bot_api.domain.entities import MoveValidationError, ToolCall, ToolName, ToolResult


def validate_moves(moves: list[str] | None) -> list[str]:
    if moves is None or len(moves) == 0:
        raise MoveValidationError("MOVES_REQUIRED", "Moves list is required.")
    if len(moves) < 3 or len(moves) % 2 == 0:
        raise MoveValidationError(
            "MOVES_ODD_COUNT_MIN_3",
            "Number of moves must be odd and at least 3.",
        )
    if any(not isinstance(m, str) or not m.strip() for m in moves):
        raise MoveValidationError("MOVES_EMPTY_TITLE", "Move names cannot be empty.")
    cleaned = [m.strip() for m in moves]
    if len({m.lower() for m in cleaned}) != len(cleaned):
        raise MoveValidationError(
            "MOVES_DUPLICATE_TITLE",
            "Move names must be unique (case-insensitive).",
        )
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
    t_low = target.strip().lower()
    for i, move in enumerate(moves):
        if move.lower() == t_low:
            return i
    if max_fuzzy <= 0 or len(t_low) < 3:
        return -1
    matches: list[tuple[int, int]] = []
    for i, move in enumerate(moves):
        dist = _levenshtein(t_low, move.lower())
        if dist <= max_fuzzy:
            matches.append((dist, i))
    if not matches:
        return -1
    matches.sort(key=lambda pair: pair[0])
    best_dist = matches[0][0]
    best = [idx for dist, idx in matches if dist == best_dist]
    return best[0] if len(best) == 1 else -1


ToolHandler = Callable[[list[str], ToolCall], ToolResult]


class GameRulesService:
    def __init__(self) -> None:
        self._handlers: dict[ToolName, ToolHandler] = {
            "WHAT_BEATS": self._what_beats,
            "WHAT_DEFEATS": self._what_defeats,
            "COMPARE": self._compare,
            "LIST_MOVES": self._list_moves,
        }

    def execute_tool(self, moves: list[str], call: ToolCall) -> ToolResult:
        valid_moves = validate_moves(moves)
        handler = self._handlers.get(call.name)
        if handler is None:
            raise ValueError(f"Unsupported tool call: {call.name}")
        return handler(valid_moves, call)

    def _what_beats(self, moves: list[str], call: ToolCall) -> ToolResult:
        n = len(moves)
        half = n // 2
        avail = ", ".join(moves)
        req = call.args.get("move", "")
        idx = find_move_index(moves, req)
        if idx < 0:
            tag = f'<RESULT:WHAT_BEATS found="false" move="{req}" available="{avail}">'
            return ToolResult(
                name=call.name,
                found=False,
                raw_tag=tag,
                payload={"found": False, "requestedMove": req, "winners": [], "totalMoves": n, "availableMoves": moves},
            )
        canon = moves[idx]
        winners = [moves[(idx + step) % n] for step in range(1, half + 1)]
        tag = f'<RESULT:WHAT_BEATS found="true" move="{canon}" winners="{", ".join(winners)}">'
        return ToolResult(
            name=call.name,
            found=True,
            raw_tag=tag,
            payload={"found": True, "move": canon, "moveIndex": idx, "winners": winners, "totalMoves": n, "availableMoves": moves},
        )

    def _what_defeats(self, moves: list[str], call: ToolCall) -> ToolResult:
        n = len(moves)
        half = n // 2
        avail = ", ".join(moves)
        req = call.args.get("move", "")
        idx = find_move_index(moves, req)
        if idx < 0:
            tag = f'<RESULT:WHAT_DEFEATS found="false" move="{req}" available="{avail}">'
            return ToolResult(
                name=call.name,
                found=False,
                raw_tag=tag,
                payload={"found": False, "requestedMove": req, "defeated": [], "totalMoves": n, "availableMoves": moves},
            )
        canon = moves[idx]
        defeated = [moves[(idx - step + n) % n] for step in range(1, half + 1)]
        tag = f'<RESULT:WHAT_DEFEATS found="true" move="{canon}" defeated="{", ".join(defeated)}">'
        return ToolResult(
            name=call.name,
            found=True,
            raw_tag=tag,
            payload={"found": True, "move": canon, "moveIndex": idx, "defeated": defeated, "totalMoves": n, "availableMoves": moves},
        )

    def _compare(self, moves: list[str], call: ToolCall) -> ToolResult:
        n = len(moves)
        half = n // 2
        avail = ", ".join(moves)
        req_a = call.args.get("a", "")
        req_b = call.args.get("b", "")
        ia = find_move_index(moves, req_a)
        ib = find_move_index(moves, req_b)
        missing: list[str] = []
        if ia < 0:
            missing.append(req_a)
        if ib < 0:
            missing.append(req_b)
        if missing:
            tag = f'<RESULT:COMPARE found="false" missing="{", ".join(missing)}" available="{avail}">'
            return ToolResult(
                name=call.name,
                found=False,
                raw_tag=tag,
                payload={"found": False, "moveA": req_a, "moveB": req_b, "missingMoves": missing, "outcome": None, "winner": None, "loser": None, "availableMoves": moves},
            )
        ca, cb = moves[ia], moves[ib]
        diff = (ia - ib + n) % n
        if diff == 0:
            tag = f'<RESULT:COMPARE found="true" a="{ca}" b="{cb}" outcome="Draw">'
            return ToolResult(
                name=call.name,
                found=True,
                raw_tag=tag,
                payload={"found": True, "moveA": ca, "moveB": cb, "outcome": "Draw", "winner": None, "loser": None, "availableMoves": moves},
            )
        outcome = "Win" if diff <= half else "Lose"
        winner, loser = (ca, cb) if outcome == "Win" else (cb, ca)
        tag = f'<RESULT:COMPARE found="true" a="{ca}" b="{cb}" outcome="{outcome}" winner="{winner}" loser="{loser}">'
        return ToolResult(
            name=call.name,
            found=True,
            raw_tag=tag,
            payload={"found": True, "moveA": ca, "moveB": cb, "outcome": outcome, "winner": winner, "loser": loser, "availableMoves": moves},
        )

    def _list_moves(self, moves: list[str], call: ToolCall) -> ToolResult:
        n = len(moves)
        half = n // 2
        avail = ", ".join(moves)
        tag = f'<RESULT:LIST_MOVES count="{n}" moves="{avail}" winsPerMove="{half}">'
        return ToolResult(
            name=call.name,
            found=True,
            raw_tag=tag,
            payload={
                "count": n,
                "moves": moves,
                "winsPerMove": half,
                "winProbability": round(half / n, 4),
                "loseProbability": round(half / n, 4),
                "drawProbability": round(1 / n, 4),
            },
        )
