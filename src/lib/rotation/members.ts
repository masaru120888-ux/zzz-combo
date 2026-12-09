// 編成(Team)とキャラデータから、エンジンに渡すメンバーを組み立てる
import { findCharacter } from "../../data/characters";
import { findRotationParts, GENERIC_PARTS } from "../../data/rotation";
import type { Character, RoleKey, RotationParts, Team } from "../../data/types";
import { recommendOrder } from "./compose";
import { isRoleKey } from "./tokens";
import type { RotationMember } from "./types";

export interface TeamMember extends RotationMember {
  slot: number;      // Team.members での位置(空き枠を含む)
  generic: boolean;  // 部品が未登録で汎用部品を使っている
}

// 部品が未登録のキャラは特性から汎用部品に置き換える
// 撃破→汎用ブレイク役、支援・防護→汎用サポート、それ以外→汎用アタッカー
export function resolveParts(char: Character): { parts: RotationParts; generic: boolean } {
  const own = findRotationParts(char.id);
  if (own) return { parts: own, generic: false };
  const parts =
    char.role === "撃破" ? GENERIC_PARTS.stun
    : char.role === "支援" || char.role === "防護" ? GENERIC_PARTS.support
    : GENERIC_PARTS.attack;
  return { parts, generic: true };
}

// 役割: Team.roles にあればそれ、無ければ部品の defaultRole
export function memberRole(team: Pick<Team, "roles">, slot: number, parts: RotationParts): RoleKey {
  const r = team.roles?.[slot];
  return isRoleKey(r) ? r : parts.defaultRole;
}

// 空き枠・存在しないキャラidは飛ばす(交代ボタンは埋まっている枠だけで数える)
export function buildMembers(
  team: Pick<Team, "members" | "roles">,
  lookup: (id: string) => Character | undefined = findCharacter,
): TeamMember[] {
  const out: TeamMember[] = [];
  team.members.forEach((id, slot) => {
    const char = id ? lookup(id) : undefined;
    if (!char) return;
    const { parts, generic } = resolveParts(char);
    out.push({ char, parts, role: memberRole(team, slot, parts), slot, generic });
  });
  return out;
}

// 「おすすめの並び」に並べ替えた members / roles を返す(空き枠は後ろへ)
export function recommendTeamOrder<T extends Pick<Team, "members" | "roles">>(
  team: T,
  lookup: (id: string) => Character | undefined = findCharacter,
): T {
  const built = buildMembers(team, lookup);
  const slots = recommendOrder(built).map((i) => built[i].slot);
  for (let s = 0; s < team.members.length; s++) if (!slots.includes(s)) slots.push(s);
  return {
    ...team,
    members: slots.map((s) => team.members[s]),
    ...(team.roles ? { roles: slots.map((s) => team.roles![s]) } : {}),
  };
}
