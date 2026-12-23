// Price list «Ціни діють з 6 жовтня 2026 року», UAH per m² incl. VAT. Table and page numbers: ux/demo-home.md §7.
export const COLORS = [
  { id: "gray", name: "Сіра" },
  { id: "red", name: "Червона" },
  { id: "mustard", name: "Жовто-гірчична" },
  { id: "dark", name: "Чорна, коричнева" },
  { id: "green", name: "Зелена" },
  { id: "mix", name: "Інші та мікси" },
] as const;
export type ColorId = (typeof COLORS)[number]["id"];

export interface Variant {
  /** Thickness, cm */
  cm: number;
  prices: Partial<Record<ColorId, number>>;
  /** m² on a pallet and in one pallet layer */
  pallet: number;
  layer: number;
  walkOnly?: boolean;
}
export interface Model {
  id: string;
  name: string;
  /** Stone lengths and row height, cm: the laying drawing is built from them */
  lengths: number[];
  row: number;
  variants: Variant[];
}

const p = (gray: number, red: number, mustard: number, dark: number, green?: number, mix?: number) => ({
  gray, red, mustard, dark, ...(green ? { green } : {}), ...(mix ? { mix } : {}),
});

export const MODELS: Model[] = [
  { id: "novator", name: "Новатор", lengths: [23.8, 18.8, 13.8], row: 16, variants: [
    { cm: 4.5, prices: p(600, 670, 670, 670, 800, 950), pallet: 17.7, layer: 1.18, walkOnly: true },
    { cm: 6, prices: p(690, 780, 780, 780, 900, 1100), pallet: 11, layer: 1.1 },
  ] },
  { id: "novator-xl", name: "Новатор XL", lengths: [40, 30, 20], row: 20, variants: [
    { cm: 6, prices: p(700, 780, 780, 780, 900, 1100), pallet: 12, layer: 1.2 },
  ] },
  { id: "premium", name: "Преміум", lengths: [90, 60, 30], row: 30, variants: [
    { cm: 8, prices: p(800, 870, 870, 870, 980, 1200), pallet: 8.64, layer: 1.08 },
  ] },
  { id: "rymskyi", name: "Римський камінь", lengths: [22, 18, 14, 10], row: 15, variants: [
    { cm: 4.5, prices: p(590, 650, 650, 650, 750, 850), pallet: 8.9, layer: 0.89, walkOnly: true },
    { cm: 6, prices: p(680, 750, 750, 750, 850, 1000), pallet: 8.9, layer: 0.89 },
    { cm: 8, prices: p(750, 830, 830, 830, 900, 1100), pallet: 7.56, layer: 0.945 },
  ] },
  { id: "avstriiska", name: "Австрійська", lengths: [22, 18, 14, 10], row: 15, variants: [
    { cm: 6, prices: p(690, 760, 760, 760, 850, 1100), pallet: 8.9, layer: 0.89 },
  ] },
  { id: "tsehlynka", name: "Цеглинка", lengths: [19.8], row: 9.8, variants: [
    { cm: 4, prices: p(550, 650, 650, 650), pallet: 15.6, layer: 1.04 },
    { cm: 6, prices: p(650, 720, 720, 720, 850, 1000), pallet: 8, layer: 0.8 },
  ] },
  { id: "romano", name: "Романо", lengths: [27.5, 22.5, 17.5], row: 14.5, variants: [
    { cm: 8, prices: p(800, 850, 850, 850, 900, 1100), pallet: 8.56, layer: 1.07 },
  ] },
];

export const PALLET_DEPOSIT = 300;
export const AREA_MAX = 9999;
export const START = { model: "novator", cm: 6, color: "gray" as ColorId, area: 50 };
