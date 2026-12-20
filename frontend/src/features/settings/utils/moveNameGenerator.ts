const ONSETS = 'bcdfghjklmnpqrstvwxz';
const NUCLEI = 'aeiou';
const CODAS = 'klmnrstxz';

function pickChar(pool: string): string {
  return pool[Math.floor(Math.random() * pool.length)];
}

function buildProceduralName(): string {
  const syllableCount = Math.random() < 0.7 ? 2 : 3;
  let word = '';

  for (let i = 0; i < syllableCount; i++) {
    const startWithVowel = i === 0 && Math.random() < 0.2;
    if (!startWithVowel) {
      word += pickChar(ONSETS);
    }
    word += pickChar(NUCLEI);
    if (i === syllableCount - 1 && Math.random() < 0.75) {
      word += pickChar(CODAS);
    }
  }

  return word[0].toUpperCase() + word.slice(1);
}

export function generateNiceMoveName(existingNames: string[]): string {
  const taken = new Set(existingNames.map((n) => n.trim().toLowerCase()));

  for (let attempt = 0; attempt < 200; attempt++) {
    const candidate = buildProceduralName();
    if (!taken.has(candidate.toLowerCase())) {
      return candidate;
    }
  }

  let index = existingNames.length + 1;
  while (taken.has(`move-${index}`)) {
    index++;
  }
  return `Move-${index}`;
}