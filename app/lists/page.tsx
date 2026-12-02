import type { Metadata } from "next";
import { AppShell, ListManager } from "@/components";

export const metadata: Metadata = {
  title: "Lists — lucky-pick",
  description:
    "Create, rename, and delete pick lists, and manage weighted items individually or via bulk paste.",
};

export default function ListsPage() {
  return (
    <AppShell>
      <ListManager />
    </AppShell>
  );
}
