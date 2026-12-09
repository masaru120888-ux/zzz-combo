import type { PadPress, RoleKey } from "../../data/types";
import type { Rich, RotationMember, Seg } from "./types";

export const ROLE_LABEL: Record<RoleKey, string> = {
  main: "メイン",
  stun: "ブレイク",
  support: "サポート",
  sub: "サブ",
};
export const ROLE_KEYS = Object.keys(ROLE_LABEL) as RoleKey[];

export function isRoleKey(v: unknown): v is RoleKey {
  return typeof v === "string" && (ROLE_KEYS as string[]).includes(v);
}

// 手順文のボタントークン → 既存の ButtonId(SPEC「手順文のトークン」)
export const BUTTON_TOKENS: Record<string, PadPress> = {
  "A": { btn: "normal" },
  "A長": { btn: "normal", hold: true },
  "E": { btn: "special" },
  "E長": { btn: "special", hold: true },
  "EX": { btn: "ex" },
  "EX長": { btn: "ex", hold: true },
  "Q": { btn: "ult" },
  "D": { btn: "dodge" },
  "D長": { btn: "dodge", hold: true },
  "CC": { btn: "dodge", cancel: true },
  "連携": { btn: "chain" },
  "交代": { btn: "assist" },
};

const TOKEN_RE = /\[(A長|A|EX長|EX|E長|E|Q|D長|D|CC|連携|交代)\]|\{(→)?(main|stun|support|sub|self)\}/g;
const ANY_TOKEN_RE = /\[[^\]\s]*\]|\{[^}\s]*\}/g;

// 書き方の誤り([EX長押し] {mian} など)を見つける。データのチェック用
export function findUnknownTokens(text: string): string[] {
  return (text.match(ANY_TOKEN_RE) ?? []).filter((t) => !new RegExp(`^(?:${TOKEN_RE.source})$`).test(t));
}

// 並び順つきのメンバー(pos は空き枠を除いた並び)
export interface PlacedMember extends RotationMember {
  pos: number;
}

export interface TokenContext {
  members: PlacedMember[];
  roles: Partial<Record<RoleKey, PlacedMember>>;
  owner?: PlacedMember;   // {self} のキャラ
  from?: PlacedMember;    // {→x} の交代元(省略時は owner)
  short?: boolean;        // 覚えるだけ版の短い書き方
  generic?: boolean;      // パーティ無し(キャラ詳細)の表示: 〈メイン〉など
}

export const nameSeg = (m: PlacedMember | undefined): Seg =>
  m ? { t: "name", id: m.char.id, name: m.char.name } : { t: "nobody" };

// 交代ボタンの向き: 埋まっている枠だけで並びを数え、次のキャラなら next(R1)、それ以外は prev(L1)
export function swapDir(
  members: { pos: number }[],
  from: { pos: number } | undefined,
  to: { pos: number } | undefined,
): "next" | "prev" | null {
  const n = members.length;
  if (!from || !to || n < 2 || from.pos === to.pos) return null;
  return (from.pos + 1) % n === to.pos ? "next" : "prev";
}

export const swapBtn = (dir: "next" | "prev" | null): Seg[] =>
  dir ? [{ t: "btn", btn: "assist", dir }] : [];

// 隣り合う text をまとめながら足す
export function push(out: Rich, ...segs: (Seg | string)[]): Rich {
  for (const s of segs) {
    const seg: Seg = typeof s === "string" ? { t: "text", text: s } : s;
    if (seg.t === "text") {
      if (!seg.text) continue;
      const last = out[out.length - 1];
      if (last?.t === "text") {
        out[out.length - 1] = { t: "text", text: last.text + seg.text };
        continue;
      }
    }
    out.push(seg);
  }
  return out;
}

// 手順文をトークン解析して表示用の部品にする(試作の fmt())
export function parseText(text: string, ctx: TokenContext): Rich {
  const out: Rich = [];
  let at = 0;
  for (const m of text.matchAll(TOKEN_RE)) {
    push(out, text.slice(at, m.index));
    at = m.index! + m[0].length;
    const [, btn, arrow, role] = m;
    if (btn) {
      push(out, { t: "btn", ...BUTTON_TOKENS[btn] });
      continue;
    }
    const r = role as RoleKey | "self";
    if (ctx.generic) {
      const tag: Seg = { t: "role", role: r };
      if (arrow) push(out, { t: "btn", btn: "assist" }, "で", tag, "に交代");
      else push(out, tag);
      continue;
    }
    const who = r === "self" ? ctx.owner : ctx.roles[r];
    if (!arrow || !who) {
      push(out, nameSeg(who));
      continue;
    }
    const dir = swapDir(ctx.members, ctx.from ?? ctx.owner, who);
    if (ctx.short) push(out, "→", ...swapBtn(dir), nameSeg(who));
    else if (dir) push(out, ...swapBtn(dir), "で", nameSeg(who), "に交代");
    else push(out, nameSeg(who));
  }
  push(out, text.slice(at));
  return out;
}

// パーティ無しでの表示(キャラ詳細の「パーティ用の部品」)
export function parseGeneric(text: string): Rich {
  return parseText(text, { members: [], roles: {}, generic: true });
}
