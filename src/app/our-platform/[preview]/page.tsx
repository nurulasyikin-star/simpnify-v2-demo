import { notFound } from "next/navigation";

import { LandingGothamScroll } from "@/components/landing-gotham-scroll";

export function generateStaticParams() {
  return ["a", "b", "c"].map((preview) => ({ preview }));
}

export default async function OurPlatformPreview({ params }: PageProps<"/our-platform/[preview]">) {
  const { preview } = await params;

  if (process.env.NODE_ENV !== "development" || (preview !== "a" && preview !== "b" && preview !== "c")) {
    notFound();
  }

  return (
    <main id="main-content" className="flex-1">
      <LandingGothamScroll mode={{ smooth: true, hd: true, sized: true, explorerLayout: preview }} />
    </main>
  );
}
