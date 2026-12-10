import { useEffect, useMemo, useRef } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { findTeam } from "../lib/teams";
import { ATTR_COLOR, SCENE_COLOR } from "../data/theme";
import type { Character } from "../data/types";
import {
  buildMembers,
  composeRotation,
  flattenSteps,
  practicePhases,
  type PracticeStep,
} from "../lib/rotation";
import { usePadLayout } from "../lib/padLayout";
import { CharaFace } from "../components/CharaFace";
import { PadLayoutToggle, RichText } from "../components/RichText";
import type { PadLayout } from "../data/buttons";

const KIND_LABEL = { glue: "交代・つなぎ", note: "ポイント" } as const;
const SWIPE_PX = 50;

const charColor = (c: Character) => c.color || ATTR_COLOR[c.attr];

// 1ステップ分の本文(次の手のプレビューでも使う)
function StepText({ step, layout, chars }: { step: PracticeStep; layout: PadLayout; chars: Map<string, Character> }) {
  const it = step.item;
  const owner = it.kind === "step" ? chars.get(it.owner.id) : undefined;
  return (
    <>
      {owner && <b style={{ color: charColor(owner) }}>{owner.name}：</b>}
      <RichText rich={it.text} layout={layout} />
    </>
  );
}

// 練習モード: 編成の回し方を1手ずつ大きく表示する。位置は ?step=N(1から)に持つ
export function TeamPracticePage() {
  const { id } = useParams<{ id: string }>();
  const [params, setParams] = useSearchParams();
  const layout = usePadLayout();
  const team = useMemo(() => (id ? findTeam(id) : undefined), [id]);

  const { steps, phases, chars } = useMemo(() => {
    const members = team ? buildMembers(team) : [];
    const result = composeRotation(members);
    const steps = result ? flattenSteps(result.phases) : [];
    return {
      steps,
      phases: practicePhases(steps),
      chars: new Map(members.map((m) => [m.char.id, m.char])),
    };
  }, [team]);

  const n = steps.length;
  const raw = Number(params.get("step"));
  const idx = Number.isInteger(raw) && raw >= 1 ? Math.min(raw - 1, n) : 0; // n は「最後まで来た」画面
  const go = (i: number) => {
    const next = Math.max(0, Math.min(i, n));
    setParams(next ? { step: String(next + 1) } : {}, { replace: true });
  };

  // 左右キーで前後に進む
  const goRef = useRef(go);
  goRef.current = go;
  const idxRef = useRef(idx);
  idxRef.current = idx;
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === "ArrowRight") goRef.current(idxRef.current + 1);
      else if (e.key === "ArrowLeft") goRef.current(idxRef.current - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // 横スワイプで前後に進む
  const touch = useRef<{ x: number; y: number } | null>(null);
  const onTouchStart = (e: React.TouchEvent) => {
    const t = e.touches[0];
    touch.current = { x: t.clientX, y: t.clientY };
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    const s = touch.current;
    touch.current = null;
    if (!s) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - s.x;
    const dy = t.clientY - s.y;
    if (Math.abs(dx) < SWIPE_PX || Math.abs(dx) < Math.abs(dy)) return;
    go(dx < 0 ? idx + 1 : idx - 1);
  };

  if (!team || n === 0) {
    return (
      <div className="page">
        <div className="notfound">
          <p>{team ? "この編成ではまだ練習できる手順がありません" : "編成が見つかりません"}</p>
          <Link to={team ? `/teams/${team.id}` : "/teams"} className="back-link">◀ 戻る</Link>
        </div>
      </div>
    );
  }

  const done = idx === n;
  const step = done ? null : steps[idx];
  const phase = step ? phases.find((p) => p.key === step.phaseKey)! : null;
  const field = phases.find((p) => p.key === "field");
  const owner = step?.item.kind === "step" ? chars.get(step.item.owner.id) : undefined;
  const next = step && idx + 1 < n ? steps[idx + 1] : null;
  const sceneColor = step ? SCENE_COLOR[step.phaseKey] : "var(--accent)";

  return (
    <div className="page prac-page">
      <Link to={`/teams/${team.id}`} className="back-link">◀ 編成に戻る</Link>
      <h2 className="page-title prac-title">{team.name}を練習</h2>
      <PadLayoutToggle />

      <div className="prac-phases" role="group" aria-label="場面">
        {phases.map((p) => {
          const on = !done && p.key === step?.phaseKey;
          return (
            <button key={p.key} type="button" className={`prac-phase-btn${on ? " on" : ""}`}
              style={{ "--scene-color": SCENE_COLOR[p.key] } as React.CSSProperties}
              aria-pressed={on} onClick={() => go(p.start)}>
              {p.title}<small>{p.count}</small>
            </button>
          );
        })}
      </div>

      <div className="prac-progress" aria-hidden="true">
        <span style={{ width: `${(Math.min(idx + 1, n) / n) * 100}%`, background: sceneColor }} />
      </div>

      <div className="prac-stage" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
        {step && phase ? (
          <div className="prac-card" style={{ "--scene-color": sceneColor } as React.CSSProperties} aria-live="polite">
            <p className="prac-meta">
              <span className="prac-scene">{step.phase}</span>
              <span className="prac-count">{idx - phase.start + 1} / {phase.count}</span>
            </p>
            {step.group && <p className="prac-group"><RichText rich={step.group} layout={layout} /></p>}
            {owner ? (
              <div className="prac-owner" style={{ "--owner-color": charColor(owner) } as React.CSSProperties}>
                <CharaFace chara={owner} size="md" />
                <span>{owner.name}</span>
              </div>
            ) : (
              <p className={`prac-kind ${step.item.kind}`}>{KIND_LABEL[step.item.kind as "glue" | "note"]}</p>
            )}
            <p className="prac-text"><RichText rich={step.item.text} layout={layout} /></p>
          </div>
        ) : (
          <div className="prac-card prac-done" aria-live="polite">
            <p className="prac-text">最後まで来ました</p>
            <p className="prac-done-note">ブレイクが終わったら「ブレイクまで」に戻って、また繰り返します。</p>
            <div className="prac-done-btns">
              {field && <button type="button" className="btn-accent" onClick={() => go(field.start)}>ブレイクまでに戻る</button>}
              <button type="button" className="btn-plain" onClick={() => go(0)}>最初から</button>
            </div>
          </div>
        )}

        {next && (
          <p className="prac-next">
            <span>次</span>
            <span><StepText step={next} layout={layout} chars={chars} /></span>
          </p>
        )}
      </div>

      <div className="prac-nav">
        <button type="button" className="btn-plain" disabled={idx === 0} onClick={() => go(idx - 1)}>◀ 前へ</button>
        <span className="prac-pos">{done ? "完了" : `${idx + 1} / ${n}`}</span>
        <button type="button" className="btn-accent" disabled={done} onClick={() => go(idx + 1)}>
          {idx === n - 1 ? "完了 ▶" : "次へ ▶"}
        </button>
      </div>
      <p className="prac-hint">左右にスワイプ、または ← → キーでも進めます</p>
    </div>
  );
}
