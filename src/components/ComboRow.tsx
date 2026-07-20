import { Fragment } from "react";
import type { Combo } from "../data/types";
import { ButtonChip } from "./ButtonChip";

function sourceLabel(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

export function ComboRow({ combo }: { combo: Combo }) {
  return (
    <div className="combo-row">
      <div className="head">
        <span className="name">{combo.name}</span>
        {!combo.verified && <span className="badge unverified">未検証</span>}
      </div>
      {combo.desc && <p className="desc">{combo.desc}</p>}
      <div className="steps">
        {combo.steps.map((step, i) => (
          <Fragment key={i}>
            {i > 0 && <span className="step-sep">▶</span>}
            <ButtonChip step={step} />
          </Fragment>
        ))}
      </div>
      <div className="source">
        出典:
        <a href={combo.source} target="_blank" rel="noopener noreferrer">
          {sourceLabel(combo.source)}
        </a>
        <span className="date">({combo.sourceDate} 採取)</span>
      </div>
    </div>
  );
}
