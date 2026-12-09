import { useMemo, useState } from "react";
import type { Character } from "../data/types";
import { CHARACTERS, findCharacter } from "../data/characters";
import { scoreWithMembers } from "../lib/synergy";
import { CharaFace } from "./CharaFace";

// 相性の印のしきい値(src/lib/synergy.ts の点数)
const MARK = [
  { min: 6, label: "相性◎", cls: "great" },
  { min: 3, label: "相性◯", cls: "good" },
];

interface Props {
  initialName: string;
  initialMembers: string[];
  onSave: (name: string, members: string[]) => void;
  onCancel: () => void;
}

// 3人編成の作成/編集フォーム。キャラをタップして選択/解除する
export function TeamBuilder({ initialName, initialMembers, onSave, onCancel }: Props) {
  const [name, setName] = useState(initialName);
  const [members, setMembers] = useState<string[]>(initialMembers);
  const [bySynergy, setBySynergy] = useState(false);

  // 選んだメンバーとの相性。メンバーがいない時は計算しない
  const scores = useMemo(() => {
    const m = new Map<string, { score: number; why: string }>();
    if (members.length === 0) return m;
    for (const c of CHARACTERS) {
      if (members.includes(c.id)) continue;
      const r = scoreWithMembers(c, members);
      m.set(c.id, { score: r.score, why: r.reasons.slice(0, 3).map((x) => x.text).join("\n") });
    }
    return m;
  }, [members]);
  const list = bySynergy && members.length
    ? [...CHARACTERS].sort((a, b) => (scores.get(b.id)?.score ?? -99) - (scores.get(a.id)?.score ?? -99))
    : CHARACTERS;

  const toggle = (c: Character) => {
    setMembers((prev) =>
      prev.includes(c.id)
        ? prev.filter((id) => id !== c.id)
        : prev.length < 3
          ? [...prev, c.id]
          : prev
    );
  };

  const full = members.length === 3;
  return (
    <div>
      <input
        className="team-name-input"
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="編成名(例:雅氷結パ)"
        maxLength={30}
      />
      <div className="slot-row">
        {[0, 1, 2].map((i) => {
          const c = members[i] ? findCharacter(members[i]) : undefined;
          return c ? (
            <button key={i} className="slot filled" onClick={() => toggle(c)} title="タップで外す">
              <CharaFace chara={c} size="sm" />
              <span>{c.name}</span>
            </button>
          ) : (
            <div key={i} className="slot">{i + 1}人目</div>
          );
        })}
      </div>
      <div className="builder-actions">
        <button className="btn-accent" disabled={!full || !name.trim()} onClick={() => onSave(name.trim(), members)}>
          保存
        </button>
        <button className="btn-plain" onClick={onCancel}>キャンセル</button>
        {!full && <span className="builder-hint">あと{3 - members.length}人選択</span>}
      </div>
      {members.length > 0 && (
        <div className="synergy-bar">
          <span>選んだキャラと相性の良いキャラに「相性◎」「相性◯」が付きます</span>
          <button className={`filter-chip${bySynergy ? " on" : ""}`} style={bySynergy ? { background: "var(--accent)" } : undefined}
            onClick={() => setBySynergy((v) => !v)} aria-pressed={bySynergy}>
            相性順に並べる
          </button>
        </div>
      )}
      <div className="picker-grid">
        {list.map((c) => {
          const s = scores.get(c.id);
          const mark = s ? MARK.find((m) => s.score >= m.min) : undefined;
          return (
            <button
              key={c.id}
              className={`picker-item${members.includes(c.id) ? " on" : ""}`}
              onClick={() => toggle(c)}
              title={mark ? s!.why : undefined}
            >
              {mark && <span className={`picker-mark ${mark.cls}`}>{mark.label}</span>}
              <CharaFace chara={c} size="sm" />
              <span>{c.name}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
