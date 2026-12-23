// Option markup shared by the page build and the browser script, so both render the same controls.
import { COLORS, MODELS, type ColorId } from "../data/prices.ts";
import { num, type Choice } from "./calc.ts";

const radio = (name: string, value: string, checked: boolean, inner: string, cls = "") =>
  `<label class="opt ${cls}"><input type="radio" name="${name}" value="${value}"${checked ? " checked" : ""}><span class="opt__face">${inner}</span></label>`;

export const modelOptions = (c: Choice) =>
  MODELS.map((m) => radio("model", m.id, m.id === c.model.id, m.name)).join("");

export const thicknessOptions = (c: Choice) =>
  c.model.variants.map((v) => radio("cm", String(v.cm), v === c.variant,
    `<span class="opt__main">${num(v.cm)} см</span>${v.walkOnly ? '<span class="opt__warn">Лише для пішохідних зон</span>' : ""}`)).join("");

const swatch = (id: ColorId) => `<span class="swatch swatch--${id}" aria-hidden="true"></span>`;
export const colorOptions = (c: Choice) =>
  COLORS.filter((x) => c.variant.prices[x.id]).map((x) => radio("color", x.id, x.id === c.color, swatch(x.id) + x.name)).join("");
