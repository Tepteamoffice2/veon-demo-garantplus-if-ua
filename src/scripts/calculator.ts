// Calculator: everything is counted in the browser, nothing is sent.
import { START, type ColorId } from "../data/prices.ts";
import * as calc from "../lib/calc.ts";
import { colorOptions, thicknessOptions } from "../lib/calc-view.ts";
import { layingRows, PALLETS_DRAWN, palletStacks, scaleOf, stepEnds } from "../lib/laying.ts";

const $ = <T extends Element = HTMLElement>(id: string) => document.getElementById(id) as unknown as T;
const form = $<HTMLFormElement>("calc-form");
const area = $<HTMLInputElement>("calc-area");
const plan = $("calc-plan"), panel = $("calc-sum"), total = $("calc-total"), live = $("calc-live");
const mail = $<HTMLAnchorElement>("calc-mail"), copy = $<HTMLButtonElement>("calc-copy");
const svg = plan.querySelector("svg")!;
const desktop = matchMedia("(min-width: 900px)");
const EMPTY = "Вкажіть площу від 1 м²";
const LARGE = "Для такої площі подзвоніть, порахуємо окремо";

let choice = calc.resolveChoice(START.model, START.cm, START.color);
let liveTimer = 0, copyTimer = 0;

// The phone line with the sum: hidden when the sum itself is on screen or the area is wrong.
const peekState = { ok: true, sumSeen: false };
const syncPeek = () => $("calc-peek").classList.toggle("is-off", !peekState.ok || peekState.sumSeen);
new IntersectionObserver(([e]) => { peekState.sumSeen = e!.isIntersecting; syncPeek(); }, { rootMargin: "-60px 0px 0px 0px" }).observe(total);

const picked = (name: string) => form.querySelector<HTMLInputElement>(`input[name="${name}"]:checked`)?.value ?? "";

function draw(animate: boolean) {
  const width = plan.clientWidth, height = plan.clientHeight;
  const { lengths, row } = choice.model;
  const box = plan.getBoundingClientRect();
  const ends = stepEnds(width, desktop.matches ? panel.getBoundingClientRect().left - box.left - 4 : null);
  const tones = { dark: 2, mix: 3 }[choice.color as string] ?? 1;
  svg.setAttribute("class", `laying tone-${choice.color}`);
  svg.setAttribute("width", String(width));
  svg.setAttribute("height", String(height));
  svg.setAttribute("aria-label", calc.drawingLabel(choice));
  svg.innerHTML = layingRows({ lengths, row, width, height, ends, tones });
  if (animate) svg.classList.add("is-laying");
  $("calc-ruler").style.width = `${Math.round(scaleOf({ height, row }) * 100)}px`;
}

function announce(text: string) {
  clearTimeout(liveTimer);
  liveTimer = window.setTimeout(() => { live.textContent = text; }, 600);
}

function update(changed = true) {
  const state = calc.parseArea(area.value);
  const note = $("contact-calc");
  const error = state.ok ? "" : state.reason === "large" ? LARGE : EMPTY;
  $("calc-error").textContent = error;
  if (error) area.setAttribute("aria-invalid", "true"); else area.removeAttribute("aria-invalid");
  $("calc-hint").hidden = !state.ok;
  $("calc-details").hidden = !state.ok;
  $("calc-label").hidden = !state.ok;
  total.classList.toggle("is-message", !state.ok);
  copy.disabled = !state.ok;
  resetCopy();
  peekState.ok = state.ok;
  syncPeek();
  if (!state.ok) {
    total.classList.remove("is-long");
    total.textContent = error;
    mail.removeAttribute("href");
    mail.setAttribute("aria-disabled", "true");
    note.hidden = true;
    if (changed) announce(error);
    return;
  }
  const e = calc.estimate(choice, state.value);
  total.textContent = calc.uah(e.cost);
  total.classList.toggle("is-long", e.cost >= 1e6);
  $("calc-hint").textContent = calc.sideHint(e.area);
  $("calc-pallets").textContent = calc.palletLine(choice, e);
  $("calc-peek-sum").textContent = calc.uah(e.cost);
  $("calc-peek-pallets").textContent = `${calc.num(e.pallets)} ${calc.palletWord(e.pallets)}`;
  const stacks = $("calc-stacks");
  stacks.hidden = e.pallets > PALLETS_DRAWN;
  stacks.innerHTML = stacks.hidden ? "" : palletStacks(e.pallets, e.layers, e.lastLayers);
  $("calc-deposit").textContent = `Застава за піддони ${calc.uah(e.deposit)}, окремо від вартості`;
  mail.href = calc.mailtoHref(mail.dataset.email!, choice, e);
  mail.removeAttribute("aria-disabled");
  if (changed) {
    note.textContent = `Ваш розрахунок: ${calc.shortLine(choice, e)}`;
    note.hidden = false;
    announce(`${calc.choiceName(choice)}, ${calc.colorName(choice.color).toLowerCase()}: ${calc.uah(e.cost)}, ${calc.palletLine(choice, e)}, застава ${calc.uah(e.deposit)}`);
  }
}

function choose(model: string, cm: number, color: ColorId) {
  const before = choice;
  choice = calc.resolveChoice(model, cm, color);
  if (choice.model !== before.model) $("calc-cm").innerHTML = thicknessOptions(choice);
  // Colours are redrawn only when the set changes, so the focused radio is never replaced under the user.
  const colors = (c: calc.Choice) => Object.keys(c.variant.prices).join();
  if (colors(choice) !== colors(before) || choice.color !== color) $("calc-color").innerHTML = colorOptions(choice);
  draw(true);
  update();
}

form.addEventListener("submit", (e) => e.preventDefault());
form.addEventListener("change", (e) => {
  if ((e.target as HTMLInputElement).type === "radio") choose(picked("model"), Number(picked("cm")), picked("color") as ColorId);
});
area.addEventListener("input", () => update());
area.addEventListener("keydown", (e) => {
  if (e.key === "ArrowUp" || e.key === "ArrowDown") { e.preventDefault(); step(e.key === "ArrowUp" ? 1 : -1); }
});
form.querySelectorAll<HTMLButtonElement>("[data-step]").forEach((b) => b.addEventListener("click", () => step(Number(b.dataset.step))));
function step(d: number) {
  const s = calc.parseArea(area.value);
  const now = s.ok ? s.value : s.reason === "large" ? 9999 : 0;
  area.value = String(Math.min(9999, Math.max(1, Math.round((now + d) * 100) / 100))).replace(".", ",");
  update();
}

// «Порахувати Новатор» in the next block: the link scrolls here, the model is already chosen.
document.querySelectorAll<HTMLAnchorElement>("a[data-model]").forEach((a) => a.addEventListener("click", () => {
  const { model, cm } = a.dataset;
  form.querySelector<HTMLInputElement>(`input[name="model"][value="${model}"]`)!.checked = true;
  choose(model!, Number(cm), choice.color);
  form.querySelector<HTMLInputElement>('input[name="model"]:checked')?.focus({ preventScroll: true });
}));

const COPY = copy.textContent!;
function resetCopy() { clearTimeout(copyTimer); copy.textContent = COPY; }
async function write(text: string) {
  try { await navigator.clipboard.writeText(text); return true; } catch { /* no permission or http: the old way below */ }
  const t = document.createElement("textarea");
  t.value = text;
  t.className = "visually-hidden";
  document.body.append(t);
  t.select();
  let ok = false;
  try { ok = document.execCommand("copy"); } catch { /* stays false */ }
  t.remove();
  copy.focus({ preventScroll: true });
  return ok;
}
copy.addEventListener("click", async () => {
  const s = calc.parseArea(area.value);
  if (!s.ok) return;
  const ok = await write(calc.fullText(choice, calc.estimate(choice, s.value)));
  resetCopy();
  copy.textContent = ok ? "Скопійовано" : "Не вдалося скопіювати";
  announce(copy.textContent);
  copyTimer = window.setTimeout(resetCopy, 4000);
});

// A reload may keep the typed values: read the form, then draw for the real width.
const restored = calc.resolveChoice(picked("model"), Number(picked("cm")), picked("color") as ColorId);
if (restored.model !== choice.model || restored.variant !== choice.variant || restored.color !== choice.color) form.reset();
let width = 0;
new ResizeObserver(() => { if (plan.clientWidth !== width) { width = plan.clientWidth; draw(false); } }).observe(plan);
update(false);
