import { Link } from "react-router-dom";
import type { Character } from "../data/types";
import { ATTR_COLOR, CORE_LEVEL_COLOR } from "../data/theme";
import { findBuild } from "../data/builds";
import { teamSynergy } from "../lib/synergy";
import { CharaFace } from "./CharaFace";
import { ReasonList } from "./ReasonList";

const STATUS = {
  on: { mark: "✓", label: "発動", cls: "on" },
  off: { mark: "✗", label: "未発動", cls: "off" },
  unknown: { mark: "？", label: "要確認", cls: "unknown" },
} as const;

// 編成詳細の「相性」: 追加能力の発動・メンバー同士の相性・入れ替え候補・核ステータス
export function TeamSynergyPanel({ members }: { members: Character[] }) {
  if (members.length === 0) return null;
  const syn = teamSynergy(members);
  const swaps = syn.swaps.filter((s) => s.candidates.length > 0);

  return (
    <section className="build-card">
      <h2 className="card-title">
        編成の相性 <span className="badge unverified">未検証</span>
      </h2>

      <div className="build-block">
        <h3>メンバーの核ステータス</h3>
        <ul className="core-list">
          {members.map((c) => {
            const b = findBuild(c.id);
            if (!b) return null;
            const lv = b.core.target ? b.core.level : undefined;
            return (
              <li key={c.id} style={lv ? ({ "--core-color": CORE_LEVEL_COLOR[lv] } as React.CSSProperties) : undefined}
                className={lv === "必須" ? "must" : undefined}>
                <span className="core-list-name">{c.name}</span>
                <span className="core-list-target">{b.core.target ?? b.core.stat}</span>
                {lv && <span className="core-level">{lv === "必須" ? "必須ライン" : "目標"}</span>}
              </li>
            );
          })}
        </ul>
      </div>

      {syn.abilities.length > 0 && (
        <div className="build-block">
          <h3>追加能力の発動</h3>
          <ul className="ability-list">
            {syn.abilities.map((a) => {
              const st = a.active === true ? STATUS.on : a.active === false ? STATUS.off : STATUS.unknown;
              return (
                <li key={a.char.id} className={st.cls}>
                  <span className={`ability-mark ${st.cls}`} aria-label={st.label}>{st.mark}</span>
                  <div>
                    <p className="ability-name"><b>{a.char.name}</b>「{a.name}」<span className="ability-state">{st.label}</span></p>
                    <p className="ability-cond">{a.cond}</p>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {syn.pairs.length > 0 && (
        <div className="build-block">
          <h3>メンバー同士の相性</h3>
          <ul className="pair-list">
            {syn.pairs.map((p) => (
              <li key={p.a.id + p.b.id}>
                <p className="pair-head">
                  <span>{p.a.name}</span>×<span>{p.b.name}</span>
                  <span className={`pair-score${p.score < 0 ? " neg" : p.score === 0 ? " zero" : ""}`}>{p.score > 0 ? `+${p.score}` : p.score}</span>
                </p>
                {p.reasons.length > 0 ? <ReasonList reasons={p.reasons} max={3} /> : <p className="pair-none">攻略サイトの表と規則からは特記事項なし</p>}
              </li>
            ))}
          </ul>
        </div>
      )}

      {members.length >= 2 && (
        <div className="build-block">
          <h3>入れ替え候補</h3>
          {swaps.length === 0 ? (
            <p className="pair-none">いまの編成より相性が高い候補はありません</p>
          ) : (
            swaps.map((s) => (
              <div key={s.out.id} className="swap-block">
                <p className="swap-head">{s.out.name}の代わりに</p>
                <ol className="syn-list">
                  {s.candidates.map((r) => (
                    <li key={r.char.id} className="syn-item">
                      <Link to={`/chara/${r.char.id}`} className="syn-head" style={{ borderColor: r.char.color || ATTR_COLOR[r.char.attr] }}>
                        <CharaFace chara={r.char} size="sm" />
                        <span className="syn-name">{r.char.name}</span>
                        <span className="syn-sub">{r.char.attr}・{r.char.role}</span>
                        <span className="syn-score" aria-label={`相性 ${r.score}点`}>{r.score}</span>
                      </Link>
                      <ReasonList reasons={r.reasons} max={1} />
                    </li>
                  ))}
                </ol>
              </div>
            ))
          )}
        </div>
      )}
      <p className="build-sources">相性の点数：攻略サイトのおすすめ +3・バフ +2・相性 +1・追加能力 +1・相性△ −3（キャラ詳細の出典から計算）</p>
    </section>
  );
}
