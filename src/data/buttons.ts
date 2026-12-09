import type { ButtonId, PadPress } from "./types";

// ボタン種の見た目は必ずここで一元管理する。
// 新ボタン(照準攻撃など)は ButtonId に追加した上でここに1行足せば全画面に反映される。
export const BTN: Record<ButtonId, { label: string; bg: string; fg: string }> = {
  normal:  { label: "通常",       bg: "#e8e8ec", fg: "#17171b" },
  special: { label: "特殊",       bg: "#2f6fed", fg: "#ffffff" },
  ex:      { label: "強化特殊",   bg: "#00c2ff", fg: "#00222e" },
  dodge:   { label: "回避",       bg: "#ffd23f", fg: "#2b2200" },
  counter: { label: "回避反撃",   bg: "#ff9130", fg: "#2e1700" },
  assist:  { label: "支援",       bg: "#3ecf6f", fg: "#00230e" },
  parry:   { label: "パリィ支援", bg: "#19b8a6", fg: "#002420" },
  chain:   { label: "連携",       bg: "#a86bff", fg: "#ffffff" },
  ult:     { label: "終結",       bg: "#ff4757", fg: "#ffffff" },
};

export const BUTTON_IDS = Object.keys(BTN) as ButtonId[];

// ───────── 回し方シミュレーターのボタン表記(機種別) ─────────
// "label" は上の BTN のラベル(通常/特殊…)をそのまま使う汎用表記。
export type PadLayout = "ps" | "xbox" | "pc" | "label";

export const PAD_LAYOUTS: { id: PadLayout; label: string }[] = [
  { id: "ps", label: "PS" },
  { id: "xbox", label: "Xbox" },
  { id: "pc", label: "PC" },
  { id: "label", label: "汎用" },
];

type PadKey = "normal" | "special" | "ex" | "dodge" | "cancel" | "ult" | "chain" | "assist" | "next" | "prev";

// 各機種の初期配置(docs/rotation-sim/SPEC.md「手順文のトークン」)
const PAD: Record<Exclude<PadLayout, "label">, Record<PadKey, string>> = {
  ps:   { normal: "□", special: "△", ex: "△", dodge: "✕", cancel: "✕", ult: "R2", chain: "L1/R1", assist: "R1/L1", next: "R1", prev: "L1" },
  xbox: { normal: "X", special: "Y", ex: "Y", dodge: "A", cancel: "A", ult: "RT", chain: "LB/RB", assist: "RB/LB", next: "RB", prev: "LB" },
  pc:   { normal: "左クリック", special: "E", ex: "E", dodge: "Shift", cancel: "回避キー", ult: "Q", chain: "Q/E", assist: "Space/C", next: "Space", prev: "C" },
};

// ボタン1つ分の表記(長押しは含まない。表示側で「長押し」を添える)
export function padLabel(p: PadPress, layout: PadLayout): string {
  if (layout === "label") {
    const base = BTN[p.btn].label;
    return p.dir ? `${base}(${p.dir === "next" ? "次" : "前"})` : base;
  }
  const key: string = p.btn === "assist" && p.dir ? p.dir : p.btn === "dodge" && p.cancel ? "cancel" : p.btn;
  return PAD[layout][key as PadKey] ?? BTN[p.btn].label;
}
