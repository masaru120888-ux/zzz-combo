// 回し方の合成エンジン。docs/rotation-sim/prototype.html の compose() の移植。
// DOMを持たない純粋関数で、表示用の構造化データを返す(描画はReact側)。
import type { ComboDef, ExitKind, MemberMatch, RoleKey, RotationBlocks } from "../../data/types";
import {
  nameSeg,
  parseText,
  push,
  swapBtn,
  swapDir,
  type PlacedMember,
  type TokenContext,
} from "./tokens";
import type {
  CheatLine,
  Check,
  ComboView,
  Phase,
  Rich,
  RotationMember,
  RotationResult,
  StepItem,
} from "./types";

const who = (m: PlacedMember) => ({ id: m.char.id, name: m.char.name });
const sep = (text: "→" | "｜"): Rich[number] => ({ t: "sep", text });

function block<K extends keyof RotationBlocks>(m: PlacedMember | undefined, k: K): RotationBlocks[K] | undefined {
  return m?.parts.blocks?.[k];
}

// 他メンバーの 特性 / タグ / 役割 / 陣営 のどれかが条件に合う人
function matchMembers(cond: MemberMatch | undefined, list: PlacedMember[]): PlacedMember[] {
  const c = cond ?? {};
  return list.filter(
    (o) =>
      (c.spec ?? []).includes(o.char.role) ||
      (c.tag ?? []).some((t) => (o.parts.tags ?? []).includes(t)) ||
      (c.role ?? []).includes(o.role) ||
      (!!o.char.faction && o.char.faction !== "未確認" && (c.faction ?? []).includes(o.char.faction)),
  );
}

// メイン = role が main の最初のキャラ。いなければ1番目
function pickRoles(M: PlacedMember[]): Partial<Record<RoleKey, PlacedMember>> & { main: PlacedMember } {
  return {
    main: M.find((m) => m.role === "main") ?? M[0],
    stun: M.find((m) => m.role === "stun"),
    support: M.find((m) => m.role === "support"),
    sub: M.find((m) => m.role === "sub"),
  };
}

// ブレイクまで戦うキャラ: ふつうはメイン。メインの field.fightWith の役割がいればそのキャラ(メインは温存)
function fieldBase(R: ReturnType<typeof pickRoles>): PlacedMember {
  const role = block(R.main, "field")?.fightWith;
  return (role && R[role]) || R.main;
}

// 開幕の順: ブレイクまで戦うキャラ以外で opener を持つキャラを order 順、最後にそのキャラ
// アタッカー(main)の opener は自分が先に戦う時だけの話なので、2人目のアタッカーや温存するメインのものは使わない
function openerSequence(M: PlacedMember[], base: PlacedMember): PlacedMember[] {
  const seq = M.filter((m) => m !== base && m.role !== "main" && block(m, "opener")).sort(
    (a, b) => (block(a, "opener")?.order ?? 50) - (block(b, "opener")?.order ?? 50),
  );
  seq.push(base);
  return seq;
}

export function comboView(c: ComboDef, parse: (t: string) => Rich): ComboView {
  return { name: c.name, steps: c.steps.map(parse), ...(c.note ? { note: parse(c.note) } : {}) };
}

const place = (members: RotationMember[]): PlacedMember[] => members.map((m, pos) => ({ ...m, pos }));

export function composeRotation(members: RotationMember[]): RotationResult | null {
  const M = place(members);
  if (!M.length) return null;
  const R = pickRoles(M);
  const main = R.main;

  const ctx = (owner: PlacedMember, from?: PlacedMember, extra?: Partial<TokenContext>): TokenContext => ({
    members: M,
    roles: R,
    owner,
    from: from ?? owner,
    ...extra,
  });
  // 手順のあとに、その場面のコンボを続ける
  const steps = (
    m: PlacedMember,
    list: string[] | undefined,
    from?: PlacedMember,
    combos?: ComboDef[],
  ): StepItem[] => [
    ...(list ?? []).map((t): StepItem => ({ kind: "step", owner: who(m), text: parseText(t, ctx(m, from)) })),
    ...(combos ?? []).map((c): StepItem => ({
      kind: "combo",
      owner: who(m),
      combo: comboView(c, (t) => parseText(t, ctx(m, from))),
    })),
  ];
  const btnTo = (a: PlacedMember, b: PlacedMember) => swapBtn(swapDir(M, a, b));
  const glue = (a: PlacedMember, b: PlacedMember | undefined, exit: ExitKind): StepItem | null => {
    if (!b || a === b || exit === "stay") return null;
    return exit === "quick"
      ? { kind: "glue", text: push([], "クイック支援で", nameSeg(b), "へ ", ...btnTo(a, b)) }
      : { kind: "glue", text: push([], ...btnTo(a, b), "で", nameSeg(b), "に交代") };
  };
  const short = (m: PlacedMember, b: { short?: string } | undefined, from?: PlacedMember): Rich =>
    b?.short ? parseText(b.short, ctx(m, from, { short: true })) : [];

  const phases: Phase[] = [];
  const cheat: CheatLine[] = [];

  /* 1 開幕 */
  const base = fieldBase(R);
  const seq = openerSequence(M, base);
  const op: StepItem[] = [];
  if (seq[0] !== M[0]) {
    op.push({
      kind: "warn",
      text: push([], "出撃（1番目）を", nameSeg(seq[0]), "にすると最短です。「おすすめの並びにする」で直せます。"),
    });
    op.push({ kind: "note", text: push([], nameSeg(M[0]), "で出撃") });
    const g = glue(M[0], seq[0], "swap");
    if (g) op.push(g);
  } else {
    op.push({ kind: "note", text: push([], nameSeg(seq[0]), "で出撃") });
  }
  seq.forEach((m, i) => {
    const b = block(m, "opener");
    if (b) op.push(...steps(m, b.steps, undefined, b.combos));
    else op.push({ kind: "step", owner: who(m), text: push([], "ここから戦闘開始") });
    const g = seq[i + 1] ? glue(m, seq[i + 1], b?.exit ?? "swap") : null;
    if (g) op.push(g);
  });
  phases.push({ key: "opener", title: "開幕", lead: "戦闘が始まったら1回だけ。", items: op });
  const openerLine: Rich = [];
  seq.forEach((m, i) => {
    if (i) push(openerLine, " ", sep("→"), ...btnTo(seq[i - 1], m));
    push(openerLine, nameSeg(m), " ", ...short(m, block(m, "opener")));
  });
  cheat.push({ label: "開幕", text: openerLine });

  /* 2 ブレイクまで */
  const nb: StepItem[] = [{ kind: "note", text: push([], "基本は", nameSeg(base), "で戦う") }];
  const field = block(main, "field");
  const baseField = base === main ? field : block(base, "field");
  if (baseField) nb.push(...steps(base, baseField.steps, undefined, baseField.combos));
  if (base !== main && field) {
    nb.push({ kind: "group", title: push([], nameSeg(main), "は温存"), items: steps(main, field.steps, undefined, field.combos) });
  }
  const inserts = M.filter((m) => m !== main && m !== base && block(m, "insert")).sort(
    (a, b) => (block(a, "insert")?.order ?? 50) - (block(b, "insert")?.order ?? 50),
  );
  for (const m of inserts) {
    const b = block(m, "insert")!;
    const items: StepItem[] = [
      { kind: "glue", text: push([], ...btnTo(base, m), "で", nameSeg(m), "に交代") },
      ...steps(m, b.steps, undefined, b.combos),
    ];
    if (b.exitText) items.push({ kind: "glue", text: parseText(b.exitText, ctx(m)) });
    else {
      const g = glue(m, base, b.exit ?? "swap");
      if (g) items.push(g);
    }
    nb.push({ kind: "group", title: push([], nameSeg(m), "を差し込む：", b.trigger ?? ""), items });
  }
  for (const m of M.filter((m) => m !== base && block(m, "offfield"))) {
    const b = block(m, "offfield")!;
    nb.push({ kind: "group", title: push([], nameSeg(m), "は控えで自動"), items: steps(m, b.steps, undefined, b.combos) });
  }
  // 差し込み・控えの部品が無い仲間(2人目のアタッカーなど)は、出場中の動きをそのまま交代して使う
  for (const m of M.filter((m) => m !== main && m !== base && !block(m, "insert") && !block(m, "offfield") && block(m, "field"))) {
    const f = block(m, "field")!;
    const items: StepItem[] = [
      { kind: "glue", text: push([], ...btnTo(base, m), "で", nameSeg(m), "に交代") },
      ...steps(m, f.steps, undefined, f.combos),
    ];
    const g = glue(m, base, "swap");
    if (g) items.push(g);
    nb.push({ kind: "group", title: push([], nameSeg(m), "に交代して戦う（出場中の動き）"), items });
  }
  const parry: StepItem[] = [];
  if (base.parts.parry?.self) {
    parry.push({ kind: "step", owner: who(base), text: parseText(base.parts.parry.text ?? "", ctx(base)) });
  } else {
    const pc = M.filter((m) => m !== base && (m.parts.parry?.priority ?? 0) > 0).sort(
      (a, b) => (b.parts.parry?.priority ?? 0) - (a.parts.parry?.priority ?? 0),
    )[0];
    if (pc) {
      parry.push({
        kind: "step",
        owner: who(pc),
        text: push([], "金色に光ったら", ...btnTo(base, pc), " → ", nameSeg(pc), "のパリィ支援 → ", { t: "btn", btn: "normal" }, "で支援突撃"),
      });
      if (pc.parts.parry?.note) parry.push({ kind: "note", text: parseText(pc.parts.parry.note, ctx(pc)) });
    } else {
      parry.push({ kind: "note", text: push([], "パリィに向く仲間がいません") });
    }
  }
  nb.push({ kind: "group", title: push([], "パリィ"), items: parry });
  phases.push({ key: "field", title: "ブレイクまで", lead: "ここを繰り返す。", items: nb });
  const fieldParts: Rich[] = [
    push([], nameSeg(base), " ", ...short(base, baseField)),
    ...inserts.map((m) => short(m, block(m, "insert"), base)),
  ].filter((r) => r.length);
  const fieldLine: Rich = [];
  fieldParts.forEach((r, i) => push(fieldLine, ...(i ? [" ", sep("｜"), " "] : []), ...r));
  cheat.push({ label: "ふだん", text: fieldLine });

  /* 3 ブレイクしたら */
  const br: StepItem[] = [];
  const breaker = R.stun ?? main;
  const brk = (m: PlacedMember) => block(m, "break");
  br.push({
    kind: "note",
    text: push([], nameSeg(breaker), M.length < 2 ? "の攻撃でブレイク" : "の攻撃でブレイク → 連携の選択が出る"),
  });
  // ブレイク役自身にブレイク中の流れ(コンボ)があれば先に出す。ブレイク役は最初の連携に選べないので、
  // 連携キャンセルで戻る流れ(ダイアリンのお見送り・ノルムーの強制連携など)がここに書いてある
  const bb = breaker !== main ? brk(breaker) : undefined;
  if (bb?.chainUse === "before" && bb.combos?.length) {
    br.push({
      kind: "group",
      title: push([], nameSeg(breaker), "でブレイクした時の流れ"),
      items: steps(breaker, bb.steps, undefined, bb.combos),
    });
  }
  const byChainOrder = (a: PlacedMember, b: PlacedMember) => (brk(a)?.chainOrder ?? 50) - (brk(b)?.chainOrder ?? 50);
  const chain = M.filter((m) => m !== main && brk(m)?.chainUse === "before")
    .sort(byChainOrder)
    .filter((m) => m !== breaker);
  const optional = M.filter((m) => m !== main && brk(m)?.chainUse === "optional").sort(byChainOrder);
  // メインがブレイクした場合は、仲間を1人挟んでからメインに戻す
  if (!chain.length && breaker === main) {
    const o = optional[0] ?? M.find((m) => m !== main);
    if (o) chain.push(o);
  }
  const chainPick = (m: PlacedMember): StepItem => ({
    kind: "glue",
    text: push([], "連携で", nameSeg(m), "を選ぶ ", { t: "btn", btn: "chain" }),
  });
  for (const m of chain) {
    br.push(chainPick(m));
    br.push(...steps(m, brk(m)?.steps, undefined, brk(m)?.combos));
  }
  const last = chain.length ? chain[chain.length - 1] : breaker;
  if (last !== main) br.push(chainPick(main));
  const mainBreak = brk(main);
  if (mainBreak) {
    br.push(...steps(main, mainBreak.steps, undefined, mainBreak.combos));
    if (mainBreak.note) br.push({ kind: "note", text: parseText(mainBreak.note, ctx(main)) });
  } else {
    br.push({ kind: "step", owner: who(main), text: parseText("一番火力が出るコンボ → [Q]", ctx(main)) });
  }
  const rest = optional.filter((m) => !chain.includes(m) && m !== breaker);
  if (rest.length) {
    const t = push([], "余裕があれば、", nameSeg(main), "の前に");
    rest.forEach((m, i) => {
      const note = brk(m)?.chainNote;
      push(t, i ? "・" : "", nameSeg(m), note ? `（${note}）` : "");
    });
    br.push({ kind: "note", text: push(t, "の連携も挟める") });
  }
  br.push({ kind: "note", text: push([], "ブレイクが終わったら「ブレイクまで」に戻る") });
  phases.push({ key: "break", title: "ブレイクしたら", lead: "ここで一気に火力を出す。", items: br });
  const breakLine: Rich = [];
  if (M.length < 2) push(breakLine, nameSeg(main), " ", ...short(main, mainBreak));
  else {
    push(breakLine, nameSeg(breaker), "でブレイク ", sep("→"), " 連携 ");
    [...chain, main].forEach((m, i) => push(breakLine, ...(i ? [" ", sep("→"), " "] : []), nameSeg(m)));
    push(breakLine, " ", ...short(main, mainBreak));
  }
  cheat.push({ label: "ブレイク", text: breakLine });

  /* 4 こんな時は */
  // 同じ条件(「終結スキルが溜まったら」など)は1つの見出しにまとめる
  const reacts = new Map<string, StepItem[]>();
  for (const m of M) {
    for (const r of block(m, "react") ?? []) {
      const when = r.when ?? "";
      reacts.set(when, [...(reacts.get(when) ?? []), ...steps(m, r.steps, main, r.combos)]);
    }
  }
  const rc: StepItem[] = [...reacts].map(([when, items]) => ({ kind: "group", title: push([], when), items }));
  rc.push({
    kind: "group",
    title: push([], "吹き飛ばされたら"),
    items: [{ kind: "note", text: push([], { t: "btn", btn: "assist" }, "でクイック支援（次・前どちらでも出せる）") }],
  });
  phases.push({ key: "react", title: "こんな時は", lead: "割り込みの操作。", items: rc });

  return { phases, cheat: cheat.map(trimLine), checks: teamChecks(M, R) };
}

// 編成チェック: 役割の不足、追加能力の発動条件(needs)、相性(synergy)
function teamChecks(M: PlacedMember[], R: ReturnType<typeof pickRoles>): Check[] {
  const checks: Check[] = [];
  if (M.filter((m) => m.role === "main").length > 1) {
    checks.push({ level: "ng", from: "role", text: push([], "メインが2人います。上のキャラを主役として組み立てます") });
  }
  if (!M.some((m) => m.role === "main")) {
    checks.push({ level: "ng", from: "role", text: push([], "メイン役がいないので", nameSeg(R.main), "を主役として組み立てます") });
  }
  if (M.length === 3 && !R.stun) {
    checks.push({ level: "ng", from: "role", text: push([], "ブレイク役がいません。ブレイクに時間がかかります") });
  }
  for (const m of M) {
    const others = M.filter((x) => x !== m);
    for (const n of m.parts.needs ?? []) {
      const hit = matchMembers(n.any, others);
      checks.push({ level: hit.length ? "ok" : "ng", from: "need", text: push([], nameSeg(m), " ", hit.length ? n.ok : n.ng) });
    }
    for (const s of m.parts.synergy ?? []) {
      const hit = matchMembers(s.when, others);
      if (!hit.length) continue;
      const names: Rich = [];
      hit.forEach((h, i) => push(names, i ? "・" : "", nameSeg(h)));
      const text = push([], nameSeg(m), " ");
      (s.text ?? "").split("{names}").forEach((part, i) => push(text, ...(i ? names : []), part));
      checks.push({ level: "synergy", from: "synergy", text });
    }
  }
  return checks;
}

// 覚えるだけ版の末尾の空白を落とす
function trimLine(line: CheatLine): CheatLine {
  const text = [...line.text];
  const last = text[text.length - 1];
  if (last?.t === "text") {
    const v = last.text.trimEnd();
    if (v) text[text.length - 1] = { t: "text", text: v };
    else text.pop();
  }
  return { ...line, text };
}

// おすすめの並び(開幕が最短になる順)。戻り値は members の添字の並び
export function recommendOrder(members: RotationMember[]): number[] {
  const M = place(members);
  if (!M.length) return [];
  const seq = openerSequence(M, fieldBase(pickRoles(M)));
  return [...seq, ...M.filter((m) => !seq.includes(m))].map((m) => m.pos);
}
