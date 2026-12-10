import type { Character, PadPress, RoleKey, RotationParts } from "../../data/types";

// エンジンに渡す1人分。並び順(配列の順)＝ゲーム内の並び。空き枠は含めない
export interface RotationMember {
  char: Character;
  parts: RotationParts;
  role: RoleKey;
}

export interface Who {
  id: string;
  name: string;
}

// 表示用の文の部品。機種ごとのボタン表記や色はReact側で決める
export type Seg =
  | { t: "text"; text: string }
  | ({ t: "btn" } & PadPress)
  | ({ t: "name" } & Who)             // パーティのキャラ
  | { t: "nobody" }                   // その役割のキャラがいない(未編成)
  | { t: "role"; role: RoleKey | "self" } // 汎用表示(キャラ詳細):〈メイン〉など
  | { t: "sep"; text: "→" | "｜" };   // 覚えるだけ版の区切り

export type Rich = Seg[];

// コンボ1つ分(手順は1手ずつ)
export interface ComboView {
  name: string;
  steps: Rich[];
  note?: Rich;
}

export type StepItem =
  | { kind: "step"; owner: Who; text: Rich }   // そのキャラで行う操作
  | { kind: "combo"; owner: Who; combo: ComboView } // その場面で使うコンボ
  | { kind: "glue"; text: Rich }               // つなぎ(交代・クイック支援・連携)
  | { kind: "note"; text: Rich }
  | { kind: "warn"; text: Rich }
  | { kind: "group"; title: Rich; items: StepItem[] };

export type PhaseKey = "opener" | "field" | "break" | "react";

export interface Phase {
  key: PhaseKey;
  title: string;   // 開幕 / ブレイクまで / ブレイクしたら / こんな時は
  lead: string;
  items: StepItem[];
}

export interface CheatLine {
  label: "開幕" | "ふだん" | "ブレイク";
  text: Rich;
}

export interface Check {
  level: "ok" | "ng" | "synergy";
  from: "role" | "need" | "synergy"; // 役割の不足 / 追加能力の条件 / 相性
  text: Rich;
}

export interface RotationResult {
  phases: Phase[];
  cheat: CheatLine[];
  checks: Check[];
}

// 練習モードの1ステップ
export interface PracticeStep {
  phaseKey: PhaseKey;
  phase: string;
  group: Rich | null;
  item: Exclude<StepItem, { kind: "group" } | { kind: "warn" } | { kind: "combo" }>;
}

// 練習モードの場面の見出し(その場面の最初のステップ番号つき)
export interface PracticePhase {
  key: PhaseKey;
  title: string;
  start: number;
  count: number;
}

// ───────── キャラ詳細の「コンボ・回し方」(パーティ無しの条件別表示) ─────────
export type GuideKey = "opener" | "field" | "insert" | "offfield" | "break" | "react";

export interface GuideSection {
  key: GuideKey;
  title: Rich;     // 戦闘が始まったら / ブレイクまで / … / こんな時は の条件(トークン可)
  lead?: Rich;     // 補足(連携での扱いなど)
  steps: Rich[];
  combos: ComboView[];
}

export interface CharacterGuide {
  generic: boolean;           // 汎用部品(このキャラ専用ではない)
  summary?: Rich;               // ひとこと説明(トークン可)
  resources: [Rich, Rich][];     // [名前, 説明](どちらもトークン可)
  sections: GuideSection[];
}
