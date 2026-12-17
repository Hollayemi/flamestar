import { leadershipTeam } from "@/lib/team";
import { HomeWrapper } from "@/components/wrapper";
import { Hero, CallToAction } from "@/components/section/Hero";
import { AboutIntro } from "@/components/section/about/AboutIntro";
import { MissionVision } from "@/components/section/about/MissionVision";
import { TeamCarousel } from "@/components/section/about/TeamCarousel";
import { TrustSignals } from "@/components/ui/TrustSignals";
import { TrustFeatureItem, TrustFeatures } from "@/components/section/TrustFeatures";
import Image from "next/image";



export default function AboutPage() {
  const defaultItems: TrustFeatureItem[] = [
    {
      title: "SEC Regulated",
      description: "Licensed by the Securities and Exchange Commission, Nigeria.",
    },
    {
      title: "Asset Classes",
      description: "Fixed income, equities, collectives investments and alternative investments.",
    },
    {
      title: "Fiduciary Standard",
      description: "A duty of care written into everything we do",
    },
  ];
  return (
    <HomeWrapper>
      <Hero
        eyebrow="About Us"
        title="A New Standard in Africa for Fund/Portfolio and Asset Management"
        description="Flamestar Capital Ltd is an investment management company focused on delivering sustainable wealth solutions. We combine local market intelligence with global investment principles to help clients grow and preserve capital."
        backgroundImage="/images/about-zuma-rock.webp"
        imageCredit={["Zuma Rock, Abuja, Nigeria.", "Image Courtesy of iStockphoto & Lingbeek"]}
        size="tall"
      />

      <AboutIntro />

      <TrustFeatures items={defaultItems} total={3} />

      <MissionVision />

      <div className="mx-auto flex max-w-7xl justify-center px-6 pt-10 lg:px-10">
        <span className="rounded-full border border-black/10 bg-paper px-4 py-1.5 font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-ink/70">
          Meet The Team
        </span>
      </div>

      <TeamCarousel
        title="Leadership"
        subtitle="Experienced, accountable, and personally invested in your success."
        members={leadershipTeam}
        tone="signal"
        className="mt-10 py-10"
      />
{/* 
      <TeamCarousel
        title="Engineroom"
        subtitle="The amazing people keeping the boat running and making our clients happy"
        members={engineroomTeam}
        tone="flame"
        className="py-10"
      /> */}


      <section className={`mx-auto max-w-7xl px-6 py-20 lg:px-10`}>
        <div className="flex flex-col md:flex-row items-center justify-evenly">
          <div>
            <h2 className="font-display text-2xl font-semibold text-ink sm:text-3xl mb-4">Held to institutional standards</h2>
            <p className="max-w-2xl text-sm leading-relaxed text-muted-light sm:text-base">
              We operate to institutional standards of governance, compliance, and reporting. Flamestar Capital is registered and regulated by the Securities and Exchange Commission of Nigeria, and we maintain rigorous internal controls designed to protect our clients and their capital. As we grow, we will let our results and our client relationships speak for us.
            </p>
          </div>
          <Image src="/images/Award badge.png" alt="Award badge" width={900} height={900} className="w-60" />
        </div>
      </section>

      <CallToAction className="my-16 lg:my-20" />

      <TrustSignals
        signals={[
          { label: "Registered & Regulated by SEC Nigeria", image: "/images/sec.png" },
          { label: "Transparent reporting" },
          { label: "Risk-managed investment approach" },
        ]}
      />
    </HomeWrapper>
  );
}
