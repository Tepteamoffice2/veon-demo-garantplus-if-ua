import { test } from "node:test";
import assert from "node:assert/strict";
import { estimate, mailtoHref, num, palletWord, parseArea, resolveChoice, sideHint } from "../src/lib/calc.ts";
import { MODELS } from "../src/data/prices.ts";
import { layingRows, stepEnds } from "../src/lib/laying.ts";

// Control examples: ux/demo-home.md §7
for (const [model, cm, color, area, cost, pallets, deposit] of [
  ["novator", 6, "gray", 50, 34500, 5, 1500],
  ["novator", 6, "gray", 100, 69000, 10, 3000],
  ["rymskyi", 6, "red", 60, 45000, 7, 2100],
  ["avstriiska", 6, "gray", 89, 61410, 10, 3000],
] as const) {
  test(`${model} ${cm} ${color} ${area}`, () => {
    const e = estimate(resolveChoice(model, cm, color), area);
    assert.deepEqual([e.cost, e.pallets, e.deposit], [cost, pallets, deposit]);
  });
}

test("last pallet of 50 m² has 6 of 10 layers", () => {
  const e = estimate(resolveChoice("novator", 6, "gray"), 50);
  assert.deepEqual([e.layers, e.lastLayers], [10, 6]);
});
test("a full last pallet has all layers", () => {
  const e = estimate(resolveChoice("avstriiska", 6, "gray"), 89);
  assert.equal(e.lastLayers, e.layers);
});
test("layers per pallet are whole for every variant", () => {
  for (const m of MODELS) for (const v of m.variants) {
    const n = v.pallet / v.layer;
    assert.ok(Math.abs(n - Math.round(n)) < 1e-6, `${m.id} ${v.cm}: ${n}`);
  }
});
test("area input", () => {
  assert.deepEqual(parseArea("49,5"), { ok: true, value: 49.5 });
  assert.deepEqual(parseArea("49.5"), { ok: true, value: 49.5 });
  assert.deepEqual(parseArea("1 200"), { ok: true, value: 1200 });
  assert.deepEqual(parseArea("9999"), { ok: true, value: 9999 });
  for (const s of ["", "0", "0,5", "-5", "abc", "1,2,3"]) assert.deepEqual(parseArea(s), { ok: false, reason: "empty" }, s);
  assert.deepEqual(parseArea("10000"), { ok: false, reason: "large" });
});
test("unavailable colour and thickness fall back", () => {
  const c = resolveChoice("tsehlynka", 4, "mix");
  assert.equal(c.color, "gray");
  assert.equal(resolveChoice("premium", 4.5, "red").variant.cm, 8);
  assert.equal(resolveChoice("rymskyi", 4.5, "red").variant.cm, 4.5);
});
test("words and numbers", () => {
  assert.deepEqual([1, 2, 5, 11, 12, 21, 24, 112].map(palletWord),
    ["піддон", "піддони", "піддонів", "піддонів", "піддонів", "піддон", "піддони", "піддонів"]);
  assert.equal(num(34500), "34\u00a0500");
  assert.equal(num(8.64), "8,64");
  assert.equal(num(1234567.5), "1\u00a0234\u00a0567,5");
  assert.equal(sideHint(50), "приблизно 7 × 7\u00a0м");
});
test("mail carries the estimate", () => {
  const c = resolveChoice("novator", 6, "gray");
  const body = decodeURIComponent(mailtoHref("a@b.c", c, estimate(c, 50)));
  for (const s of ["Новатор 6 см", "сіра", "50 м²", "34 500 грн", "5 піддонів", "1 500 грн"]) assert.ok(body.includes(s), s);
});
test("lower rows of the drawing stop at the step", () => {
  const ends = stepEnds(1440, 800);
  for (const m of MODELS) {
    const rows = layingRows({ lengths: m.lengths, row: m.row, width: 1440, height: 232, ends, tones: 1 }).split("</g>");
    [3, 4, 5].forEach((r) => {
      for (const [, x, w] of rows[r]!.matchAll(/x="([-\d.]+)" y="[\d.]+" width="([\d.]+)"/g)) assert.ok(Number(x) + Number(w) <= ends[r]!);
    });
  }
});
