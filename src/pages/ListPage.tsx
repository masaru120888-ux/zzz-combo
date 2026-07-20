import { useState } from "react";
import type { Attr, Role } from "../data/types";
import { CHARACTERS } from "../data/characters";
import { CharaCard } from "../components/CharaCard";
import { FilterBar } from "../components/FilterBar";

function toggle<T>(list: T[], v: T): T[] {
  return list.includes(v) ? list.filter((x) => x !== v) : [...list, v];
}

export function ListPage() {
  const [attrs, setAttrs] = useState<Attr[]>([]);
  const [roles, setRoles] = useState<Role[]>([]);

  // 未選択のカテゴリは絞り込みなし扱い
  const filtered = CHARACTERS.filter(
    (c) =>
      (attrs.length === 0 || attrs.includes(c.attr)) &&
      (roles.length === 0 || roles.includes(c.role))
  );

  return (
    <div className="page">
      <FilterBar
        attrs={attrs}
        roles={roles}
        onToggleAttr={(a) => setAttrs((prev) => toggle(prev, a))}
        onToggleRole={(r) => setRoles((prev) => toggle(prev, r))}
      />
      {filtered.length === 0 ? (
        <div className="empty-list">条件に合うキャラがいません</div>
      ) : (
        <div className="chara-grid">
          {filtered.map((c) => (
            <CharaCard key={c.id} chara={c} />
          ))}
        </div>
      )}
    </div>
  );
}
