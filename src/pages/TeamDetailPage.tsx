import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { deleteTeam, findTeam, upsertTeam } from "../lib/teams";
import { findCharacter } from "../data/characters";
import { ATTR_COLOR } from "../data/theme";
import { CharaFace } from "../components/CharaFace";
import { ComboRow } from "../components/ComboRow";
import { TeamSynergyPanel } from "../components/TeamSynergyPanel";
import type { Character } from "../data/types";

export function TeamDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [team, setTeam] = useState(() => (id ? findTeam(id) : undefined));

  if (!team) {
    return (
      <div className="page">
        <div className="notfound">
          <p>編成が見つかりません</p>
          <Link to="/teams" className="back-link">◀ 編成一覧に戻る</Link>
        </div>
      </div>
    );
  }

  const members = team.members.map(findCharacter);
  const saveMemo = (memo: string) => setTeam(upsertTeam({ ...team, memo }));
  const remove = () => {
    if (window.confirm(`編成「${team.name}」を削除しますか?`)) {
      deleteTeam(team.id);
      navigate("/teams");
    }
  };

  return (
    <div className="page">
      <Link to="/teams" className="back-link">◀ 編成一覧に戻る</Link>
      <div className="teams-head">
        <h2 className="page-title">{team.name}</h2>
        <div>
          <Link to={`/teams/${team.id}/edit`} className="btn-plain">メンバー変更</Link>{" "}
          <button className="btn-danger" onClick={remove}>削除</button>
        </div>
      </div>

      <div className="member-row">
        {members.map((c, i) =>
          c ? (
            <Link key={c.id} to={`/chara/${c.id}`} className="member-card"
              style={{ borderColor: c.color || ATTR_COLOR[c.attr] }}>
              <CharaFace chara={c} size="md" />
              <span className="member-name">{c.name}</span>
              <span className="member-sub">{c.attr}・{c.role}</span>
            </Link>
          ) : (
            <div key={i} className="member-card">?</div>
          )
        )}
      </div>

      <TeamSynergyPanel members={members.filter((c): c is Character => !!c)} />

      <section className="combo-group">
        <h2>立ち回りメモ(理想の動き)</h2>
        <textarea
          className="team-memo"
          defaultValue={team.memo}
          placeholder={"パーティ全体のローテーションや交代タイミングを自分の言葉でメモする\n(例:雅で溜め→支援で交代バフ→アタッカーで放出)"}
          onBlur={(e) => saveMemo(e.target.value)}
          rows={5}
        />
        <p className="teams-note">入力欄からフォーカスを外すと自動保存されます。</p>
      </section>

      {members.map(
        (c) =>
          c && (
            <section key={c.id} className="combo-group">
              <h2 style={{ borderColor: c.color, color: c.color }}>{c.name} のコンボ</h2>
              {c.combos.length === 0 ? (
                <div className="empty-combos">コンボ未登録</div>
              ) : (
                c.combos.map((combo, i) => <ComboRow key={i} combo={combo} />)
              )}
            </section>
          )
      )}
    </div>
  );
}
