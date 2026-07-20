import { BTN } from "../data/buttons";
import type { ComboStep } from "../data/types";

export function ButtonChip({ step }: { step: ComboStep }) {
  const def = BTN[step.btn];
  return (
    <span className="chip-wrap">
      <span className="chip" style={{ background: def.bg, color: def.fg }}>
        {def.label}
        {step.hold && <span className="chip-hold">長押し</span>}
        {step.count != null && step.count >= 2 && (
          <span className="chip-count">×{step.count}</span>
        )}
      </span>
      {step.note && <span className="chip-note">{step.note}</span>}
    </span>
  );
}
