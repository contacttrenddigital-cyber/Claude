import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const PAGES: [string, RegExp][] = [
  ["/pod-lupa", /Бюджетът под лупа/],
  ["/pozitivni-merki", /Какво се подобрява/],
  ["/zakonodatelstvo", /Пътят на Бюджет 2027/],
  ["/zakonodatelstvo/predlozheniya", /Между първо и второ четене/],
  ["/dokumenti", /Търсене в документите/],
  ["/metodologia", /Как работим с числата/],
  ["/rechnik", /Речник на бюджета/],
];
for (const [path, h1] of PAGES) {
  test(`${path}: заглавие, достъпност, без скрол`, async ({ page }) => {
    expect((await page.goto(path))?.status()).toBe(200);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(h1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    const r = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
    const serious = r.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
    expect(serious, JSON.stringify(serious.map((v) => ({ id: v.id, n: v.nodes.slice(0, 3).map((x) => x.target) })))).toEqual([]);
  });
}

test("под лупа: 8 находки със схемата източник → право на отговор", async ({ page }) => {
  await page.goto("/pod-lupa");
  await expect(page.locator("ol > li[id]")).toHaveCount(8);
  const lihvi = page.locator("#lihvi");
  await expect(lihvi).toContainText("34,6%");
  for (const part of ["Източник", "Методология", "Пресмятане", "Извод", "Ограничения", "Право на отговор"]) await expect(lihvi).toContainText(part);
});

test("търсене в документите връща дословни откъси с място", async ({ page }) => {
  await page.goto("/dokumenti?q=минимален+размер+на+пенсията");
  await expect(page.getByRole("status")).toContainText("резултата");
  await expect(page.locator("mark").first()).toBeVisible();
  await expect(page.getByText(/374,62/).first()).toBeVisible();
  await page.goto("/dokumenti?q=несъществуващатермин");
  await expect(page.getByRole("status")).toContainText("Няма резултати");
});

test("законодателство: хронология, 24 комисии, разлики между версиите", async ({ page }) => {
  await page.goto("/zakonodatelstvo");
  await expect(page.getByRole("heading", { name: "Комисии (24)" })).toBeVisible();
  await expect(page.getByText(/Комисията по бюджет и финанси одобрява/)).toBeVisible();
  await expect(page.locator("#versii")).toContainText("Капиталови разходи");
});

// API на НС, 28.11.2026: и трите законопроекта са приети на първо гласуване на 25.11.2026; по държавния бюджет вече има
// предложения между първо и второ гласуване
test("законодателство: етапите на трите законопроекта", async ({ page }) => {
  await page.goto("/zakonodatelstvo");
  const state = page.getByRole("list", { name: "Етапи: Държавен бюджет" });
  await expect(state.locator('[aria-current="step"]')).toHaveText(/Предложения и доклад за второ гласуване/);
  await expect(page.getByRole("list", { name: "Етапи: Бюджет на НЗОК" }).locator('[aria-current="step"]')).toHaveText(/Първо гласуване в зала/);
  await expect(page.getByText(/приети на първо гласуване в пленарна зала \(25\.11\.2026/)).toBeVisible();
});

test("речник: термини от СИГМА без примери с условни числа", async ({ page }) => {
  await page.goto("/rechnik");
  expect(await page.locator("dt").count()).toBeGreaterThan(60);
  await expect(page.getByText("Консолидирана фискална програма", { exact: false }).first()).toBeVisible();
});

test("предложения между първо и второ четене: 8 карти с вносители и PDF от НС", async ({ page }) => {
  await page.goto("/zakonodatelstvo/predlozheniya");
  const cards = page.locator("#predlozheniya li");
  await expect(cards).toHaveCount(8);
  // най-новото е първо (API на НС, 28.11.2026: № 52-654-04-240, Коста Стоянов)
  await expect(cards.first()).toContainText("№ 52-654-04-240");
  await expect(cards.first()).toContainText("Коста Стоянов");
  await expect(cards.first().getByRole("link", { name: /PDF/ })).toHaveAttribute("href", "https://www.parliament.bg/bills/52/52-654-04-240.pdf");
  await expect(page.getByText(/Срок за предложения: 02\.12\.2026/).first()).toBeVisible();
  await page.goto("/zakonodatelstvo");
  await page.getByRole("link", { name: "8 предложения за второ гласуване →" }).click();
  await expect(page).toHaveURL(/\/zakonodatelstvo\/predlozheniya$/);
});

test("дълга таблица показва първите редове и „Покажи всички“; търсенето вижда всички", async ({ page }) => {
  await page.goto("/programi");
  const status = page.locator("#programi p[aria-live]");
  await expect(status).toHaveText("първите 15 от 215 реда");
  await page.locator("#programi").getByRole("button", { name: "Покажи всички 215 реда" }).click();
  await expect(status).toHaveText("215 реда");
  await page.goto("/programi");
  await page.locator("#programi").getByLabel("Търси в таблицата").fill("Сметна палата");
  await expect(page.locator("#programi").getByRole("button", { name: /Покажи всички/ })).toHaveCount(0);
});
