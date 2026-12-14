import { type ReactNode, Suspense } from "react";
import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";
import { MascotGuide } from "@/components/shared/mascot-guide";

export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <Navbar />
      <div className="flex flex-1 flex-col">{children}</div>
      <Footer />
      <Suspense fallback={null}>
        <MascotGuide />
      </Suspense>
    </>
  );
}
