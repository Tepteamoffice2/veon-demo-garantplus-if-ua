// Laying drawing: stones of real length in rows, in one scale. Returns SVG markup for the build and for the browser.
export interface Laying {
  lengths: number[];
  row: number;
  /** Drawing size in px; six rows by default, so the scale follows the row height */
  width: number;
  height: number;
  rows?: number;
  /** Right edge of each row, px. Rows stop at the last stone that fits: this is the stepped edge */
  ends?: number[];
  /** How many tones the colour group has (a mix is laid from three) */
  tones: number;
  joint?: number;
}

// Fixed sequence: the drawing is the same on every visit and does not jump when the area changes.
function sequence(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s ^ (s >>> 15), 0x2c1b3c6d) + 0x9e3779b9) >>> 0;
    return ((s ^ (s >>> 13)) >>> 0) / 4294967296;
  };
}

export const scaleOf = (l: Pick<Laying, "height" | "row" | "rows">) => l.height / ((l.rows ?? 6) * l.row);

export function layingRows(l: Laying): string {
  const rows = l.rows ?? 6;
  const joint = l.joint ?? 2;
  const k = scaleOf(l);
  const rowH = l.height / rows;
  const minShift = l.row * 0.22;
  let above: number[] = [];
  let out = "";
  for (let r = 0; r < rows; r += 1) {
    const rnd = sequence(Math.round(l.row * 10) * 97 + r * 1013 + l.lengths.length);
    const single = l.lengths.length === 1;
    const end = l.ends?.[r] ?? Infinity;
    let x = single ? (r % 2 ? -l.lengths[0]! / 2 : 0) : -Math.round(rnd() * 0.7 * l.lengths[0]!);
    let prev = 0;
    const joints: number[] = [];
    out += `<g class="lay-row" style="--i:${r}">`;
    while (x * k < l.width) {
      let len = l.lengths[Math.floor(rnd() * l.lengths.length)]!;
      if (!single) {
        // A joint never continues the joint of the row above, and one length is not laid twice in a row when avoidable.
        const fits = (v: number) => above.every((a) => Math.abs(a - (x + v)) >= minShift);
        const order = [len, ...l.lengths.filter((v) => v !== len)];
        len = order.find((v) => v !== prev && fits(v)) ?? order.find(fits) ?? len;
      }
      const right = (x + len) * k;
      if (right > end) break;
      const tone = l.tones > 1 ? [0, 1, 0, 2, 1, 0][Math.floor(rnd() * 6)]! % l.tones : 0;
      out += `<rect class="t${tone} l${Math.floor(rnd() * 5)}" x="${(x * k).toFixed(1)}" y="${(r * rowH).toFixed(1)}" width="${(len * k - joint).toFixed(1)}" height="${(rowH - joint).toFixed(1)}"/>`;
      x += len;
      prev = len;
      joints.push(x);
    }
    above = joints;
    out += "</g>";
  }
  return out;
}

/** Right edges of the drawing: three full rows, then three steps down to the left. */
export function stepEnds(width: number, panelLeft: number | null): number[] {
  const edge = panelLeft ?? width * 0.9;
  const steps = panelLeft ? [1, 0.79, 0.56] : [1, 0.7, 0.38];
  return [Infinity, Infinity, Infinity, ...steps.map((s) => edge * s)];
}

const STACK_W = 34, STACK_GAP = 8, LAYER_H = 6;
export const PALLETS_DRAWN = 12;
/** Pallets as stacks of layers; the missing layers of the last one stay dark. */
export function palletStacks(pallets: number, layers: number, lastLayers: number): string {
  const h = layers * LAYER_H + 6;
  const w = PALLETS_DRAWN * (STACK_W + STACK_GAP) - STACK_GAP;
  let out = "";
  for (let i = 0; i < pallets; i += 1) {
    const x = i * (STACK_W + STACK_GAP);
    const full = i === pallets - 1 ? lastLayers : layers;
    for (let j = 0; j < layers; j += 1) {
      out += `<rect class="${j < full ? "on" : "off"}" x="${x}" y="${h - 6 - (j + 1) * LAYER_H}" width="${STACK_W}" height="${LAYER_H - 1}"/>`;
    }
    out += `<rect class="base" x="${x}" y="${h - 4}" width="${STACK_W}" height="4"/>`;
  }
  return `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true" focusable="false">${out}</svg>`;
}
