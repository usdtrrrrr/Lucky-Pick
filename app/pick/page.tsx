import type { Metadata } from "next";
import { AppShell } from "@/components";
import { PickWorkspace } from "@/modes";

export const metadata: Metadata = {
  title: "Pick — lucky-pick",
  description:
    "Select a saved pool, run a weighted random draw, and record every pick in history.",
};

export default function PickPage() {
  return (
    <AppShell viewportLocked>
      <PickWorkspace />
    </AppShell>
  );
}
