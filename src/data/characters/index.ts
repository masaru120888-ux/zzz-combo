import type { Character } from "../types";
import miyabi from "./miyabi.json";
import evelyn from "./evelyn.json";

// 1キャラ = 1ファイル。追加時はimportしてこの配列に足す。
export const CHARACTERS: Character[] = [miyabi, evelyn] as Character[];

export function findCharacter(id: string): Character | undefined {
  return CHARACTERS.find((c) => c.id === id);
}
