import { Link } from "react-router-dom";
import type { RoleKey, Team } from "../data/types";
import { ROLE_KEY_COLOR, SCENE_COLOR } from "../data/theme";
import type { PadLayout } from "../data/buttons";
import {
  buildMembers,
  composeRotation,
  recommendTeamOrder,
  ROLE_KEYS,
  ROLE_LABEL,
  type StepItem,
} from "../lib/rotation";
import { usePadLayout } from "../lib/padLayout";
import { ComboCard, PadLayoutToggle, RichText } from "./RichText";

const CHECK_MARK = { ok: "✓", ng: "！", synergy: "＋" } as const;

function Items({ items, layout, colors }: { items: StepItem[]; layout: PadLayout; colors: Record<string, string> }) {
  return (
    <ul className="rot-items">
      {items.map((it, i) => {
        switch (it.kind) {
          case "step":
            return (
              <li key={i} className="rot-step" style={{ "--owner-color": colors[it.owner.id] } as React.CSSProperties}>
                <span className="rot-owner">{it.owner.name}</span>
                <span><RichText rich={it.text} layout={layout} /></span>
              </li>
            );
          case "combo":
            return (
              <li key={i} className="rot-combo" style={{ "--owner-color": colors[it.owner.id] } as React.CSSProperties}>
                <ComboCard combo={it.combo} layout={layout} owner={it.owner.name} />
              </li>
            );
          case "glue":
            return <li key={i} className="rot-glue"><RichText rich={it.text} layout={layout} /></li>;
          case "note":
            return <li key={i} className="rot-note"><RichText rich={it.text} layout={layout} /></li>;
          case "warn":
            return <li key={i} className="rot-warn">⚠ <RichText rich={it.text} layout={layout} /></li>;
          case "group":
            return (
              <li key={i} className="rot-group">
                <p className="rot-group-title"><RichText rich={it.title} layout={layout} /></p>
                <Items items={it.items} layout={layout} colors={colors} />
              </li>
            );
        }
      })}
    </ul>
  );
}

// 編成詳細の「回し方」: 役割の割り当て → 覚えるだけ版 → 場面ごとの手順とコンボ → 編成チェック
export function TeamRotationPanel({ team, onChange }: { team: Team; onChange: (team: Team) => void }) {
  const layout = usePadLayout();
  const members = buildMembers(team);
  const result = composeRotation(members);
  if (!result) return null;

  const colors = Object.fromEntries(members.map((m) => [m.char.id, m.char.color]));
  const recommended = recommendTeamOrder(team);
  const canReorder = recommended.members.join(",") !== team.members.join(",");
  const generics = members.filter((m) => m.generic);
  const checks = result.checks.filter((c) => c.from !== "need"); // 追加能力の発動は「編成の相性」に出す
  const sources = new Map<string, string>();
  for (const m of members) if (!m.generic) for (const [name, url] of m.parts.sources) sources.set(url, `${m.char.name}：${name}`);
  const unverified = members.some((m) => !m.generic && !m.parts.verified);

  const setRole = (slot: number, role: RoleKey) => {
    const roles = team.members.map((_, s) => (s === slot ? role : members.find((m) => m.slot === s)?.role ?? "sub"));
    onChange({ ...team, roles });
  };

  return (
    <section className="build-card rot-card">
      <h2 className="card-title">
        回し方 {unverified && <span className="badge unverified">未検証</span>}
      </h2>
      <PadLayoutToggle />

      <div className="build-block">
        <h3>役割</h3>
        <ul className="role-list">
          {members.map((m) => (
            <li key={m.slot}>
              <span className="role-name">{m.char.name}</span>
              <select value={m.role} aria-label={`${m.char.name}の役割`}
                style={{ borderColor: ROLE_KEY_COLOR[m.role] }}
                onChange={(e) => setRole(m.slot, e.target.value as RoleKey)}>
                {ROLE_KEYS.map((r) => <option key={r} value={r}>{ROLE_LABEL[r]}</option>)}
              </select>
            </li>
          ))}
        </ul>
        {canReorder && (
          <button type="button" className="btn-plain rot-reorder" onClick={() => onChange({ ...team, ...recommended })}>
            おすすめの並びにする
          </button>
        )}
        {generics.length > 0 && (
          <p className="rot-generic">
            {generics.map((m) => m.char.name).join("・")}は回し方が未登録のため、特性に合わせた汎用の動きで組み立てています。
          </p>
        )}
      </div>

      <div className="build-block">
        <h3>覚えるだけ版</h3>
        <dl className="cheat">
          {result.cheat.map((c) => (
            <div key={c.label}>
              <dt>{c.label}</dt>
              <dd><RichText rich={c.text} layout={layout} /></dd>
            </div>
          ))}
        </dl>
        <Link to={`/teams/${team.id}/practice`} className="btn-accent rot-practice">▶ 1手ずつ練習する</Link>
      </div>

      {result.phases.map((p) => (
        <details key={p.key} className="scene phase" open={p.key !== "react"}
          style={{ "--scene-color": SCENE_COLOR[p.key] } as React.CSSProperties}>
          <summary className="scene-title">
            {p.title}<small>{p.lead}</small>
          </summary>
          <Items items={p.items} layout={layout} colors={colors} />
        </details>
      ))}

      {checks.length > 0 && (
        <div className="build-block">
          <h3>編成チェック</h3>
          <ul className="rot-checks">
            {checks.map((c, i) => (
              <li key={i} className={c.level}>
                <span className="rot-check-mark">{CHECK_MARK[c.level]}</span>
                <span><RichText rich={c.text} layout={layout} /></span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {sources.size > 0 && (
        <p className="build-sources">
          出典：
          {[...sources].map(([url, name]) => (
            <a key={url} href={url} target="_blank" rel="noopener noreferrer">{name}</a>
          ))}
        </p>
      )}
    </section>
  );
}
