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

export type StepItem =
  | { kind: "step"; owner: Who; text: Rich }   // そのキャラで行う操作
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
  text: Rich;
}

export interface RotationResult {
  phases: Phase[];
  cheat: CheatLine[];
  checks: Check[];
}

// 練習モードの1ステップ
export interface PracticeStep {
  phase: string;
  group: Rich | null;
  item: Exclude<StepItem, { kind: "group" } | { kind: "warn" }>;
}
