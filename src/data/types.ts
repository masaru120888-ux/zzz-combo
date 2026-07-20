export type ButtonId =
  | "normal"    // 通常
  | "special"   // 特殊
  | "ex"        // 強化特殊
  | "dodge"     // 回避
  | "counter"   // 回避反撃
  | "assist"    // 支援(交代)
  | "parry"     // パリィ支援
  | "chain"     // 連携
  | "ult";      // 終結

export interface ComboStep {
  btn: ButtonId;
  hold?: boolean;    // 長押し
  count?: number;    // 連打回数(2以上のとき表示)
  note?: string;     // 補足(例:「落霜獲得」)
}

export interface Combo {
  group: string;         // "基本ループ" | "状況別" | "応用" など
  name: string;
  desc: string;          // 1〜2文の説明
  steps: ComboStep[];
  source: string;        // 出典URL(必須)
  sourceDate: string;    // "2026-07-20"
  verified: boolean;     // 実機確認済みか
}

export type Attr =
  | "炎" | "氷" | "電気" | "物理" | "エーテル"
  | "霜烈" | "玄墨" | "風" | "凛刃";
export type Role = "強攻" | "撃破" | "異常" | "支援" | "防護" | "命破";

export interface Character {
  id: string;            // 英小文字。URLに使用
  name: string;
  faction: string;
  rarity: "S" | "A" | "Z"; // Z = ピュロイス(パエトーン戦闘形態)の特殊枠
  attr: Attr;
  role: Role;
  color: string;         // テーマ色 hex
  image?: string;        // 顔アイコン(public/chars/)。無ければプレースホルダ表示
  metaVerified?: boolean; // 属性・陣営・アイコン照合を確認済みか
  note?: string;         // メタ情報の確認メモ(未確認箇所など)
  combos: Combo[];
}

// 3人編成(localStorageに保存。閲覧専用アプリのためサーバー保存はしない)
export interface Team {
  id: string;
  name: string;
  members: string[];     // Character.id ×3
  memo: string;          // 立ち回り・理想の動きのメモ(手入力)
  updatedAt: string;     // ISO日時
}
