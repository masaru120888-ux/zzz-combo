import { Fragment } from "react";
import { BTN, padLabel, PAD_LAYOUTS, type PadLayout } from "../data/buttons";
import { ROLE_LABEL, type ComboView, type Rich } from "../lib/rotation";
import { setPadLayout, usePadLayout } from "../lib/padLayout";

// 回し方の文(Seg の並び)を描く。ボタンは機種ごとの表記で、色は buttons.ts の BTN
export function RichText({ rich, layout }: { rich: Rich; layout: PadLayout }) {
  return (
    <>
      {rich.map((s, i) => {
        switch (s.t) {
          case "text":
            return <Fragment key={i}>{s.text}</Fragment>;
          case "sep":
            return <span key={i} className="rt-sep">{s.text}</span>;
          case "btn": {
            const def = BTN[s.btn];
            return (
              <span key={i} className="pad-chip" style={{ background: def.bg, color: def.fg }}>
                {padLabel(s, layout)}
                {s.hold && <small>長押し</small>}
              </span>
            );
          }
          case "name":
            return <b key={i} className="rt-name">{s.name}</b>;
          case "nobody":
            return <span key={i} className="rt-nobody">未編成</span>;
          case "role":
            return (
              <span key={i} className="rt-role">〈{s.role === "self" ? "このキャラ" : ROLE_LABEL[s.role]}〉</span>
            );
        }
      })}
    </>
  );
}

const CIRCLED = "①②③④⑤⑥⑦⑧⑨⑩⑪⑫";

// その場面で使うコンボ(1手ずつ番号つき)
export function ComboCard({ combo, layout, owner }: { combo: ComboView; layout: PadLayout; owner?: string }) {
  return (
    <div className="combo-card">
      <p className="combo-name">
        {owner && <b className="combo-owner">{owner}</b>}
        {combo.name}
      </p>
      <ol className="combo-steps">
        {combo.steps.map((st, i) => (
          <li key={i}>
            <span className="combo-no">{CIRCLED[i] ?? `${i + 1}.`}</span>
            <span>
              <RichText rich={st} layout={layout} />
            </span>
          </li>
        ))}
      </ol>
      {combo.note && (
        <p className="combo-note">
          <RichText rich={combo.note} layout={layout} />
        </p>
      )}
    </div>
  );
}

// ボタン表記の切り替え(PS が初期値。選んだ機種はこの端末に保存)
export function PadLayoutToggle() {
  const layout = usePadLayout();
  return (
    <div className="pad-toggle" role="group" aria-label="ボタン表記">
      {PAD_LAYOUTS.map((l) => (
        <button key={l.id} type="button" className={`filter-chip${l.id === layout ? " on" : ""}`} style={l.id === layout ? { background: "var(--accent)" } : undefined}
          aria-pressed={l.id === layout} onClick={() => setPadLayout(l.id)}>
          {l.label}
        </button>
      ))}
    </div>
  );
}
