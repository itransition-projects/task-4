export type MovesValidationError =
  | 'MOVES_ODD_COUNT_MIN_3'
  | 'MOVES_EMPTY_TITLE'
  | 'MOVES_DUPLICATE_TITLE'
  | null;

export function validateMovesList(moves: string[]): MovesValidationError {
  if (moves.length < 3 || moves.length % 2 === 0) {
    return 'MOVES_ODD_COUNT_MIN_3';
  }

  if (moves.some((m) => m.trim().length === 0)) {
    return 'MOVES_EMPTY_TITLE';
  }

  const unique = new Set(moves.map((m) => m.trim().toLowerCase()));
  if (unique.size !== moves.length) {
    return 'MOVES_DUPLICATE_TITLE';
  }

  return null;
}

export function getMovesBeatenBy(moves: string[], index: number): string[] {
  const n = moves.length;
  if (n < 3 || n % 2 === 0) return [];

  const half = Math.floor(n / 2);
  const beaten: string[] = [];

  for (let step = 1; step <= half; step++) {
    const targetIdx = (index - step + n) % n;
    const name = moves[targetIdx].trim();
    if (name) beaten.push(name);
  }

  return beaten;
}
