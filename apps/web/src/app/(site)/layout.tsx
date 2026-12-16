import { type ReactNode, Suspense } from "react";
import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";
import { MascotGuide } from "@/components/shared/mascot-guide";
import { OnboardingTour } from "@/components/shared/onboarding-tour";

export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <Navbar />
      <div className="flex flex-1 flex-col">{children}</div>
      <Footer />
      <Suspense fallback={null}>
        <MascotGuide />
        <OnboardingTour />
      </Suspense>
    </>
  );
}
