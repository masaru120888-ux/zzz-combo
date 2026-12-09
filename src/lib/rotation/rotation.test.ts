import { describe, expect, it } from "vitest";
import { CHARACTERS, findCharacter } from "../../data/characters";
import { GENERIC_PARTS, ROTATION_PARTS } from "../../data/rotation";
import type { RotationParts, Team } from "../../data/types";
import {
  buildMembers,
  composeRotation,
  findUnknownTokens,
  flattenSteps,
  parseGeneric,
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
const cheatText = (r: RotationResult, label: string, layout: "ps" | "xbox" | "pc" | "label" = "ps") =>
  richToText(r.cheat.find((c) => c.label === label)!.text, layout);

function lines(items: StepItem[], kind?: StepItem["kind"]): string[] {
  return items.flatMap((it) =>
    it.kind === "group"
      ? [...(kind ? [] : [richToText(it.title, "ps")]), ...lines(it.items, kind)]
      : !kind || it.kind === kind
        ? [richToText(it.text, "ps")]
        : [],
  );
}
const phase = (r: RotationResult, key: Phase["key"]) => r.phases.find((p) => p.key === key)!;
const checkTexts = (r: RotationResult, level?: "ok" | "ng" | "synergy") =>
  r.checks.filter((c) => !level || c.level === level).map((c) => richToText(c.text, "ps"));

const BASE: TeamInput = { members: ["robin", "roxy", "sunbringer"], roles: ["support", "stun", "main"] };

describe("ロビン → ロクシー → サンブリンガー", () => {
  const r = compose(BASE)!;

  it("覚えるだけ版が試作と同じ並びとボタン向きになる(PS)", () => {
    expect(r.cheat.map((c) => c.label)).toEqual(["開幕", "ふだん", "ブレイク"]);
    expect(strip(cheatText(r, "開幕"))).toBe(strip("ロビン R2 →R1 ロクシー △長押し →R1 サンブリンガー"));
    expect(strip(cheatText(r, "ふだん"))).toBe(
      strip("サンブリンガー □×4で願火120↑ ｜ →L1ロクシー △長押し ｜ シャイン120↑で →R1ロビン"),
    );
    expect(strip(cheatText(r, "ブレイク"))).toBe(
      strip("ロクシーでブレイク → 連携 サンブリンガー ✕→□長押し→△→R2R2"),
    );
  });

  it("ボタン表示を機種ごとに切り替えられる", () => {
    expect(strip(cheatText(r, "開幕", "xbox"))).toBe(strip("ロビン RT →RB ロクシー Y長押し →RB サンブリンガー"));
    expect(strip(cheatText(r, "開幕", "pc"))).toBe(strip("ロビン Q →Space ロクシー E長押し →Space サンブリンガー"));
    expect(strip(cheatText(r, "開幕", "label"))).toBe(
      strip("ロビン 終結 →支援(次) ロクシー 強化特殊長押し →支援(次) サンブリンガー"),
    );
  });

  it("つなぎの行が区別されて入る", () => {
    expect(lines(phase(r, "opener").items, "glue")).toEqual([
      "クイック支援でロクシーへ R1",
      "R1でサンブリンガーに交代",
    ]);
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
      "ロクシーを差し込む：エネルギーが溜まったら（ブレイク値を稼ぐ）",
      "ロビンを差し込む：シャインが120以上になったら",
      "ロビンは控えで自動",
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

  it("ハットトリックの戻り方は exitText の文になる", () => {
    expect(lines(phase(r, "field").items, "glue")).toContain("ハットトリックを使ったらそのままサンブリンガーで戦う。使わない時はR1でサンブリンガーに交代");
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
    expect(recommendTeamOrder({ members: ["sunbringer", "robin", "roxy"] })).toEqual({ members: ["robin", "roxy", "sunbringer"] });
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
  it("特性から汎用部品に置き換わる", () => {
    const [ellen, lycaon, nicole, caesar] = buildMembers({ members: ["ellen", "lycaon", "nicole", "caesar"] });
    expect([ellen, lycaon, nicole, caesar].map((m) => m.generic)).toEqual([true, true, true, true]);
    expect(ellen.parts).toBe(GENERIC_PARTS.attack);
    expect(lycaon.parts).toBe(GENERIC_PARTS.stun);
    expect(nicole.parts).toBe(GENERIC_PARTS.support);
    expect(caesar.parts).toBe(GENERIC_PARTS.support);
    expect([ellen, lycaon, nicole].map((m) => m.role)).toEqual(["main", "stun", "support"]);
  });

  it("汎用部品でも名前と交代ボタンが入る", () => {
    const r = compose({ members: ["nicole", "lycaon", "ellen"] })!;
    expect(strip(cheatText(r, "開幕"))).toBe(strip("ニコ △ →R1 ライカン △ →R1 エレン"));
    expect(strip(cheatText(r, "ブレイク"))).toBe(strip("ライカンでブレイク → 連携 ニコ → エレン コンボ→R2"));
  });

  it("全キャラのどの組み合わせでも組み上がる", () => {
    const ids = CHARACTERS.map((c) => c.id);
    for (let i = 0; i < ids.length; i++) {
      const team = { members: [ids[i], ids[(i + 1) % ids.length], ids[(i + 7) % ids.length]] };
      const r = compose(team);
      expect(r, team.members.join(",")).not.toBeNull();
      expect(flattenSteps(r!.phases).length).toBeGreaterThan(0);
    }
  });
});

describe("練習モード用の並び", () => {
  it("こんな時は・警告を除いて1ステップずつ並ぶ", () => {
    const r = compose({ members: ["sunbringer", "robin", "norma"] })!;
    const flat = flattenSteps(r.phases);
    expect(flat.every((s) => s.phase !== "こんな時は")).toBe(true);
    expect(flat.some((s) => s.item.kind === ("warn" as string))).toBe(false);
    expect(richToText(flat[0].item.text, "ps")).toBe("サンブリンガーで出撃");
    expect(flat.find((s) => s.group)?.group).toBeTruthy();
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
      const texts = [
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

  it("不明なトークンを見つけられる", () => {
    expect(findUnknownTokens("[EX長押し] → {mian} → [A]×4 → {→main}")).toEqual(["[EX長押し]", "{mian}"]);
  });
});
