const NICE_MOVE_NAMES = [
  'Osiris',
  'Fire',
  'Borg',
  'Chronos',
  'Valkyrie',
  'Nova',
  'Kraken',
  'Mirage',
  'Titan',
  'Zephyr',
  'Phantom',
  'Aether',
  'Solaris',
  'Vortex',
  'Draco',
  'Nebula',
  'Hydra',
  'Kitsune',
  'Orion',
  'Eclipse',
  'Golem',
  'Phoenix',
  'Spectre',
  'Zenith',
  'Spock',
  'Lizard',
  'Lightning',
  'Shadow',
  'Laser',
  'Plasma',
  'Tempest',
  'Samurai',
  'Cyborg',
  'Frost',
  'Viper',
  'Atlas',
];

const ADJECTIVES = [
  'Neon',
  'Cyber',
  'Astral',
  'Crimson',
  'Emerald',
  'Solar',
  'Void',
  'Iron',
  'Hyper',
  'Quantum',
];

export function generateNiceMoveName(existingNames: string[]): string {
  const taken = new Set(existingNames.map((n) => n.trim().toLowerCase()));

  const available = NICE_MOVE_NAMES.filter(
    (name) => !taken.has(name.toLowerCase()),
  );

  if (available.length > 0) {
    return available[Math.floor(Math.random() * available.length)];
  }

  for (let attempt = 0; attempt < 100; attempt++) {
    const adj = ADJECTIVES[Math.floor(Math.random() * ADJECTIVES.length)];
    const base =
      NICE_MOVE_NAMES[Math.floor(Math.random() * NICE_MOVE_NAMES.length)];
    const candidate = `${adj} ${base}`;
    if (!taken.has(candidate.toLowerCase())) {
      return candidate;
    }
  }

  return `Omega ${existingNames.length + 1}`;
}