import type { Attr, Role } from "./types";

// 属性・特性の表示色/一覧。フィルタとバッジはここだけを参照する。
export const ATTRS: Attr[] = ["炎", "氷", "電気", "物理", "エーテル", "霜烈", "玄墨", "風", "凛刃", "燎源"];
export const ROLES: Role[] = ["強攻", "撃破", "異常", "支援", "防護", "命破", "鋭御"];

export const ATTR_COLOR: Record<Attr, string> = {
  炎: "#ff5a3c",
  氷: "#54c8ff",
  電気: "#3d7bff",
  物理: "#ffc82e",
  エーテル: "#ff5fd0",
  霜烈: "#a5f0ff",
  玄墨: "#c9b8ff",
  風: "#3ddc84",
  凛刃: "#c0c8d8",
  燎源: "#ff8a2b",
};

export const UI = {
  bg: "#111114",
  panel: "#1a1a20",
  panel2: "#202028",
  line: "#2e2e38",
  text: "#f2f2f5",
  sub: "#9a9aa8",
  accent: "#d6ff2e", // ZZZ系のライムイエロー
};

// 相性の理由の種類(src/lib/synergy.ts の ReasonKind)ごとの表示
export const REASON_STYLE: Record<"site" | "buff" | "good" | "ability" | "bad", { label: string; color: string }> = {
  site: { label: "攻略サイト", color: "#6fb8ff" },
  buff: { label: "バフ", color: "#3ecf6f" },
  good: { label: "相性", color: "#c08bff" },
  ability: { label: "追加能力", color: "#ffd23f" },
  bad: { label: "相性△", color: "#ff4757" },
};

// コアステータスの強調(必須ライン / 目標)
export const CORE_LEVEL_COLOR = { 必須: "#ff4757", 目標: "#ffb02e" } as const;
