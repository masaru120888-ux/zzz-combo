import type { Attr, Role } from "../data/types";
import { ATTRS, ROLES, ATTR_COLOR, UI } from "../data/theme";

interface Props {
  attrs: Attr[];
  roles: Role[];
  onToggleAttr: (a: Attr) => void;
  onToggleRole: (r: Role) => void;
}

export function FilterBar({ attrs, roles, onToggleAttr, onToggleRole }: Props) {
  return (
    <div className="filterbar">
      <div className="filter-row">
        <span className="filter-label">属性</span>
        {ATTRS.map((a) => {
          const on = attrs.includes(a);
          return (
            <button
              key={a}
              className={`filter-chip${on ? " on" : ""}`}
              style={on ? { background: ATTR_COLOR[a] } : undefined}
              onClick={() => onToggleAttr(a)}
            >
              {a}
            </button>
          );
        })}
      </div>
      <div className="filter-row">
        <span className="filter-label">特性</span>
        {ROLES.map((r) => {
          const on = roles.includes(r);
          return (
            <button
              key={r}
              className={`filter-chip${on ? " on" : ""}`}
              style={on ? { background: UI.accent } : undefined}
              onClick={() => onToggleRole(r)}
            >
              {r}
            </button>
          );
        })}
      </div>
    </div>
  );
}
