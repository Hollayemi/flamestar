import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { HomeWrapper } from "@/components/wrapper";
import { CallToAction } from "@/components/section/Hero";
import { leadershipTeam } from "@/lib/team";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return leadershipTeam.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const member = leadershipTeam.find((m) => m.slug === slug);
  if (!member) return {};
  return {
    title: `${member.name}, ${member.role} | Flamestar Capital`,
    description: member.bio.slice(0, 160),
  };
}

export default async function TeamMemberPage({ params }: Props) {
  const { slug } = await params;
  const member = leadershipTeam.find((m) => m.slug === slug);
  if (!member) notFound();

  const others = leadershipTeam.filter((m) => m.slug !== slug);

  return (
    <HomeWrapper>
      <div className="mx-auto max-w-6xl px-6 py-10 lg:px-10 lg:py-16">
        <Link
          href="/about"
          className="group inline-flex items-center gap-2 text-sm text-muted-light transition-colors hover:text-ink"
        >
          <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" />
          Back to About Us
        </Link>

        <article className="mt-8 grid gap-10 md:grid-cols-[minmax(0,340px)_1fr] lg:gap-16">
          <div className="relative aspect-4/5 w-full max-w-sm overflow-hidden rounded-3xl bg-ink md:sticky md:top-24 md:self-start">
            <Image
              src={member.photo}
              alt={member.name}
              fill
              priority
              sizes="(min-width: 768px) 340px, 90vw"
              className="object-cover object-top"
            />
          </div>

          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-signal">
              {member.role}
            </p>
            <h1 className="mt-3 font-display text-3xl font-semibold tracking-tight text-ink lg:text-4xl">
              {member.name}
            </h1>
            <div className="mt-6 h-px w-16 bg-flame" />
            <p className="mt-6 max-w-2xl text-base leading-8 text-muted-light">{member.bio}</p>
          </div>
        </article>

        <section className="mt-20 border-t border-black/8 pt-10">
          <h2 className="font-display text-xl font-semibold text-ink">
            Meet the rest of the leadership
          </h2>
          <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {others.map((m) => (
              <li key={m.slug}>
                <Link
                  href={`/about/team/${m.slug}`}
                  className="flex items-center gap-3 rounded-2xl border border-black/8 p-3 transition-colors hover:border-black/20 hover:bg-paper-soft"
                >
                  <span className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-ink">
                    <Image src={m.photo} alt="" fill sizes="56px" className="object-cover object-top" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm font-medium text-ink">{m.name}</span>
                    <span className="mt-0.5 block text-xs text-muted-light">{m.role}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <CallToAction className="my-10 lg:my-16" />
    </HomeWrapper>
  );
}
