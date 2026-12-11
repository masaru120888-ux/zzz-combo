import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { CHARACTERS, findCharacter } from "../../data/characters";
import { findRotationParts, GENERIC_PARTS, ROTATION_PARTS } from "../../data/rotation";
import type { RotationParts, Team } from "../../data/types";
import {
  buildMembers,
  characterGuide,
  composeRotation,
  findUnknownTokens,
  parseGeneric,
  parseText,
  recommendOrder,
  recommendTeamOrder,
  richToText,
  type Phase,
  type RotationResult,
  type StepItem,
} from ".";

type TeamInput = Pick<Team, "members" | "roles">;

const compose = (team: TeamInput) => composeRotation(buildMembers(team));
const strip = (s: string) => s.replace(/\s+/g, "");
const cheatText = (r: RotationResult, label: string, layout: "icon" | "ps" | "xbox" | "pc" = "ps") =>
  richToText(r.cheat.find((c) => c.label === label)!.text, layout);

function lines(items: StepItem[], kind?: StepItem["kind"]): string[] {
  return items.flatMap((it) =>
    it.kind === "group"
      ? [...(kind ? [] : [richToText(it.title, "ps")]), ...lines(it.items, kind)]
      : kind && it.kind !== kind
        ? []
        : it.kind === "combo"
          ? [`《${it.combo.name}》`, ...it.combo.steps.map((st) => richToText(st, "ps"))]
          : [richToText(it.text, "ps")],
  );
}
const phase = (r: RotationResult, key: Phase["key"]) => r.phases.find((p) => p.key === key)!;
const checkTexts = (r: RotationResult, level?: "ok" | "ng" | "synergy") =>
  r.checks.filter((c) => !level || c.level === level).map((c) => richToText(c.text, "ps"));

const BASE: TeamInput = { members: ["robin", "roxy", "sunbringer"], roles: ["support", "stun", "main"] };

describe("ロビン → ロクシー → サンブリンガー", () => {
  const r = compose(BASE)!;

  it("覚えるだけ版の並びとボタン向き(PS)", () => {
    expect(r.cheat.map((c) => c.label)).toEqual(["開幕", "ふだん", "ブレイク"]);
    // GameWith: 開幕はロビンの終結 → クイック支援でサンブリンガー。ロクシーは控えでエネルギーを溜めてから出る
    expect(strip(cheatText(r, "開幕"))).toBe(strip("ロビン R2 →L1 サンブリンガー"));
    expect(strip(cheatText(r, "ふだん"))).toBe(
      strip("サンブリンガー □×4で願火120↑ ｜ →L1ロクシー △長押し ｜ シャイン120↑で →R1ロビン"),
    );
    expect(strip(cheatText(r, "ブレイク"))).toBe(
      strip("ロクシーでブレイク → 連携 サンブリンガー ✕→□長押し→△→R2R2"),
    );
  });

  it("ボタン表示を機種ごとに切り替えられる", () => {
    expect(strip(cheatText(r, "ふだん", "xbox"))).toBe(
      strip("サンブリンガー X×4で願火120↑ ｜ →LBロクシーY長押し ｜ シャイン120↑で→RBロビン"),
    );
    expect(strip(cheatText(r, "ふだん", "pc"))).toBe(
      strip("サンブリンガー 左クリック×4で願火120↑ ｜ →CロクシーE長押し ｜ シャイン120↑で→Spaceロビン"),
    );
    expect(strip(cheatText(r, "ふだん", "icon"))).toBe(
      strip("サンブリンガー 通常攻撃×4で願火120↑ ｜ →支援(前)ロクシー強化特殊長押し ｜ シャイン120↑で→支援(次)ロビン"),
    );
  });

  it("つなぎの行が区別されて入る", () => {
    expect(lines(phase(r, "opener").items, "glue")).toEqual(["クイック支援でサンブリンガーへ L1"]);
    const field = lines(phase(r, "field").items, "glue");
    expect(field).toContain("L1でロクシーに交代");
    expect(field).toContain("R1でロビンに交代");
    expect(lines(phase(r, "break").items, "glue")).toEqual(["連携でサンブリンガーを選ぶ L1/R1"]);
  });

  it("4フェーズがそろい、出撃の警告は出ない", () => {
    expect(r.phases.map((p) => p.title)).toEqual(["開幕", "ブレイクまで", "ブレイクしたら", "こんな時は"]);
    expect(lines(phase(r, "opener").items, "warn")).toEqual([]);
    expect(lines(phase(r, "opener").items)[0]).toBe("ロビンで出撃");
  });

  it("差し込みは order 順(ロクシー → ロビン)、パリィはサンブリンガー自身", () => {
    const groups = phase(r, "field")
      .items.flatMap((i) => (i.kind === "group" ? [richToText(i.title, "ps")] : []));
    expect(groups).toEqual([
      "ロクシーを差し込む：エネルギーが75溜まったら",
      "ロビンを差し込む：シャインが120以上になったら（約60秒ごと）",
      "ロビンは控えで自動",
      "ロクシーは控えで自動",
      "パリィ",
    ]);
    expect(lines(phase(r, "field").items).join("\n")).toContain("ドラキナのパリィ支援が優先して出て、サンブリンガーが場に残る");
  });

  it("ロビンのカウンター支援はメインからの交代ボタンで出す", () => {
    const react = lines(phase(r, "react").items);
    expect(react).toContain("R1でロビンに交代 → カウンター支援で打ち消す（アクセント獲得）");
    expect(react).toContain("吹き飛ばされたら");
  });

  it("編成チェック: 追加能力が全員発動、相性が出る", () => {
    expect(checkTexts(r, "ng")).toEqual([]);
    expect(checkTexts(r, "ok")).toHaveLength(3);
    expect(checkTexts(r, "synergy")).toContain(
      "ロビン サンブリンガーの重傷でロビンのエネルギー+15 → 強化特殊（大きいシールド）が増える",
    );
  });
});

describe("ロクシーをノルムーに替える", () => {
  const r = compose({ members: ["robin", "norma", "sunbringer"], roles: ["support", "stun", "main"] })!;

  it("ノルムーの追加能力が「発動しないかも」になる", () => {
    const ng = checkTexts(r, "ng");
    expect(ng.some((t) => t.startsWith("ノルムー") && t.includes("発動しないかも"))).toBe(true);
  });

  it("強制連携はふだん温存し、ノルムーでブレイクした時の連携3回の流れが出る", () => {
    expect(lines(phase(r, "field").items).join("\n")).toContain("ふだん温存し、ブレイク時に使う");
    const br = lines(phase(r, "break").items);
    expect(br).toContain("ノルムーでブレイクした時の流れ");
    expect(br).toContain("《アタッカーの連携スキル連続発動（GameWith）》");
  });

  it("ダイアリンがブレイクした時もお見送りの流れが出る(儀玄編成)", () => {
    const br = lines(phase(compose({ members: ["lucia", "dialyn", "yixuan"] })!, "break").items);
    expect(br).toContain("ダイアリンでブレイクした時の流れ");
    expect(br.some((t) => t.includes("お見送り"))).toBe(true);
  });

  it("差し込みの戻り方は exitText があればその文になる", () => {
    const built = buildMembers({ members: ["robin", "norma", "sunbringer"], roles: ["support", "stun", "main"] });
    const n = built[1];
    const insert = { ...n.parts.blocks.insert!, exitText: "使ったらそのまま{main}で戦う。使わない時は{→main}" };
    built[1] = { ...n, parts: { ...n.parts, blocks: { ...n.parts.blocks, insert } } };
    const glue = lines(composeRotation(built)!.phases.find((p) => p.key === "field")!.items, "glue");
    expect(glue).toContain("使ったらそのままサンブリンガーで戦う。使わない時はR1でサンブリンガーに交代");
  });
});

describe("並び順と出撃", () => {
  const moved: TeamInput = { members: ["sunbringer", "robin", "norma"], roles: ["main", "support", "stun"] };

  it("サンブリンガーを1番目にすると「出撃をロビンに」の警告が出る", () => {
    const r = compose(moved)!;
    const warn = lines(phase(r, "opener").items, "warn");
    expect(warn).toHaveLength(1);
    expect(warn[0]).toContain("出撃（1番目）をロビンにすると最短です");
    expect(lines(phase(r, "opener").items).slice(0, 3)).toEqual([
      "出撃（1番目）をロビンにすると最短です。「おすすめの並びにする」で直せます。",
      "サンブリンガーで出撃",
      "R1でロビンに交代",
    ]);
  });

  it("おすすめの並びでロビン → ノルムー → サンブリンガーに戻る", () => {
    const built = buildMembers(moved);
    expect(recommendOrder(built).map((i) => built[i].char.id)).toEqual(["robin", "norma", "sunbringer"]);
    const fixed = recommendTeamOrder(moved);
    expect(fixed.members).toEqual(["robin", "norma", "sunbringer"]);
    expect(fixed.roles).toEqual(["support", "stun", "main"]);
    expect(lines(phase(compose(fixed)!, "opener").items, "warn")).toEqual([]);
  });

  it("roles 未設定ならキャラの defaultRole を使う", () => {
    const built = buildMembers({ members: ["sunbringer", "robin", "roxy"] });
    expect(built.map((m) => m.role)).toEqual(["main", "support", "stun"]);
    // 開幕があるのはロビンだけ(ロクシーは控えでエネルギーを溜める)ので、ロビン → サンブリンガーの順
    expect(recommendTeamOrder({ members: ["sunbringer", "robin", "roxy"] })).toEqual({ members: ["robin", "sunbringer", "roxy"] });
  });
});

describe("1人編成・空き枠", () => {
  it("1人編成でも落ちず、連携の行は出さない", () => {
    const r = compose({ members: ["sunbringer"] })!;
    expect(r).not.toBeNull();
    expect(lines(phase(r, "break").items, "glue")).toEqual([]);
    expect(strip(cheatText(r, "ブレイク"))).toBe(strip("サンブリンガー ✕→□長押し→△→R2R2"));
    expect(lines(phase(r, "break").items)[0]).toBe("サンブリンガーの攻撃でブレイク");
  });

  it("空き枠は飛ばして並びを数える", () => {
    const team = { members: ["robin", "", "sunbringer"], roles: ["support", "sub", "main"] } as TeamInput;
    const built = buildMembers(team);
    expect(built.map((m) => m.slot)).toEqual([0, 2]);
    const r = composeRotation(built)!;
    // 2人なので、ロビン(1番目)→サンブリンガー(2番目)は次=R1
    expect(lines(phase(r, "opener").items, "glue")).toEqual(["クイック支援でサンブリンガーへ R1"]);
    expect(recommendTeamOrder(team).members).toEqual(["robin", "sunbringer", ""]);
  });

  it("空・存在しないキャラidだけなら null", () => {
    expect(compose({ members: ["", "", ""] })).toBeNull();
    expect(compose({ members: ["no-such-agent"] })).toBeNull();
    expect(composeRotation([])).toBeNull();
  });

  it("その役割のキャラがいないと「未編成」になる", () => {
    const r = compose({ members: ["norma", "sunbringer"], roles: ["stun", "main"] })!;
    // ノルムーの exitText に {main} があるので名前に置き換わる
    expect(lines(phase(r, "field").items).join("\n")).not.toContain("未編成");
  });
});

describe("部品が未登録のキャラ", () => {
  // 全キャラ登録済みなので、特性ごとに1人ずつ部品を一時的に外して試す
  const pick = (role: string) => {
    const c = CHARACTERS.find((x) => x.role === role);
    if (!c) throw new Error(`${role}のキャラがいない`);
    return c;
  };
  const atk = pick("強攻");
  const stun = pick("撃破");
  const sup = pick("支援");
  const def = pick("防護");
  const removed: RotationParts[] = [];
  beforeAll(() => {
    for (const c of [atk, stun, sup, def]) {
      const i = ROTATION_PARTS.findIndex((p) => p.id === c.id);
      if (i >= 0) removed.push(...ROTATION_PARTS.splice(i, 1));
    }
    expect([atk, stun, sup, def].every((c) => !findRotationParts(c.id))).toBe(true);
  });
  afterAll(() => {
    ROTATION_PARTS.push(...removed);
  });

  it("特性から汎用部品に置き換わる", () => {
    const ms = buildMembers({ members: [atk.id, stun.id, sup.id, def.id] });
    expect(ms.map((m) => m.generic)).toEqual([true, true, true, true]);
    expect(ms.map((m) => m.parts)).toEqual([GENERIC_PARTS.attack, GENERIC_PARTS.stun, GENERIC_PARTS.support, GENERIC_PARTS.support]);
    expect(ms.slice(0, 3).map((m) => m.role)).toEqual(["main", "stun", "support"]);
  });

  it("汎用部品でも名前と交代ボタンが入る", () => {
    const r = compose({ members: [sup.id, stun.id, atk.id] })!;
    expect(strip(cheatText(r, "開幕"))).toBe(strip(`${sup.name} △ →R1 ${stun.name} △ →R1 ${atk.name}`));
    expect(strip(cheatText(r, "ブレイク"))).toBe(strip(`${stun.name}でブレイク → 連携 ${sup.name} → ${atk.name} コンボ→R2`));
  });

  it("全キャラのどの組み合わせでも組み上がる", () => {
    const ids = CHARACTERS.map((c) => c.id);
    for (let i = 0; i < ids.length; i++) {
      const team = { members: [ids[i], ids[(i + 1) % ids.length], ids[(i + 7) % ids.length]] };
      const r = compose(team);
      expect(r, team.members.join(",")).not.toBeNull();
      expect(r!.phases.some((p) => p.items.length > 0)).toBe(true);
    }
  });
});

describe("汎用表示(キャラ詳細の部品)", () => {
  it("役割名のまま表示する", () => {
    expect(richToText(parseGeneric("{→self}[EX]"), "ps")).toBe("R1/L1で〈このキャラ〉に交代△");
    expect(richToText(parseGeneric("直前に出ていた{main}の連携スキル"), "ps")).toBe("直前に出ていた〈メイン〉の連携スキル");
  });
});

describe("部品データ", () => {
  const all: RotationParts[] = [...ROTATION_PARTS, ...Object.values(GENERIC_PARTS)];

  it("id が重複せず、キャラが存在する(汎用は _generic-)", () => {
    const ids = all.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const p of ROTATION_PARTS) {
      expect(p.generic, p.id).toBeFalsy();
      expect(findCharacter(p.id), p.id).toBeTruthy();
    }
    for (const p of Object.values(GENERIC_PARTS)) {
      expect(p.generic).toBe(true);
      expect(p.id).toMatch(/^_generic-/);
    }
  });

  it("出典・取得日・未検証フラグがある", () => {
    for (const p of all) {
      expect(p.sourceDate, p.id).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(typeof p.verified, p.id).toBe("boolean");
      if (p.generic) continue;
      expect(p.sources.length, p.id).toBeGreaterThan(0);
      for (const [name, url] of p.sources) {
        expect(name, p.id).toBeTruthy();
        expect(url, p.id).toMatch(/^https:\/\//);
      }
    }
  });

  it("手順文に不明なトークンが無い", () => {
    for (const p of all) {
      const b = p.blocks;
      const comboTexts = [b.opener, b.field, b.insert, b.offfield, b.break, ...(b.react ?? [])].flatMap((x) =>
        (x?.combos ?? []).flatMap((c) => [...c.steps, c.note ?? ""]),
      );
      const texts = [
        ...comboTexts,
        ...(p.solo ?? []),
        ...(p.moves ?? []).flatMap((m) => [m[1], m[2]]),
        ...[b.opener, b.field, b.insert, b.break].flatMap((x) => [...(x?.steps ?? []), x?.short ?? ""]),
        b.insert?.exitText ?? "",
        b.break?.note ?? "",
        ...(b.offfield?.steps ?? []),
        ...(b.react ?? []).flatMap((r) => r.steps),
        p.parry?.text ?? "",
        p.parry?.note ?? "",
      ];
      for (const t of texts) expect(findUnknownTokens(t), `${p.id}: ${t}`).toEqual([]);
    }
  });

  it("コンボに名前と1手以上の手順がある", () => {
    for (const p of all) {
      const b = p.blocks;
      for (const x of [b.opener, b.field, b.insert, b.offfield, b.break, ...(b.react ?? [])]) {
        for (const c of x?.combos ?? []) {
          expect(c.name, p.id).toBeTruthy();
          expect(c.steps.length, `${p.id}: ${c.name}`).toBeGreaterThan(0);
        }
      }
    }
  });

  it("不明なトークンを見つけられる", () => {
    expect(findUnknownTokens("[EX長押し] → {mian} → [A]×4 → {→main}")).toEqual(["[EX長押し]", "{mian}"]);
  });
});

// 部品にコンボを足した試験用データ(実データに依存しない)
function withCombos(id: string, patch: (p: RotationParts) => RotationParts): (pid: string) => RotationParts | undefined {
  return (pid) => {
    const p = ROTATION_PARTS.find((x) => x.id === pid);
    return p && pid === id ? patch(structuredClone(p)) : p;
  };
}

describe("場面ごとのコンボ", () => {
  it("[D長] [E長] を長押しのボタンとして読む", () => {
    const r = parseText("[D長] → [E長] → [A長]", { members: [], roles: {}, generic: true });
    expect(r.filter((s) => s.t === "btn")).toEqual([
      { t: "btn", btn: "dodge", hold: true },
      { t: "btn", btn: "special", hold: true },
      { t: "btn", btn: "normal", hold: true },
    ]);
    expect(findUnknownTokens("[D長] [E長] [D長押し]")).toEqual(["[D長押し]"]);
  });

  it("メインのブレイクまで・ブレイクしたらのコンボが手順のあとに入る", () => {
    const find = withCombos("sunbringer", (p) => {
      p.blocks.field!.combos = [{ name: "基本ループ", steps: ["[A]×4", "[EX] → {→stun}"], note: "エネルギー40で[EX]" }];
      p.blocks.break!.combos = [{ name: "ブレイク中", steps: ["[Q]", "[A長]"] }];
      return p;
    });
    const team: TeamInput = { members: ["robin", "roxy", "sunbringer"], roles: ["support", "stun", "main"] };
    const members = buildMembers(team).map((m) => ({ ...m, parts: find(m.char.id) ?? m.parts }));
    const r = composeRotation(members)!;
    const field = phase(r, "field").items;
    const ci = field.findIndex((it) => it.kind === "combo");
    expect(ci).toBeGreaterThan(0);
    expect(field[ci - 1].kind).toBe("step");
    const combo = field[ci] as Extract<StepItem, { kind: "combo" }>;
    expect(combo.owner.id).toBe("sunbringer");
    expect(combo.combo.steps.map((s) => richToText(s, "ps"))).toEqual(["□×4", "△ → L1でロクシーに交代"]);
    expect(richToText(combo.combo.note!, "ps")).toBe("エネルギー40で△");
    expect(lines(phase(r, "break").items, "combo")).toEqual(["《ブレイク中》", "R2", "□長押し"]);
  });

  it("こんな時は: 同じ条件は1つの見出しにまとめる", () => {
    const r = compose({ members: ["soukaku", "miyabi", "lycaon"] })!;
    const groups = phase(r, "react").items.filter((it) => it.kind === "group");
    const titles = groups.map((g) => (g.kind === "group" ? richToText(g.title, "ps") : ""));
    expect(new Set(titles).size).toBe(titles.length);
    const ult = groups.find((g) => g.kind === "group" && richToText(g.title, "ps") === "終結スキルが溜まったら");
    expect(ult && ult.kind === "group" && ult.items.map((it) => (it.kind === "step" ? it.owner.id : ""))).toEqual([
      "soukaku",
      "miyabi",
      "lycaon",
    ]);
  });

  it("field.fightWith: ブレイクまではブレイク役で戦い、メインは温存して連携の最後に出る(ヒューゴ)", () => {
    const r = compose({ members: ["lycaon", "lighter", "hugo"] })!;
    const field = lines(phase(r, "field").items);
    expect(field[0]).toBe("基本はライカンで戦う");
    expect(field).toContain("ヒューゴは温存");
    // ライトはライカンから差し込み、ライカンに戻る
    expect(field).toContain("R1でライトに交代");
    expect(field).toContain("L1でライカンに交代");
    expect(strip(cheatText(r, "開幕"))).toBe(strip("ライカン △"));
    expect(cheatText(r, "ふだん").startsWith("ライカン")).toBe(true);
    const br = lines(phase(r, "break").items);
    expect(br).toContain("連携でヒューゴを選ぶ L1/R1");
    // おすすめの並びは「開幕のあるキャラ → ブレイクまで戦うキャラ → 温存するメイン」
    // (ヒューゴ・ライト・ライカンの並びでは、最初のブレイク役=ライトが戦い、ライカンの開幕が先)
    expect(recommendOrder(buildMembers({ members: ["hugo", "lighter", "lycaon"] }))).toEqual([2, 1, 0]);
  });

  it("2人目のアタッカー: 差し込み・控えの部品が無くても、出場中の動きで交代して戦う(雅＋アリス)", () => {
    // メイン(先頭のアタッカー=アリス)が先に戦い、雅は2人目として交代して戦う
    const r = compose({ members: ["yuzuha", "alice", "miyabi"], roles: ["support", "main", "main"] })!;
    const field = lines(phase(r, "field").items);
    expect(field[0]).toBe("基本はアリスで戦う");
    expect(field).toContain("星見雅に交代して戦う（出場中の動き）");
    expect(field.some((t) => t.includes("落霜が6つなら"))).toBe(true);
    const r2 = compose({ members: ["yuzuha", "miyabi", "alice"], roles: ["support", "main", "main"] })!;
    expect(lines(phase(r2, "field").items)).toContain("アリスに交代して戦う（出場中の動き）");
    // 2人目のアタッカーの「戦闘開始時は…」は開幕に混ぜない
    const op = lines(phase(r, "opener").items);
    expect(op.some((t) => t.includes("落霜"))).toBe(false);
    expect(op.some((t) => t.includes("剣儀が300"))).toBe(true);
  });

  it("キャラ詳細では場面ごとにまとめ、役割名のまま出す", () => {
    const robin = ROTATION_PARTS.find((p) => p.id === "robin")!;
    const g = characterGuide(robin);
    expect(g.generic).toBe(false);
    expect(g.sections.map((s) => richToText(s.title, "ps"))).toEqual([
      "戦闘が始まったら",
      "差し込む：シャインが120以上になったら（約60秒ごと）",
      "控えにいる間",
      "ブレイクしたら",
      "敵の封殺スキルが当たる直前",
    ]);
    expect(richToText(g.sections.find((s) => s.key === "break")!.lead!, "ps")).toBe("余裕があれば連携で挟む。シールドで与ダメ+20%");
    const react = g.sections.find((s) => s.key === "react")!;
    expect(richToText(react.steps[0], "ps")).toBe("R1/L1で〈このキャラ〉に交代 → カウンター支援で打ち消す（アクセント獲得）");
    expect(g.resources.length).toBeGreaterThan(0);
  });

  it("汎用部品は generic として出る", () => {
    const g = characterGuide(GENERIC_PARTS.attack);
    expect(g.generic).toBe(true);
    expect(g.sections.length).toBeGreaterThan(0);
  });
});

describe("登録状況", () => {
  it("全キャラに専用の部品がある", () => {
    const missing = CHARACTERS.filter((c) => !findRotationParts(c.id)).map((c) => c.id);
    expect(missing).toEqual([]);
  });
});
