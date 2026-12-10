import { BTN_ICON } from "../data/buttons";
import type { ButtonId } from "../data/types";

// ボタン種のアイコン(図形は buttons.ts の BTN_ICON)
export function ActionIcon({ btn }: { btn: ButtonId }) {
  const def = BTN_ICON[btn];
  return (
    <svg className="act-icon" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="11" fill={def.bg} stroke={def.ring} strokeWidth="1.5" />
      {def.paths.map((p, i) => {
        const color = p.cut ? def.bg : def.color;
        return p.stroke ? (
          <path key={i} d={p.d} fill="none" stroke={color} strokeWidth={p.width ?? 1.6} strokeLinecap="round" strokeLinejoin="round" />
        ) : (
          <path key={i} d={p.d} fill={color} />
        );
      })}
    </svg>
  );
}
