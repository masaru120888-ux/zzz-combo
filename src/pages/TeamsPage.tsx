import { useState } from "react";
import { Link } from "react-router-dom";
import type { Team } from "../data/types";
import { loadTeams } from "../lib/teams";
import { findCharacter } from "../data/characters";
import { CharaFace } from "../components/CharaFace";

export function TeamsPage() {
  const [teams] = useState<Team[]>(loadTeams);

  return (
    <div className="page">
      <div className="teams-head">
        <h2 className="page-title">保存した編成</h2>
        <Link to="/teams/new" className="btn-accent">＋ 新規編成</Link>
      </div>

      {teams.length === 0 ? (
        <div className="empty-combos">
          編成がまだありません
          <br />
          「＋ 新規編成」から実際に使う3人パーティを登録できます
        </div>
      ) : (
        <div className="team-list">
          {teams.map((t) => (
            <Link key={t.id} to={`/teams/${t.id}`} className="team-card">
              <div className="team-name">{t.name}</div>
              <div className="team-faces">
                {t.members.map((id) => {
                  const c = findCharacter(id);
                  return c ? <CharaFace key={id} chara={c} size="sm" /> : null;
                })}
              </div>
              {t.memo && <div className="team-memo-preview">{t.memo}</div>}
            </Link>
          ))}
        </div>
      )}
      <p className="teams-note">編成はこの端末(ブラウザ)にのみ保存されます。</p>
    </div>
  );
}
