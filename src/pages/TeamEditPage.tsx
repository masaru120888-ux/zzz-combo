import { Link, useNavigate, useParams } from "react-router-dom";
import { findTeam, newTeamId, upsertTeam } from "../lib/teams";
import { TeamBuilder } from "../components/TeamBuilder";

// /teams/new と /teams/:id/edit を兼ねる
export function TeamEditPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const editing = id ? findTeam(id) : undefined;

  if (id && !editing) {
    return (
      <div className="page">
        <div className="notfound">
          <p>編成が見つかりません</p>
          <Link to="/teams" className="back-link">◀ 編成一覧に戻る</Link>
        </div>
      </div>
    );
  }

  const save = (name: string, members: string[]) => {
    const team = upsertTeam({
      id: editing?.id ?? newTeamId(),
      name,
      members,
      memo: editing?.memo ?? "",
      updatedAt: "",
    });
    navigate(`/teams/${team.id}`);
  };

  return (
    <div className="page">
      <Link to={editing ? `/teams/${editing.id}` : "/teams"} className="back-link">
        ◀ 戻る
      </Link>
      <h2 className="page-title">{editing ? "メンバー変更" : "新規編成"}</h2>
      <TeamBuilder
        initialName={editing?.name ?? ""}
        initialMembers={editing?.members ?? []}
        onSave={save}
        onCancel={() => navigate(editing ? `/teams/${editing.id}` : "/teams")}
      />
    </div>
  );
}
