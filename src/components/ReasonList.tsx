import type { Reason } from "../lib/synergy";
import { REASON_STYLE } from "../data/theme";

export function KindChip({ kind }: { kind: Reason["kind"] }) {
  const s = REASON_STYLE[kind];
  return (
    <span className="kind-chip" style={{ color: s.color, borderColor: s.color }}>
      {s.label}
    </span>
  );
}

// 相性の理由。max を超えた分は件数だけ出す
export function ReasonList({ reasons, max = 3 }: { reasons: Reason[]; max?: number }) {
  const shown = reasons.slice(0, max);
  const rest = reasons.length - shown.length;
  return (
    <ul className="reason-list">
      {shown.map((r, i) => (
        <li key={i}>
          <KindChip kind={r.kind} />
          <span>{r.text}</span>
        </li>
      ))}
      {rest > 0 && <li className="reason-more">ほか{rest}件</li>}
    </ul>
  );
}
