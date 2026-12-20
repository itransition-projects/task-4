import { RoomBackground } from '../../../shared/assets/backgrounds/RoomBackground';
import {
  HandshakeSprite,
  LivingPcSprite,
  PcHandSprite,
  PlayerHandSprite,
  type HandPose,
  type HandVisibility,
  type PcMood,
} from '../assets';

interface ArenaSceneProps {
  pcMood: PcMood;
  pcPose: HandPose;
  pcCustomMoveLabel?: string;
  playerPose: HandPose;
  playerMoveLabel?: string;
  isWritingCustom?: boolean;
  handVisibility: HandVisibility;
  isHandshake: boolean;
  topLabel?: string;
}

const LAYER_CLASS = 'pointer-events-none absolute inset-0 block h-full w-full';

export function ArenaScene({
  pcMood,
  pcPose,
  pcCustomMoveLabel,
  playerPose,
  playerMoveLabel,
  isWritingCustom = false,
  handVisibility,
  isHandshake,
  topLabel = '',
}: ArenaSceneProps) {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden max-md:portrait:flex max-md:portrait:items-center max-md:portrait:justify-center max-md:portrait:bg-[radial-gradient(circle_at_20%_25%,rgba(120,14,42,0.45),transparent_55%),radial-gradient(circle_at_85%_30%,rgba(10,95,62,0.38),transparent_55%),linear-gradient(180deg,#1a0714_0%,#0b0812_65%,#09060d_100%)]">
      <div className="relative h-full w-full max-md:portrait:-mt-12 max-md:portrait:h-auto max-md:portrait:w-[134vw] max-md:portrait:min-w-[134vw] max-md:portrait:shrink-0 max-md:portrait:aspect-[16/9]">
        <RoomBackground className={LAYER_CLASS} />
        <LivingPcSprite
          className={LAYER_CLASS}
          mood={pcMood}
          topLabel={topLabel}
          customMoveLabel={pcCustomMoveLabel}
        />

        {isHandshake ? (
          <HandshakeSprite className={LAYER_CLASS} />
        ) : (
          <>
            <PcHandSprite className={LAYER_CLASS} pose={pcPose} />
            <PlayerHandSprite
              className={LAYER_CLASS}
              pose={playerPose}
              visibility={handVisibility}
              moveLabel={playerMoveLabel}
              isWriting={isWritingCustom}
            />
          </>
        )}

        <div className="pointer-events-none absolute inset-x-0 top-0 hidden h-10 bg-gradient-to-b from-[#160713] to-transparent max-md:portrait:block" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 hidden h-12 bg-gradient-to-t from-[#09060d] to-transparent max-md:portrait:block" />
      </div>
    </div>
  );
}