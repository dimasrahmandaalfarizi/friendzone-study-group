import { LandingHeader } from "@/components/landing/landing-header";
import { LandingHero } from "@/components/landing/landing-hero";
import { LandingFeaturesBento } from "@/components/landing/landing-features-bento";
import { LandingWorkflow } from "@/components/landing/landing-workflow";
import { LandingTechAndCta } from "@/components/landing/landing-tech-cta";
import { LandingFooter } from "@/components/landing/landing-footer";
import { LandingLiveProvider } from "@/components/landing/landing-live-provider";

export default function LandingPage() {
  return (
    <LandingLiveProvider>
      <div className="flex min-h-screen flex-col text-[#111111]">
        <LandingHeader />
        <main className="flex-1">
          <LandingHero />
          <LandingFeaturesBento />
          <LandingWorkflow />
          <LandingTechAndCta />
        </main>
        <LandingFooter />
      </div>
    </LandingLiveProvider>
  );
}
