import type { ButtonId } from "./types";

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
