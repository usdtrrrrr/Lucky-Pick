// app/gallery/page.tsx — Development-only route rendering the mode art gallery
import { notFound } from "next/navigation";
import { GalleryWorkbench } from "@/modes/GalleryWorkbench";

export default function GalleryPage() {
  if (process.env.NODE_ENV === "production") {
    notFound();
  }

  return <GalleryWorkbench />;
}
