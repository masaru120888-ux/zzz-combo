import type { RotationParts } from "../types";
import sunbringer from "./sunbringer.json";
import robin from "./robin.json";
import roxy from "./roxy.json";
import norma from "./norma.json";
import genericAttack from "./_generic-attack.json";
import genericStun from "./_generic-stun.json";
import genericSupport from "./_generic-support.json";

// 回し方の部品。1キャラ = 1ファイル(id は src/data/characters と同じ)。
// 追加時はimportしてこの配列に足す。出典(sources)と sourceDate は必須、未検証は verified: false。
// JSONの配列はタプル型([名前, URL] など)に推論されないため unknown を経由する(形はテストでチェック)
export const ROTATION_PARTS = [
  sunbringer,
  robin,
  roxy,
  norma,
] as unknown as RotationParts[];

// 部品が未登録のキャラの代わりに使う汎用部品
export const GENERIC_PARTS = {
  attack: genericAttack as unknown as RotationParts,
  stun: genericStun as unknown as RotationParts,
  support: genericSupport as unknown as RotationParts,
};

export function findRotationParts(id: string): RotationParts | undefined {
  return ROTATION_PARTS.find((p) => p.id === id);
}
