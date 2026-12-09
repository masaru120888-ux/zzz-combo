// キャラ同士の相性。攻略サイトのおすすめ・追加能力の発動条件・特性/属性へのバフから計算する
// (データは src/data/builds。AIの推測ではなく出典の表と文を規則で組み合わせるだけ)
import { CHARACTERS, findCharacter } from "../data/characters";
import { findBuild } from "../data/builds";
import type { AbilityCond, AffinityRule, Character } from "../data/types";

export type ReasonKind = "site" | "buff" | "good" | "ability" | "bad";

export interface Reason {
  kind: ReasonKind;
  from: string;   // 誰の性質か(キャラid)
  to: string;     // 誰に向けたものか(キャラid)
  text: string;
  weight: number;
}

const WEIGHT: Record<ReasonKind, number> = { site: 3, buff: 2, good: 1, ability: 1, bad: -3 };

const sameFaction = (a: Character, b: Character) =>
  !!a.faction && a.faction !== "未確認" && a.faction === b.faction;

// 追加能力が発動するか。true/false、自動で判定できない条件だけが残ったら null
export function abilityActive(owner: Character, cond: AbilityCond, others: Character[]): boolean | null {
  const hit = others.some(
    (o) =>
      o.id !== owner.id &&
      ((cond.spec ?? []).includes(o.role) ||
        (!!cond.sameAttr && o.attr === owner.attr) ||
        (!!cond.sameFaction && sameFaction(owner, o))),
  );
  if (hit) return true;
  return cond.other ? null : false;
}

export function ruleMatches(rule: Pick<AffinityRule, "match">, c: Character): boolean {
  const { spec, attr } = rule.match;
  if (!spec && !attr) return false;
  return (!spec || spec.includes(c.role)) && (!attr || attr.includes(c.attr));
}

// x の性質のうち、y に向くもの(x → y の一方向)
export function directed(x: Character, y: Character): Reason[] {
  if (x.id === y.id) return [];
  const bx = findBuild(x.id);
  if (!bx) return [];
  const out: Reason[] = [];
  const add = (kind: ReasonKind, text: string) => out.push({ kind, from: x.id, to: y.id, text, weight: WEIGHT[kind] });

  const p = bx.partners.find((q) => q.id === y.id);
  if (p) add("site", `${x.name}のおすすめ相方（${p.site}）${p.reason ? "：" + p.reason : ""}`);
  for (const r of bx.rules) {
    if (!ruleMatches(r, y)) continue;
    if (r.kind === "buff") add("buff", `${x.name}のバフが${y.name}に効く：${r.text}`);
    else if (r.kind === "good") add("good", `${x.name}と相性：${r.text}`);
    else add("bad", `${x.name}と相性が悪い：${r.text}`);
  }
  if (abilityActive(x, bx.ability.any, [y])) add("ability", `${y.name}で${x.name}の追加能力「${bx.ability.name}」が発動`);
  return out;
}

// x と y の相性(両方向)
export function between(x: Character, y: Character): Reason[] {
  return [...directed(x, y), ...directed(y, x)];
}

export const scoreOf = (reasons: Reason[]) => reasons.reduce((s, r) => s + r.weight, 0);

export interface Recommendation {
  char: Character;
  score: number;
  reasons: Reason[];
}

const KIND_ORDER: ReasonKind[] = ["site", "buff", "good", "ability", "bad"];
const sortReasons = (rs: Reason[]) => [...rs].sort((a, b) => KIND_ORDER.indexOf(a.kind) - KIND_ORDER.indexOf(b.kind));

// x と相性の良いキャラ(点数の高い順)
export function recommendFor(x: Character, pool: Character[] = CHARACTERS, limit = 8): Recommendation[] {
  return pool
    .filter((c) => c.id !== x.id)
    .map((c) => {
      const reasons = between(x, c);
      return { char: c, score: scoreOf(reasons), reasons: sortReasons(reasons) };
    })
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score || pool.indexOf(a.char) - pool.indexOf(b.char))
    .slice(0, limit);
}

// x にバフをくれるキャラ(他キャラの buff ルールが x に当てはまる)
export function buffersOf(x: Character, pool: Character[] = CHARACTERS): { char: Character; rule: AffinityRule }[] {
  const out: { char: Character; rule: AffinityRule }[] = [];
  for (const c of pool) {
    if (c.id === x.id) continue;
    const rule = findBuild(c.id)?.rules.find((r) => r.kind === "buff" && ruleMatches(r, x));
    if (rule) out.push({ char: c, rule });
  }
  return out;
}

// x のルールに当てはまるキャラ
export function charsMatching(rule: AffinityRule, except: string, pool: Character[] = CHARACTERS): Character[] {
  return pool.filter((c) => c.id !== except && ruleMatches(rule, c));
}

// 攻略サイトのおすすめのうち、アプリに居ないキャラ(名前だけ表示)
export function partnersNotInApp(x: Character) {
  return (findBuild(x.id)?.partners ?? []).filter((p) => !p.id || !findCharacter(p.id));
}

// ───────── 編成 ─────────

export interface MemberAbility {
  char: Character;
  name: string;
  cond: string;
  active: boolean | null;
}

export interface TeamSynergy {
  abilities: MemberAbility[];
  pairs: { a: Character; b: Character; score: number; reasons: Reason[] }[];
  // 枠ごとの入れ替え候補(その枠以外のメンバーとの相性が高い順)
  swaps: { out: Character; candidates: Recommendation[] }[];
}

export function teamSynergy(members: Character[], pool: Character[] = CHARACTERS, perSlot = 3): TeamSynergy {
  const abilities = members.flatMap((m) => {
    const b = findBuild(m.id);
    return b ? [{ char: m, name: b.ability.name, cond: b.ability.cond, active: abilityActive(m, b.ability.any, members) }] : [];
  });
  const pairs = [];
  for (let i = 0; i < members.length; i++) {
    for (let j = i + 1; j < members.length; j++) {
      const reasons = sortReasons(between(members[i], members[j]));
      pairs.push({ a: members[i], b: members[j], score: scoreOf(reasons), reasons });
    }
  }
  const inTeam = new Set(members.map((m) => m.id));
  const swaps = members.length < 2 ? [] : members.map((out) => {
    const rest = members.filter((m) => m !== out);
    const candidates = pool
      .filter((c) => !inTeam.has(c.id))
      .map((c) => {
        const reasons = sortReasons(rest.flatMap((m) => between(c, m)));
        return { char: c, score: scoreOf(reasons), reasons };
      })
      .filter((r) => r.score > scoreOf(rest.flatMap((m) => between(out, m))))
      .sort((a, b) => b.score - a.score || pool.indexOf(a.char) - pool.indexOf(b.char))
      .slice(0, perSlot);
    return { out, candidates };
  });
  return { abilities, pairs, swaps };
}

// 編成作成画面の印: 選んだメンバーとの相性の合計
export function scoreWithMembers(c: Character, memberIds: string[]): { score: number; reasons: Reason[] } {
  const reasons = memberIds
    .filter((id) => id !== c.id)
    .flatMap((id) => {
      const m = findCharacter(id);
      return m ? between(c, m) : [];
    });
  return { score: scoreOf(reasons), reasons: sortReasons(reasons) };
}
