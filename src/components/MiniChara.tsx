import { Link } from "react-router-dom";
import type { Character } from "../data/types";
import { ATTR_COLOR } from "../data/theme";
import { CharaFace } from "./CharaFace";

// 小さいキャラのリンク(顔＋名前)。相性の一覧で使う
export function MiniChara({ chara }: { chara: Character }) {
  return (
    <Link to={`/chara/${chara.id}`} className="mini-chara" style={{ borderColor: chara.color || ATTR_COLOR[chara.attr] }}>
      <CharaFace chara={chara} size="sm" />
      <span>{chara.name}</span>
    </Link>
  );
}
