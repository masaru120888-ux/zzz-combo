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

// 回し方の手順文で押すボタン(表示は buttons.ts の padLabel で各機種の表記に変換)
export interface PadPress {
  btn: ButtonId;
  hold?: boolean;            // 長押し
  dir?: "next" | "prev";     // 交代(assist)の向き。次のキャラ=R1、前のキャラ=L1
  cancel?: boolean;          // 連携キャンセル(dodge と同じボタン)
}

export type Attr =
  | "炎" | "氷" | "電気" | "物理" | "エーテル"
  | "霜烈" | "玄墨" | "風" | "凛刃" | "燎源";
export type Role = "強攻" | "撃破" | "異常" | "支援" | "防護" | "命破" | "鋭御";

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
}

// 3人編成(localStorageに保存。閲覧専用アプリのためサーバー保存はしない)
export interface Team {
  id: string;
  name: string;
  members: string[];     // Character.id ×3。並び＝ゲーム内の並び(1番目が出撃キャラ)
  roles?: RoleKey[];     // 回し方での役割(members と同じ長さ)。未設定ならキャラの defaultRole
  memo: string;          // 立ち回り・理想の動きのメモ(手入力)
  updatedAt: string;     // ISO日時
}

// ───────── 回し方シミュレーター(docs/rotation-sim/SPEC.md) ─────────
// 特性(Role: 強攻/撃破…)とは別物。パーティ内での役回り。
export type RoleKey = "main" | "stun" | "support" | "sub";

export type ExitKind = "quick" | "swap" | "stay";            // クイック支援で抜ける/ふつうに交代/そのまま
export type ChainUse = "main" | "before" | "optional" | "skip"; // 連携での扱い

// その場面で使うコンボ。手順は1手ずつ(トークン可)。キャラ詳細と編成の回し方の両方に出る
export interface ComboDef {
  name: string;
  steps: string[];
  note?: string;         // 補足(ポイント・注意)
}

export interface RotationBlock {
  steps: string[];       // 手順文(トークン可: [A] [EX長] {→main} など)
  short?: string;        // 「覚えるだけ版」に出す短い書き方
  combos?: ComboDef[];
}
export interface FieldBlock extends RotationBlock {
  fightWith?: RoleKey;   // ブレイクまでは別の役割のキャラで戦い、自分は温存する(ヒューゴなど)
}
export interface OpenerBlock extends RotationBlock {
  order?: number;        // 小さいほど先(省略時50)
  exit?: ExitKind;
}
export interface InsertBlock extends RotationBlock {
  order?: number;
  trigger?: string;      // 差し込むタイミング
  exit?: ExitKind;
  exitText?: string;     // exit の代わりに戻り方を文で書く
}
export interface BreakBlock extends RotationBlock {
  chainUse?: ChainUse;
  chainOrder?: number;
  chainNote?: string;
  note?: string;
}
export interface ReactBlock {
  when: string;
  steps: string[];
  combos?: ComboDef[];
}
export interface RotationBlocks {
  opener?: OpenerBlock;
  field?: FieldBlock;
  insert?: InsertBlock;
  offfield?: { steps: string[]; combos?: ComboDef[] };
  break?: BreakBlock;
  react?: ReactBlock[];
}

export interface ParryInfo {
  priority: number;      // 大きいほどパリィ役に選ばれる。0は対象外
  note?: string;
  self?: boolean;        // 自分でパリィが出るキャラ
  text?: string;         // self のときの説明文
}

// 他メンバーの 特性/タグ/役割/陣営 のどれかが合えば成立
export interface MemberMatch {
  spec?: Role[];
  tag?: string[];
  role?: RoleKey[];
  faction?: string[];
}
export interface NeedRule {
  any: MemberMatch;
  ok: string;
  ng: string;
}
export interface SynergyRule {
  when: MemberMatch;
  text: string;          // {names} が該当キャラ名に置き換わる
}

// src/data/rotation/<id>.json。メタ情報(名前・属性・特性・陣営)は Character 側を使う
export interface RotationParts {
  id: string;            // Character.id と同じ。汎用は "_generic-*"
  generic?: boolean;     // 汎用部品(未登録キャラの代わり)
  name?: string;         // 汎用部品の表示名
  defaultRole: RoleKey;
  tags?: string[];       // 相性判定用の目印(重傷 / DEF参照 / 連携で強い など)
  summary?: string;
  resources?: [string, string][];          // [名前, 説明]
  moves?: [string, string, string][];      // [技名, 操作, 説明]
  solo?: string[];
  blocks: RotationBlocks;
  parry?: ParryInfo;
  needs?: NeedRule[];
  synergy?: SynergyRule[];
  sources: [string, string][];             // [サイト名, URL]。汎用以外は1件以上必須
  sourceDate: string;
  verified: boolean;
}

// ───────── 理想ステータス・相性(src/data/builds/<id>.json) ─────────
// scripts/scrape で GameWith・Game8 から採取。全件 verified: false

// 追加能力の発動条件。どれか1つでも満たせば発動
export interface AbilityCond {
  spec?: Role[];           // この特性の仲間
  sameAttr?: boolean;      // 自身と同じ属性の仲間
  sameFaction?: boolean;   // 自身と同じ陣営の仲間
  other?: string;          // 自動では判定できない条件(『パリィ支援』を発動できる仲間 など)
}

// 特性・属性への相性。match はキー同士が AND、配列の中は OR
export interface AffinityRule {
  kind: "buff" | "good" | "bad";  // バフを配る / 組むと強い / 相性が悪い
  match: { spec?: Role[]; attr?: Attr[] };
  text: string;
  from: "ability" | "GameWith" | "Game8";
}

export interface BuildPartner {
  id?: string;             // アプリに居ないキャラは名前だけ
  name: string;
  reason?: string;
  site: "GameWith" | "Game8";
}

// 段階別の目標ステータス表(Game8 の「◯◯の会心率目標」)
export interface TargetTiers {
  head: string;                 // 出典の見出し(「星見雅の会心率は68%以上を目安に確保」)
  cols: string[];               // 段階(初心者/モチーフあり/モチーフなし/2凸モチーフ…)
  rows: [string, string[]][];   // [ステータス, 段階ごとの値]
  pick?: number;                // 出典が赤字で強調している列(cols の添字)
  note?: string;                // 前提(「ディスクは折枝の刀歌4セットを想定しています。」)
}

export interface CharacterBuild {
  id: string;
  core: {
    stat: string;          // コンセプトを発動するステータス(「開幕HP重視」など)
    headline: string;      // 出典の見出し
    target?: string;       // 強調表示する目標(「開幕最大HP 26,000以上」)
    why?: string;
    level?: "必須" | "目標";
  };
  targets?: [string, string][];   // 目標ステータス [ステータス, 値](GameWith)
  targetNote?: string;
  targetTiers?: TargetTiers;      // 段階別の目標ステータス(Game8)
  build: {
    wEngine: string | null;
    discs: { four: string[]; two: string[] };
    main: Record<"4" | "5" | "6", string[]>;
    sub: string;
  };
  partners: BuildPartner[];
  ability: { name: string; cond: string; effect: string; any: AbilityCond };
  rules: AffinityRule[];
  sources: [string, string][];
  sourceDate: string;
  verified: boolean;
}
