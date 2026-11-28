import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ClaimCard } from "@/components/claims/ClaimsExplorer";
import { PageShell } from "@/components/site/PageShell";
import { getClaimsArchive } from "@/lib/data/claims";
import { FEATURES } from "@/lib/features";

export const revalidate = 3600;

/** one claim of the archive, so that it can be shared with its own card (opengraph-image.tsx) */
async function find(id: string) {
  if (!FEATURES.claims) return null;
  const archive = await getClaimsArchive("Асен Василев");
  for (const s of archive.statements) {
    const c = s.claims.find((x) => x.id === id);
    if (c) return { s, c, docs: archive.documents };
  }
  return null;
}

export async function generateMetadata({ params }: { params: Promise<{ claim: string }> }): Promise<Metadata> {
  const { claim } = await params;
  const f = await find(claim);
  if (!f) return {};
  return {
    title: `„${f.c.quote.length > 70 ? `${f.c.quote.slice(0, 70).replace(/\s+\S*$/, "")}…` : f.c.quote}“ — ${f.c.verdict}`,
    description: f.c.reasoning,
    alternates: { canonical: `/analizi/asen-vasilev/${f.c.id}` },
  };
}

export default async function ClaimPage({ params }: { params: Promise<{ claim: string }> }) {
  const { claim } = await params;
  const f = await find(claim);
  if (!f) notFound();
  return (
    <PageShell eyebrow="Анализи · проверка на твърдение" title="Асен Василев за Бюджет 2027" lead={<p>Едно твърдение, сравнено с официалните документи. Как е проверено — в „Как проверихме“.</p>}>
      <div className="max-w-3xl">
        <ClaimCard s={f.s} c={f.c} docs={f.docs} />
      </div>
      <p className="text-sm">
        <Link href="/analizi/asen-vasilev" className="underline underline-offset-2">
          ← Всички проверени твърдения
        </Link>
      </p>
    </PageShell>
  );
}
