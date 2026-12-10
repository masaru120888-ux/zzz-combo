import type { Character } from "../data/types";
import { SCENE_COLOR } from "../data/theme";
import { findBuild } from "../data/builds";
import { characterGuide, resolveParts } from "../lib/rotation";
import { usePadLayout } from "../lib/padLayout";
import { ComboCard, PadLayoutToggle, RichText } from "./RichText";

// キャラ詳細の「コンボ・回し方」: 場面(戦闘が始まったら / ブレイクしたら …)ごとの手順とコンボ。
// 編成の「回し方」と同じ部品データ(src/data/rotation)を使う
export function CharacterGuidePanel({ chara }: { chara: Character }) {
  const layout = usePadLayout();
  const { parts, generic } = resolveParts(chara);
  const guide = characterGuide(parts, generic);
  const siteLinks = findBuild(chara.id)?.sources ?? [];

  return (
    <section className="build-card guide-card">
      <h2 className="card-title">
        コンボ・回し方 {!generic && !parts.verified && <span className="badge unverified">未検証</span>}
      </h2>
      <PadLayoutToggle />

      {generic ? (
        <div className="guide-generic">
          <p>
            このキャラ専用の回し方はまだ登録されていません。下は
            <b>{parts.name ?? "汎用"}</b>の一般的な動きです。
          </p>
          {siteLinks.length > 0 && (
            <p className="guide-links">
              攻略サイトで見る：
              {siteLinks.map(([name, url]) => (
                <a key={url} href={url} target="_blank" rel="noopener noreferrer">{name}</a>
              ))}
            </p>
          )}
        </div>
      ) : (
        guide.summary && (
          <p className="guide-summary">
            <RichText rich={guide.summary} layout={layout} />
          </p>
        )
      )}

      {!generic && guide.resources.length > 0 && (
        <div className="build-block">
          <h3>覚えておくこと</h3>
          <dl className="guide-res">
            {guide.resources.map(([name, desc], i) => (
              <div key={i}>
                <dt><RichText rich={name} layout={layout} /></dt>
                <dd><RichText rich={desc} layout={layout} /></dd>
              </div>
            ))}
          </dl>
        </div>
      )}

      {guide.sections.map((s, i) => (
        <div key={i} className="scene" style={{ "--scene-color": SCENE_COLOR[s.key] } as React.CSSProperties}>
          <h3 className="scene-title"><RichText rich={s.title} layout={layout} /></h3>
          {s.lead && <p className="scene-lead"><RichText rich={s.lead} layout={layout} /></p>}
          {s.steps.length > 0 && (
            <ul className="scene-steps">
              {s.steps.map((st, j) => (
                <li key={j}>
                  <RichText rich={st} layout={layout} />
                </li>
              ))}
            </ul>
          )}
          {s.combos.map((c, j) => (
            <ComboCard key={j} combo={c} layout={layout} />
          ))}
        </div>
      ))}

      {!generic && (
        <p className="build-sources">
          出典：
          {parts.sources.map(([name, url]) => (
            <a key={url} href={url} target="_blank" rel="noopener noreferrer">{name}</a>
          ))}
          （{parts.sourceDate} 採取）
        </p>
      )}
    </section>
  );
}
