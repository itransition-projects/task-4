export { HandshakeSprite } from './handshake/HandshakeSprite';
export type { HandshakeSpriteProps } from './handshake/HandshakeSprite';

export { LivingPcSprite } from './pc/LivingPcSprite';
export type { LivingPcSpriteProps, PcMood } from './pc/LivingPcSprite';

export { PcHandSprite } from './pc/PcHandSprite';
export type { HandPose, PcHandSpriteProps } from './pc/PcHandSprite';

export { PlayerHandSprite } from './player/PlayerHandSprite';
export type { HandVisibility, PlayerHandSpriteProps } from './player/PlayerHandSprite';

import type { HandPose } from './pc/PcHandSprite';

export function resolveMovePose(move: string): HandPose {
  const normalized = move.trim().toLowerCase();
  if (normalized === 'rock') return 'rock';
  if (normalized === 'paper') return 'paper';
  if (normalized === 'scissors') return 'scissors';
  return 'custom';
}
