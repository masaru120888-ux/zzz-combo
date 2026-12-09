import { Link } from "react-router-dom";
import type { Character } from "../data/types";
import { ATTR_COLOR } from "../data/theme";
import { findRotationParts } from "../data/rotation";

export function CharaCard({ chara }: { chara: Character }) {
  const attrColor = ATTR_COLOR[chara.attr];
  return (
    <Link
      to={`/chara/${chara.id}`}
      className="chara-card"
      style={{ "--card-color": chara.color || attrColor } as React.CSSProperties}
    >
      <div className="stripe" />
      {chara.image && (
        <div className="banner">
          <img src={chara.image} alt="" loading="lazy" />
        </div>
      )}
      <div className="body">
        <div className="name">{chara.name}</div>
        <div className="tags">
          <span className={`badge rarity-${chara.rarity}`}>{chara.rarity}</span>
          <span className="badge attr" style={{ background: attrColor }}>
            {chara.attr}
          </span>
          <span className="badge">{chara.role}</span>
        </div>
        <div className="count">
          {findRotationParts(chara.id) ? <b>回し方・コンボあり</b> : "回し方 未登録"}
        </div>
      </div>
    </Link>
  );
}
