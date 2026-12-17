import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

export type TeamMember = {
  slug: string;
  name: string;
  role: string;
  photo: string;
  bio: string;
};

export type TeamMemberCardProps = TeamMember & {
  active?: boolean;
  tone?: "flame" | "signal";
};

export function TeamMemberCard({
  slug,
  name,
  role,
  photo,
  active = false,
  tone = "signal",
}: TeamMemberCardProps) {
  const ringColor = tone === "flame" ? "border-flame" : "border-signal";

  return (
    <Link
      href={`/about/team/${slug}`}
      aria-label={`Read ${name}'s bio`}
      className={`group relative block h-80 w-full overflow-hidden rounded-2xl bg-ink border-2 transition-colors duration-300 ${
        active ? ringColor : "border-transparent"
      }`}
    >
      <Image
        src={photo}
        alt={name}
        fill
        sizes="(min-width: 1024px) 33vw, 60vw"
        className="object-cover transition-transform duration-500 group-hover:scale-105"
      />
      <div className="absolute inset-0 bg-linear-to-t from-ink via-ink/10 to-transparent" />

      <span className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full border border-white/25 bg-black text-white transition-colors group-hover:bg-white group-hover:text-ink">
        <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
      </span>

      <div className="absolute bottom-0 left-0 px-4 py-4">
        <p className="text-sm font-semibold text-white">{name}</p>
        <p className="mt-0.5 font-mono text-[10px] uppercase tracking-wide text-white/60">
          {role}
        </p>
      </div>
    </Link>
  );
}
