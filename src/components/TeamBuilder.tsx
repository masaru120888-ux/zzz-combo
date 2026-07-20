import { useState } from "react";
import type { Character } from "../data/types";
import { CHARACTERS, findCharacter } from "../data/characters";
import { CharaFace } from "./CharaFace";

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
      <div className="picker-grid">
        {CHARACTERS.map((c) => (
          <button
            key={c.id}
            className={`picker-item${members.includes(c.id) ? " on" : ""}`}
            onClick={() => toggle(c)}
          >
            <CharaFace chara={c} size="sm" />
            <span>{c.name}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
