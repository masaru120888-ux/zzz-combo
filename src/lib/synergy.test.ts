import { describe, expect, it } from "vitest";
import { CHARACTERS, findCharacter } from "../data/characters";
import { BUILDS, findBuild } from "../data/builds";
import { ATTRS, ROLES } from "../data/theme";
import {
  abilityActive,
  between,
  buffersOf,
  recommendFor,
  scoreWithMembers,
  teamSynergy,
} from "./synergy";

const c = (id: string) => findCharacter(id)!;
const ids = (list: { char: { id: string } }[]) => list.map((x) => x.char.id);

describe("相性の良いキャラ", () => {
  it("命破の儀玄には、命破にバフを配るキャラが上位に来る", () => {
    const top = ids(recommendFor(c("yixuan"), undefined, 5));
    expect(top).toEqual(expect.arrayContaining(["astra", "jufufu", "panyinhu", "dialyn", "lucia"]));
  });

  it("命破の儀玄にバフをくれるキャラにリュシア・潘引壺が入る", () => {
    const buffers = buffersOf(c("yixuan"));
    expect(ids(buffers)).toEqual(expect.arrayContaining(["lucia", "panyinhu"]));
    expect(buffers.find((b) => b.char.id === "lucia")!.rule.match.spec).toContain("命破");
  });

  it("ロビンの一番の相方はサンブリンガー(攻略サイトのおすすめ＋バフ＋お互いの追加能力)", () => {
    const [first] = recommendFor(c("robin"));
    expect(first.char.id).toBe("sunbringer");
    expect(first.reasons.map((r) => r.kind)).toEqual(expect.arrayContaining(["site", "buff", "ability"]));
  });

  it("相性が悪い組み合わせは減点される(ビビアンと強攻)", () => {
    const r = between(c("vivian"), c("ellen"));
    expect(r.some((x) => x.kind === "bad" && x.from === "vivian")).toBe(true);
  });

  it("自分自身はおすすめに出ない", () => {
    for (const x of CHARACTERS) expect(ids(recommendFor(x, undefined, 50))).not.toContain(x.id);
  });
});

describe("追加能力の発動条件", () => {
  it("特性で判定する", () => {
    expect(abilityActive(c("robin"), findBuild("robin")!.ability.any, [c("roxy")])).toBe(true);
    expect(abilityActive(c("robin"), findBuild("robin")!.ability.any, [c("ellen")])).toBe(false);
  });

  it("[命途] は命破として扱う(リュシア)", () => {
    expect(findBuild("lucia")!.ability.any.spec).toContain("命破");
    expect(abilityActive(c("lucia"), findBuild("lucia")!.ability.any, [c("yixuan")])).toBe(true);
  });

  it("同じ属性・同じ陣営で判定し、陣営「未確認」同士は数えない", () => {
    const anby = c("anby");
    expect(abilityActive(anby, { sameAttr: true }, [c("anton")])).toBe(anby.attr === c("anton").attr);
    // 陣営が分からないキャラ同士(いまのデータには居ないので作る)
    const unknown = [{ ...c("anby"), faction: "未確認" }, { ...c("billy"), faction: "未確認" }];
    expect(abilityActive(unknown[0], { sameFaction: true }, [unknown[1]])).toBe(false);
  });

  it("月城柳と星見雅は同じ陣営(以前はグレースと陣営が入れ替わっていた)", () => {
    expect(abilityActive(c("miyabi"), { sameFaction: true }, [c("grace")])).toBe(true);
    expect(abilityActive(c("koleda"), { sameFaction: true }, [c("yanagi")])).toBe(true);
  });

  it("自動で判定できない条件だけが残ると null(シーザーの『パリィ支援』)", () => {
    const caesar = c("caesar");
    const other = CHARACTERS.find((x) => x.faction !== caesar.faction && x.attr !== caesar.attr && x.id !== "caesar")!;
    expect(findBuild("caesar")!.ability.any.other).toBeTruthy();
    expect(abilityActive(caesar, findBuild("caesar")!.ability.any, [other])).toBeNull();
  });
});

describe("編成", () => {
  it("ロビン・ロクシー・サンブリンガーは全員の追加能力が発動する", () => {
    const t = teamSynergy(["robin", "roxy", "sunbringer"].map(c));
    expect(t.abilities.map((a) => a.active)).toEqual([true, true, true]);
    expect(t.pairs).toHaveLength(3);
    expect(t.pairs.every((p) => p.score > 0)).toBe(true);
  });

  it("入れ替え候補は、いまのメンバーより相性が高いキャラだけ", () => {
    const t = teamSynergy(["robin", "roxy", "sunbringer"].map(c));
    for (const s of t.swaps) {
      expect(s.candidates.every((x) => !["robin", "roxy", "sunbringer"].includes(x.char.id))).toBe(true);
    }
  });

  it("1人・0人でも落ちない", () => {
    expect(teamSynergy([c("robin")]).swaps).toEqual([]);
    expect(teamSynergy([])).toEqual({ abilities: [], pairs: [], swaps: [] });
  });

  it("編成作成画面: 選んだメンバーとの相性を合計する", () => {
    expect(scoreWithMembers(c("sunbringer"), ["robin"]).score).toBeGreaterThan(scoreWithMembers(c("ellen"), ["robin"]).score);
    expect(scoreWithMembers(c("robin"), ["robin"]).score).toBe(0);
    expect(scoreWithMembers(c("robin"), []).score).toBe(0);
  });
});

describe("ビルドデータ", () => {
  it("全キャラ分あり、id とキャラが一致する", () => {
    expect(BUILDS.map((b) => b.id).sort()).toEqual(CHARACTERS.map((x) => x.id).sort());
  });

  it("出典・取得日・未検証フラグ・コアステータスがある", () => {
    for (const b of BUILDS) {
      expect(b.sources.length, b.id).toBeGreaterThan(0);
      for (const [, url] of b.sources) expect(url, b.id).toMatch(/^https:\/\//);
      expect(b.sourceDate, b.id).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(b.verified, b.id).toBe(false);
      expect(b.core.stat, b.id).toBeTruthy();
      if (b.core.target) expect(["必須", "目標"], b.id).toContain(b.core.level);
    }
  });

  it("相方のidと、相性ルールの特性・属性が正しい", () => {
    for (const b of BUILDS) {
      for (const p of b.partners) if (p.id) expect(findCharacter(p.id), `${b.id} → ${p.id}`).toBeTruthy();
      for (const r of b.rules) {
        for (const s of r.match.spec ?? []) expect(ROLES, b.id).toContain(s);
        for (const a of r.match.attr ?? []) expect(ATTRS, b.id).toContain(a);
      }
      for (const s of b.ability.any.spec ?? []) expect(ROLES, b.id).toContain(s);
    }
  });
});
