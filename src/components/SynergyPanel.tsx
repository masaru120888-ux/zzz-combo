import { Link } from "react-router-dom";
import type { Character, CharacterBuild } from "../data/types";
import { ATTR_COLOR } from "../data/theme";
import { buffersOf, charsMatching, partnersNotInApp, recommendFor } from "../lib/synergy";
import { CharaFace } from "./CharaFace";
import { MiniChara } from "./MiniChara";
import { KindChip, ReasonList } from "./ReasonList";

function matchLabel(m: { spec?: string[]; attr?: string[] }) {
  const a = m.attr?.length ? m.attr.join("・") + "属性" : "";
  const s = m.spec?.length ? m.spec.map((x) => `[${x}]`).join("") : "";
  return [a, s].filter(Boolean).join("の");
}

export function SynergyPanel({ chara, build }: { chara: Character; build: CharacterBuild }) {
  const recs = recommendFor(chara, undefined, 6);
  const buffers = buffersOf(chara);
  const myBuffs = build.rules.filter((r) => r.kind === "buff");
  const notInApp = partnersNotInApp(chara);
  const cond = build.ability.any;

  return (
    <section className="build-card">
      <h2 className="card-title">相性の良いキャラ</h2>

      <ol className="syn-list">
        {recs.map((r) => (
          <li key={r.char.id} className="syn-item">
            <Link to={`/chara/${r.char.id}`} className="syn-head" style={{ borderColor: r.char.color || ATTR_COLOR[r.char.attr] }}>
              <CharaFace chara={r.char} size="sm" />
              <span className="syn-name">{r.char.name}</span>
              <span className="syn-sub">{r.char.attr}・{r.char.role}</span>
              <span className="syn-score" aria-label={`相性 ${r.score}点`}>{r.score}</span>
            </Link>
            <ReasonList reasons={r.reasons} max={2} />
          </li>
        ))}
      </ol>
      {notInApp.length > 0 && (
        <p className="syn-note">攻略サイトのおすすめ（アプリ未登録）：{notInApp.map((p) => p.name).join("・")}</p>
      )}

      {buffers.length > 0 && (
        <div className="build-block">
          <h3>{chara.name}にバフをくれるキャラ</h3>
          <div className="mini-wrap">
            {buffers.map((b) => (
              <MiniChara key={b.char.id} chara={b.char} />
            ))}
          </div>
        </div>
      )}

      {myBuffs.length > 0 && (
        <div className="build-block">
          <h3>{chara.name}のバフが効くキャラ</h3>
          {myBuffs.map((r, i) => {
            const targets = charsMatching(r, chara.id);
            return (
              <div key={i} className="buff-rule">
                <p>
                  <KindChip kind="buff" /> <b>{matchLabel(r.match)}</b>：{r.text}
                </p>
                <div className="mini-wrap">
                  {targets.map((c) => (
                    <MiniChara key={c.id} chara={c} />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="build-block">
        <h3>追加能力「{build.ability.name}」の発動条件</h3>
        <p className="ability-cond">{build.ability.cond}</p>
        <div className="cond-chips">
          {(cond.spec ?? []).map((s) => (
            <span key={s} className="stat-pill">[{s}]</span>
          ))}
          {cond.sameAttr && <span className="stat-pill">同じ属性（{chara.attr}）</span>}
          {cond.sameFaction && <span className="stat-pill">同じ陣営（{chara.faction}）</span>}
          {cond.other && <span className="stat-pill warn">{cond.other}</span>}
        </div>
        <details className="ability-effect">
          <summary>効果を見る</summary>
          <p>{build.ability.effect}</p>
        </details>
      </div>
    </section>
  );
}
