"use client";

import dynamic from "next/dynamic";

const ArchitectureViewer = dynamic(
  () => import("@/components/ArchitectureViewer"),
  { ssr: false }
);

export default function Home() {
  return <ArchitectureViewer />;
}
