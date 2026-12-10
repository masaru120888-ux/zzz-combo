import type { CharacterBuild, TargetTiers } from "../data/types";
import { CORE_LEVEL_COLOR } from "../data/theme";

// コンセプトの核になるステータス。しきい値があるキャラは大きく強調する
export function CoreStatBanner({ build }: { build: CharacterBuild }) {
  const { core } = build;
  const level = core.target ? core.level : undefined;
  const color = level ? CORE_LEVEL_COLOR[level] : undefined;
  return (
    <section className={`core-card${level === "必須" ? " must" : ""}`} style={color ? ({ "--core-color": color } as React.CSSProperties) : undefined}>
      <div className="core-stripe" aria-hidden="true" />
      <div className="core-body">
        <div className="core-label">
          コンセプトの核
          {core.target && <span className="core-stat">{core.stat}</span>}
          {level && <span className="core-level">{level === "必須" ? "必須ライン" : "目標"}</span>}
        </div>
        {core.target ? <p className="core-target">{core.target}</p> : <p className="core-target plain">{core.stat}</p>}
        {core.why && <p className="core-why">{core.why}</p>}
        <p className="core-head">{core.headline}</p>
      </div>
    </section>
  );
}

// 「会心率＝会心ダメージ＞攻撃力」を並び順が見える形にする
function SubChain({ text }: { text: string }) {
  const parts = text.split(/([＞>＝=≧])/).map((s) => s.trim()).filter(Boolean);
  return (
    <div className="sub-chain">
      {parts.map((p, i) => (/^[＞>＝=≧]$/.test(p) ? <span key={i} className="sub-op">{p.replace(">", "＞").replace("=", "＝")}</span> : <span key={i} className="stat-pill">{p}</span>))}
    </div>
  );
}

// 段階別(初心者/モチーフあり/モチーフなし…)の目標。出典が赤字にしている列を ◎ で示す
function TierTable({ t }: { t: TargetTiers }) {
  const pickCls = (i: number) => (i === t.pick ? "pick" : undefined);
  return (
    <div className="build-block">
      <h3>
        段階別の目標<small>（Game8）</small>
      </h3>
      <p className="tier-head">{t.head}</p>
      <table className="tier-table">
        <thead>
          <tr>
            <th />
            {t.cols.map((c, i) => (
              <th key={i} className={pickCls(i)}>
                {i === t.pick && <span className="tier-mark">◎</span>}
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {t.rows.map(([k, vals], i) => {
            const same = vals.length > 1 && vals.every((v) => v === vals[0]);
            return (
              <tr key={i}>
                <th>{k}</th>
                {same ? (
                  <td colSpan={vals.length}>{vals[0]}</td>
                ) : (
                  vals.map((v, j) => (
                    <td key={j} className={pickCls(j)}>
                      {v || "-"}
                    </td>
                  ))
                )}
              </tr>
            );
          })}
        </tbody>
      </table>
      {t.pick !== undefined && <p className="tier-foot">◎ … 出典が強調している目安</p>}
      {t.note && <p className="tier-foot">※{t.note}</p>}
    </div>
  );
}

export function IdealStats({ build }: { build: CharacterBuild }) {
  const { build: b, targets, targetNote, targetTiers } = build;
  const twoOnly = b.discs.four.length === 0;
  return (
    <section className="build-card">
      <h2 className="card-title">
        理想ステータス <span className="badge unverified">未検証</span>
      </h2>

      {targetTiers && <TierTable t={targetTiers} />}

      {targets && targets.length > 0 && (
        <div className="build-block">
          <h3>
            目標ステータス<small>（GameWith{targetNote && `・${targetNote}`}）</small>
          </h3>
          <table className="stat-table">
            <tbody>
              {targets.map(([k, v], i) => (
                <tr key={i}>
                  <th>{k}</th>
                  <td>{v}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="build-block">
        <h3>ディスクのメインステータス</h3>
        <dl className="main-stats">
          {(["4", "5", "6"] as const).map((n) => (
            <div key={n}>
              <dt>[{n}]</dt>
              <dd>
                {(b.main[n] ?? []).map((s, i) => (
                  <span key={i} className="stat-pill">{s}</span>
                ))}
              </dd>
            </div>
          ))}
        </dl>
      </div>

      {b.sub && (
        <div className="build-block">
          <h3>サブステータスの優先順</h3>
          <SubChain text={b.sub} />
        </div>
      )}

      <div className="build-block">
        <h3>ディスク・音動機</h3>
        <dl className="gear-list">
          {!twoOnly && (
            <div>
              <dt>4セット</dt>
              <dd>{b.discs.four.join(" / ")}</dd>
            </div>
          )}
          {b.discs.two.length > 0 && (
            <div>
              <dt>{twoOnly ? "2セット×3" : "2セット"}</dt>
              <dd>{b.discs.two.join(" / ")}</dd>
            </div>
          )}
          {b.wEngine && (
            <div>
              <dt>音動機</dt>
              <dd>{b.wEngine}</dd>
            </div>
          )}
        </dl>
      </div>
      <Sources build={build} />
    </section>
  );
}

export function Sources({ build }: { build: CharacterBuild }) {
  return (
    <p className="build-sources">
      出典：
      {build.sources.map(([name, url], i) => (
        <span key={url}>
          {i > 0 && "・"}
          <a href={url} target="_blank" rel="noopener noreferrer">{name}</a>
        </span>
      ))}
      <span className="date">（{build.sourceDate} 取得）</span>
    </p>
  );
}
