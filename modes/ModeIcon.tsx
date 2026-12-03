// modes/ModeIcon.tsx — Static Lucide icon renderer for pick mode identifiers
import {
  Dices,
  Disc,
  Flame,
  Flag,
  Gift,
  Grid3x3,
  Hash,
  Layers,
  Magnet,
  Shuffle,
  Triangle,
  Users,
} from "lucide-react";

interface ModeIconProps {
  modeId?: string;
  className?: string;
}

export function ModeIcon({ modeId, className = "h-3.5 w-3.5" }: ModeIconProps) {
  switch (modeId) {
    case "spin-wheel":
      return <Disc className={className} aria-hidden="true" />;
    case "flip-card":
      return <Layers className={className} aria-hidden="true" />;
    case "slot-machine":
      return <Grid3x3 className={className} aria-hidden="true" />;
    case "gift-box":
      return <Gift className={className} aria-hidden="true" />;
    case "duck-race":
      return <Flag className={className} aria-hidden="true" />;
    case "plinko":
      return <Triangle className={className} aria-hidden="true" />;
    case "hot-potato":
      return <Flame className={className} aria-hidden="true" />;
    case "claw-machine":
      return <Magnet className={className} aria-hidden="true" />;
    case "coin-dice":
      return <Dices className={className} aria-hidden="true" />;
    case "team-splitter":
      return <Users className={className} aria-hidden="true" />;
    case "digit-roller":
      return <Hash className={className} aria-hidden="true" />;
    default:
      return <Shuffle className={className} aria-hidden="true" />;
  }
}
