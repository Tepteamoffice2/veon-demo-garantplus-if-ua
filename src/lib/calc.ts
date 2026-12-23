// Pure calculation, no DOM: used by the page build, the browser script and tests/calc.test.ts.
import { AREA_MAX, COLORS, MODELS, PALLET_DEPOSIT, type ColorId, type Model, type Variant } from "../data/prices.ts";

const EPS = 1e-9;
const NB = "\u00a0";

export interface Choice { model: Model; variant: Variant; color: ColorId; }
export interface Estimate {
  area: number;
  cost: number;
  pallets: number;
  deposit: number;
  /** Layers on a full pallet and on the last one */
  layers: number;
  lastLayers: number;
}
export type AreaState = { ok: true; value: number } | { ok: false; reason: "empty" | "large" };

/** Accepts «49,5», «49.5» and «1 200». */
export function parseArea(raw: string): AreaState {
  const s = raw.replace(/[\s\u00a0]/g, "").replace(",", ".");
  if (!/^(\d+\.?\d*|\.\d+)$/.test(s)) return { ok: false, reason: "empty" };
  const value = Number(s);
  if (value < 1) return { ok: false, reason: "empty" };
  if (value > AREA_MAX) return { ok: false, reason: "large" };
  return { ok: true, value };
}

/** Keeps the choice when the new model has it, otherwise the nearest valid one: 6 cm and gray. */
export function resolveChoice(modelId: string, cm: number, color: ColorId): Choice {
  const model = MODELS.find((m) => m.id === modelId) ?? MODELS[0]!;
  const variant = model.variants.find((v) => v.cm === cm) ?? model.variants.find((v) => v.cm === 6) ?? model.variants[0]!;
  return { model, variant, color: variant.prices[color] ? color : "gray" };
}

export function estimate({ variant, color }: Choice, area: number): Estimate {
  const pallets = Math.ceil(area / variant.pallet - EPS);
  const layers = Math.round(variant.pallet / variant.layer);
  const rest = area - (pallets - 1) * variant.pallet;
  return {
    area,
    cost: Math.round(area * variant.prices[color]! + EPS),
    pallets,
    deposit: pallets * PALLET_DEPOSIT,
    layers,
    lastLayers: Math.min(layers, Math.ceil(rest / variant.layer - 1e-6)),
  };
}

export const num = (n: number) => {
  const [int, frac] = String(Math.round(n * 100) / 100).split(".");
  return int!.replace(/\B(?=(\d{3})+$)/g, NB) + (frac ? "," + frac : "");
};
export const uah = (n: number) => `${num(n)}${NB}грн`;

export function palletWord(n: number) {
  const d = n % 10, h = n % 100;
  if (d === 1 && h !== 11) return "піддон";
  return d >= 2 && d <= 4 && (h < 12 || h > 14) ? "піддони" : "піддонів";
}
export const colorName = (id: ColorId) => COLORS.find((c) => c.id === id)!.name;
export const palletLine = (c: Choice, e: Estimate) => `${num(e.pallets)} ${palletWord(e.pallets)} по ${num(c.variant.pallet)}${NB}м²`;
export const choiceName = (c: Choice) => `${c.model.name} ${num(c.variant.cm)}${NB}см`;
export const drawingLabel = (c: Choice) => `Фрагмент розкладки: ${choiceName(c)}, ${colorName(c.color).toLowerCase()}`;
export const shortLine = (c: Choice, e: Estimate) => `${choiceName(c)}, ${num(e.area)}${NB}м², ${uah(e.cost)}`;

/** Rough yard size next to the area: 50 → «приблизно 7 × 7 м». */
export function sideHint(area: number) {
  const side = Math.max(1, Math.round(Math.sqrt(area)));
  return `приблизно ${side} × ${side}${NB}м`;
}

export function fullText(c: Choice, e: Estimate) {
  return [
    `Бруківка: ${choiceName(c)}`,
    `Колір: ${colorName(c.color).toLowerCase()}`,
    `Площа: ${num(e.area)} м²`,
    `Орієнтовно за бруківку: ${uah(e.cost)}`,
    `Піддони: ${palletLine(c, e)}`,
    `Застава за піддони: ${uah(e.deposit)}, окремо від вартості`,
    "Ціни з ПДВ, від 6 жовтня 2026 року. Без доставки, укладання і запасу на підрізку.",
  ].join("\n").replaceAll(NB, " ");
}
export const mailtoHref = (email: string, c: Choice, e: Estimate) =>
  `mailto:${email}?subject=${encodeURIComponent(`Розрахунок: ${choiceName(c)}, ${num(e.area)} м²`.replaceAll(NB, " "))}` +
  `&body=${encodeURIComponent(("Добрий день! Прошу підтвердити розрахунок.\n\n" + fullText(c, e)).replaceAll("\n", "\r\n"))}`;
