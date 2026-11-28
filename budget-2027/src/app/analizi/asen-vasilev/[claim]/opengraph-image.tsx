import { notFound } from "next/navigation";
import { getClaimsArchive } from "@/lib/data/claims";
import { FEATURES } from "@/lib/features";
import { dateBg, fmtNum } from "@/lib/format";
import { OG_CONTENT_TYPE, OG_SIZE, ogCard, type OgTone } from "@/lib/og/card";

export const revalidate = 3600;
export const alt = "Проверено твърдение за Бюджет 2027";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

/** same meaning map as VerdictBadge: mint = holds, mustard = partly, rose = wrong or misleading */
const TONE: Record<string, OgTone> = { Потвърдено: "mint", "Частично вярно": "mustard", Подвеждащо: "rose", Невярно: "rose", Прогноза: "sky", Мнение: "sky" };

export default async function Image({ params }: { params: Promise<{ claim: string }> }) {
  if (!FEATURES.claims) notFound();
  const { claim } = await params;
  const archive = await getClaimsArchive("Асен Василев");
  const s = archive.statements.find((x) => x.claims.some((c) => c.id === claim));
  const c = s?.claims.find((x) => x.id === claim);
  if (!s || !c) notFound();
  const quote = c.quote.length > 64 ? `${c.quote.slice(0, 64).replace(/\s+\S*$/, "")}…` : c.quote;
  const dp = (v: string) => (v.includes(".") ? v.split(".")[1]!.length : 0);
  return ogCard({
    eyebrow: "Проверка на твърдение",
    title: `„${quote}“`,
    facts: [
      { label: "Оценка", value: c.verdict, unit: "", tone: TONE[c.verdict] ?? "lilac" },
      ...(c.calculation ? [{ label: "Пресмятане по официалните числа", value: fmtNum(c.calculation.result, dp(c.calculation.result)), unit: c.calculation.unit, tone: "violet" as const }] : []),
    ],
    source: `Асен Василев, ${s.platform}, ${dateBg(s.date)}; сравнено с официалните документи (вижте „Как проверихме“).`,
  });
}
