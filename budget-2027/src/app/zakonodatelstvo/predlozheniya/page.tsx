import type { Metadata } from "next";
import Link from "next/link";
import { PageShell, Section } from "@/components/site/PageShell";
import { getPublished } from "@/lib/data/published";
import { dateBg } from "@/lib/format";

export const revalidate = 3600;
export const metadata: Metadata = {
  title: "Между първо и второ четене",
  description: "Предложенията на народните представители по бюджетните законопроекти за 2027 г. между първо и второ гласуване: номер, дата, вносители и оригиналният документ.",
  alternates: { canonical: "/zakonodatelstvo/predlozheniya" },
};

export default async function Proposals() {
  const data = await getPublished();
  const items = data.events
    .filter((e) => e.type === "PROPOSAL")
    .map((e) => {
      const doc = data.documents.find((d) => d.id === e.documentId);
      const [bill, num] = e.title.split(": предложение № ");
      const authors = (e.note ?? "").replace(/^Вносители \(\d+\): /, "").split(", ").filter(Boolean);
      return { id: e.id, date: e.date, bill: bill!, number: num ?? "", authors, pdf: doc?.url ?? e.url, page: doc?.pageUrl ?? e.url, retrievedOn: doc?.retrievedOn ?? null };
    })
    .sort((a, b) => b.date.localeCompare(a.date) || b.number.localeCompare(a.number));
  const agg = data.events.filter((e) => e.type === "PROPOSALS");
  const deadlines = [...new Set(agg.map((e) => e.note).filter(Boolean))];
  const bills = [...new Set(items.map((i) => i.bill))];
  const firstVote = data.events.find((e) => e.type === "FIRST_READING" && items.some((i) => e.title.startsWith(`${i.bill}:`)));
  const authors = new Set(items.flatMap((i) => i.authors));
  const retrieved = items.map((i) => i.retrievedOn).filter(Boolean).sort().at(-1);
  return (
    <PageShell
      eyebrow="В парламента"
      title="Между първо и второ четене"
      lead={
        <>
          <p>
            След като законопроектът е приет на първо гласуване, депутатите имат срок да внесат писмени предложения за промени. Бюджетната комисия
            ги обсъжда и в доклада си за второ гласуване посочва кои подкрепя и кои не. Чак на второто гласуване в зала числата в закона се
            променят.
          </p>
          <p>
            Тук са всички предложения, публикувани в API на Народното събрание. Предложенията са сканирани документи, затова не преразказваме
            съдържанието им и не показваме суми от тях. Това ще направим по доклада на комисията за второ гласуване.
          </p>
        </>
      }
      facts={
        items.length > 0
          ? [
              { label: "Внесени предложения", value: String(items.length), unit: "", decimals: 0, tone: "mustard", note: `${bills.length === 1 ? `Всички са по „${bills[0]}“.` : `По ${bills.length} законопроекта.`}${firstVote ? ` Първо гласуване: ${dateBg(firstVote.date)}` : ""} ${deadlines.join(" ")}`.trim() },
              { label: "Вносители", value: String(authors.size), unit: "депутати", decimals: 0, tone: "sky", note: "Различни народни представители, подписали поне едно предложение." },
            ]
          : undefined
      }
      factsSource={`публичното API на Народното събрание (законопроекти и предложения между първо и второ гласуване)${retrieved ? ` (проверено на ${dateBg(retrieved)})` : ""}.`}
    >
      <Section id="predlozheniya" title={`Предложения (${items.length})`} lead={
          <>
            Най-новите са първи. Всяка карта води към оригиналния документ в{" "}
            {items[0] ? (
              <a href={items[0].page} rel="noreferrer" className="underline underline-offset-2">
                сайта на Народното събрание
              </a>
            ) : (
              "сайта на Народното събрание"
            )}
            .
          </>
        }>
        {items.length === 0 ? (
          <p className="rounded-3xl border border-rule bg-surface p-5 text-[15px] text-ink-2">
            Още няма публикувани предложения между първо и второ гласуване.
          </p>
        ) : (
          <ul className="grid grid-cols-1 gap-4 md:grid-cols-2 [&>*]:min-w-0">
            {items.map((p) => (
              <li key={p.id} className="flex flex-col gap-3 rounded-3xl border border-rule bg-surface p-5">
                <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                  <h3 className="num font-display text-[1.35rem] leading-tight font-semibold">№ {p.number}</h3>
                  <time dateTime={p.date} className="num text-sm text-ink-2">
                    внесено {dateBg(p.date)}
                  </time>
                </div>
                {bills.length > 1 && <p className="text-[13px] text-ink-2">По законопроекта: {p.bill}</p>}
                <div>
                  <p className="text-[13px] font-semibold text-ink">Вносители ({p.authors.length})</p>
                  <p className="text-[15px] text-ink">{p.authors.join(", ")}</p>
                </div>
                <p className="mt-auto flex flex-wrap gap-2 pt-1">
                  <a href={p.pdf} rel="noreferrer" className="inline-flex min-h-11 items-center rounded-full border border-rule-strong px-4 text-sm font-semibold text-ink hover:bg-surface-2">
                    Текстът на предложението (PDF)
                  </a>
                </p>
              </li>
            ))}
          </ul>
        )}
      </Section>
      <Section id="sledva" title="Какво следва">
        <ol className="flex max-w-3xl list-decimal flex-col gap-1.5 pl-5 text-[15px] text-ink-2">
          <li>Изтича срокът за предложения{deadlines.length ? ` (${deadlines.join(" ").replace(/^Срок за предложения: /, "").replace(/\.$/, "")})` : ""}.</li>
          <li>Бюджетната комисия обсъжда предложенията и приема доклад за второ гласуване. Тогава ще покажем кои са подкрепени и с какви суми.</li>
          <li>Второ гласуване в пленарна зала, по членове и приложения.</li>
          <li>Обнародване в „Държавен вестник“. Тогава числата на сайта ще са от закона, а не от законопроекта.</li>
        </ol>
        <p className="text-sm">
          <Link href="/zakonodatelstvo" className="underline underline-offset-2">
            ← Целият път на бюджета в парламента
          </Link>
        </p>
      </Section>
    </PageShell>
  );
}
