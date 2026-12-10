import type { ButtonId, PadPress } from "./types";

// ボタン種の見た目は必ずここで一元管理する。
// 新ボタン(照準攻撃など)は ButtonId に追加した上でここに1行足せば全画面に反映される。
export const BTN: Record<ButtonId, { label: string; bg: string; fg: string }> = {
  normal:  { label: "通常攻撃",   bg: "#e8e8ec", fg: "#17171b" },
  special: { label: "特殊スキル", bg: "#2f6fed", fg: "#ffffff" },
  ex:      { label: "強化特殊",   bg: "#00c2ff", fg: "#00222e" },
  dodge:   { label: "回避",       bg: "#ffd23f", fg: "#2b2200" },
  counter: { label: "回避反撃",   bg: "#ff9130", fg: "#2e1700" },
  assist:  { label: "支援",       bg: "#3ecf6f", fg: "#00230e" },
  parry:   { label: "パリィ支援", bg: "#19b8a6", fg: "#002420" },
  chain:   { label: "連携",       bg: "#a86bff", fg: "#ffffff" },
  ult:     { label: "終結",       bg: "#ff4757", fg: "#ffffff" },
};

export const BUTTON_IDS = Object.keys(BTN) as ButtonId[];

// ───────── アイコン表示(「(アイコン) 通常攻撃」の形) ─────────
// アイコンはゲーム内のスキルアイコンを参考にしたオリジナルの図形(24×24、円の中に記号)。
// tint=札の地色 / bg=円の色 / ring=円のふち / color=記号の色。paths は fill(塗り) か stroke(線)
export interface ActionIconDef {
  tint: string;
  bg: string;
  ring: string;
  color: string;
  paths: { d: string; stroke?: boolean; width?: number; cut?: boolean }[]; // cut=円の色で描く(切れ込み)
}

const STAR4 = "M12 4.6l1.9 5.5 5.5 1.9-5.5 1.9-1.9 5.5-1.9-5.5-5.5-1.9 5.5-1.9z";

export const BTN_ICON: Record<ButtonId, ActionIconDef> = {
  // 拳
  normal: {
    tint: "#e6e6ea", bg: "#1d1d23", ring: "#8c8c99", color: "#ffffff",
    paths: [
      { d: "M8.6 7.4h6.8a1.6 1.6 0 0 1 1.6 1.6v4.6a4.4 4.4 0 0 1-4.4 4.4h-1.4a4.2 4.2 0 0 1-4.2-4.2V9a1.6 1.6 0 0 1 1.6-1.6z" },
      { d: "M10.9 7.6v3.1M13.6 7.6v3.1M7.2 12.3h5.4", stroke: true, width: 1.1, cut: true },
    ],
  },
  // 四方に伸びる星
  special: {
    tint: "#d3e1ff", bg: "#1d1d23", ring: "#6f9bff", color: "#ffffff",
    paths: [{ d: STAR4 }],
  },
  // 星(紫の円)
  ex: {
    tint: "#f8cdec", bg: "#b23cf0", ring: "#ff6fc8", color: "#ffffff",
    paths: [{ d: STAR4 }, { d: "M12 9.6l.8 1.6 1.6.8-1.6.8-.8 1.6-.8-1.6-1.6-.8 1.6-.8z", cut: true }],
  },
  // 二重の山形
  dodge: {
    tint: "#fff0b8", bg: "#1d1d23", ring: "#ffd23f", color: "#ffffff",
    paths: [{ d: "M7.4 12.6L12 8.4l4.6 4.2M7.4 16.9L12 12.7l4.6 4.2", stroke: true, width: 2 }],
  },
  // 山形＋火花
  counter: {
    tint: "#ffdcbd", bg: "#1d1d23", ring: "#ff9130", color: "#ffffff",
    paths: [
      { d: "M7.4 16.4L12 12.2l4.6 4.2", stroke: true, width: 2 },
      { d: "M12 4.9l.9 2.3 2.3.9-2.3.9-.9 2.3-.9-2.3-2.3-.9 2.3-.9z" },
    ],
  },
  // 入れ替わる矢印
  assist: {
    tint: "#ccf3d9", bg: "#1d1d23", ring: "#3ecf6f", color: "#ffffff",
    paths: [
      { d: "M7.3 10.6a4.9 4.9 0 0 1 8.2-2.9M16.7 13.4a4.9 4.9 0 0 1-8.2 2.9", stroke: true, width: 1.8 },
      { d: "M17.3 5.4v4.2h-4.2zM6.7 18.6v-4.2h4.2z" },
    ],
  },
  // 盾
  parry: {
    tint: "#c6f0ea", bg: "#1d1d23", ring: "#19b8a6", color: "#ffffff",
    paths: [
      { d: "M12 5.2l5.8 2v4.4c0 3.5-2.4 6.1-5.8 7.3-3.4-1.2-5.8-3.8-5.8-7.3V7.2z" },
      { d: "M12 8.6v6.8", stroke: true, width: 1.4, cut: true },
    ],
  },
  // 渦と星(橙の円)
  chain: {
    tint: "#ffe3ba", bg: "#ff9a1f", ring: "#ffcf5c", color: "#2a1600",
    paths: [
      { d: "M12 6.4a5.6 5.6 0 1 1-5.3 3.8", stroke: true, width: 1.8 },
      { d: "M12 9.2l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z" },
    ],
  },
  // 炸裂(赤の円)
  ult: {
    tint: "#ffccd2", bg: "#ff4757", ring: "#ffb3bc", color: "#ffffff",
    paths: [{ d: "M12 5l1.3 3.6 3.6-1.4-1.4 3.6L19 12l-3.5 1.2 1.4 3.6-3.6-1.4L12 19l-1.3-3.6-3.6 1.4 1.4-3.6L5 12l3.5-1.2-1.4-3.6 3.6 1.4z" }],
  },
};

// ───────── 回し方シミュレーターのボタン表記(機種別) ─────────
// "icon" は上の BTN_ICON のアイコン＋ BTN のラベル(通常攻撃/強化特殊…)。これが初期値
export type PadLayout = "icon" | "ps" | "xbox" | "pc";
export const DEFAULT_PAD_LAYOUT: PadLayout = "icon";

export const PAD_LAYOUTS: { id: PadLayout; label: string }[] = [
  { id: "icon", label: "アイコン" },
  { id: "ps", label: "PS" },
  { id: "xbox", label: "Xbox" },
  { id: "pc", label: "PC" },
];

type PadKey = "normal" | "special" | "ex" | "dodge" | "cancel" | "ult" | "chain" | "assist" | "next" | "prev";

// 各機種の初期配置(docs/rotation-sim/SPEC.md「手順文のトークン」)
const PAD: Record<Exclude<PadLayout, "icon">, Record<PadKey, string>> = {
  ps:   { normal: "□", special: "△", ex: "△", dodge: "✕", cancel: "✕", ult: "R2", chain: "L1/R1", assist: "R1/L1", next: "R1", prev: "L1" },
  xbox: { normal: "X", special: "Y", ex: "Y", dodge: "A", cancel: "A", ult: "RT", chain: "LB/RB", assist: "RB/LB", next: "RB", prev: "LB" },
  pc:   { normal: "左クリック", special: "E", ex: "E", dodge: "Shift", cancel: "回避キー", ult: "Q", chain: "Q/E", assist: "Space/C", next: "Space", prev: "C" },
};

// ボタン1つ分の表記(長押しは含まない。表示側で「長押し」を添える)
export function padLabel(p: PadPress, layout: PadLayout): string {
  if (layout === "icon") {
    if (p.btn === "dodge" && p.cancel) return "連携キャンセル";
    const base = BTN[p.btn].label;
    return p.dir ? `${base}(${p.dir === "next" ? "次" : "前"})` : base;
  }
  const key: string = p.btn === "assist" && p.dir ? p.dir : p.btn === "dodge" && p.cancel ? "cancel" : p.btn;
  return PAD[layout][key as PadKey] ?? BTN[p.btn].label;
}
