import { Volume2, VolumeX } from "lucide-react";
import { useCelebration } from "@/hooks";
import { Button } from "./ui/Button";

export function SoundToggle() {
  const { isMuted, toggleMute } = useCelebration();

  return (
    <Button
      variant="secondary"
      size="sm"
      onClick={toggleMute}
      aria-pressed={isMuted}
      aria-label={isMuted ? "Unmute sound effects" : "Mute sound effects"}
      icon={
        isMuted ? (
          <VolumeX className="h-3.5 w-3.5 text-rose-500" aria-hidden="true" />
        ) : (
          <Volume2 className="h-3.5 w-3.5 text-amber-500" aria-hidden="true" />
        )
      }
    >
      <span>{isMuted ? "Muted" : "Sound"}</span>
    </Button>
  );
}
