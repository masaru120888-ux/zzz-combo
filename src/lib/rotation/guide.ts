// キャラ詳細の「コンボ・回し方」: 部品(RotationParts)を場面ごとにまとめる。
// 編成の回し方(composeRotation)と同じデータを、パーティ無しの書き方(〈メイン〉など)で出す
import type { BreakBlock, ChainUse, ComboDef, RotationParts } from "../../data/types";
import { comboView } from "./compose";
import { parseGeneric, ROLE_LABEL } from "./tokens";
import type { CharacterGuide, ComboView, GuideKey, GuideSection, Rich } from "./types";

const CHAIN_LEAD: Record<ChainUse, string> = {
  main: "連携で出てきて、そのまま主役で攻める",
  before: "メインの前に連携で出す",
  optional: "余裕があれば連携で挟む",
  skip: "連携では選ばない",
};

const combos = (list: ComboDef[] | undefined): ComboView[] => (list ?? []).map((c) => comboView(c, parseGeneric));

function section(key: GuideKey, title: string, b: { steps: string[]; combos?: ComboDef[] } | undefined, lead?: string): GuideSection | null {
  if (!b || (!b.steps.length && !b.combos?.length)) return null;
  return { key, title: parseGeneric(title), ...(lead ? { lead: parseGeneric(lead) } : {}), steps: b.steps.map(parseGeneric), combos: combos(b.combos) };
}

function breakLead(b: BreakBlock): string | undefined {
  const parts = [b.chainUse ? CHAIN_LEAD[b.chainUse] : "", b.chainNote ?? "", b.note ?? ""].filter(Boolean);
  return parts.length ? parts.join("。") : undefined;
}

export function characterGuide(parts: RotationParts, generic = !!parts.generic): CharacterGuide {
  const b = parts.blocks ?? {};
  const list: (GuideSection | null)[] = [
    section("opener", "戦闘が始まったら", b.opener),
    section(
      "field",
      b.field?.fightWith ? "ブレイクまで" : "ブレイクまで（出場中）",
      b.field,
      b.field?.fightWith ? `ブレイクまでは${ROLE_LABEL[b.field.fightWith]}役のキャラで戦い、このキャラは温存する` : undefined,
    ),
    section("insert", b.insert?.trigger ? `差し込む：${b.insert.trigger}` : "差し込むとき", b.insert, b.insert?.exitText),
    section("offfield", "控えにいる間", b.offfield),
    section("break", "ブレイクしたら", b.break, b.break ? breakLead(b.break) : undefined),
    ...(b.react ?? []).map((r) => section("react", r.when, r)),
  ];
  return {
    generic,
    ...(parts.summary ? { summary: parseGeneric(parts.summary) } : {}),
    resources: (parts.resources ?? []).map(([name, desc]): [Rich, Rich] => [parseGeneric(name), parseGeneric(desc)]),
    sections: list.filter((s): s is GuideSection => !!s),
  };
}
