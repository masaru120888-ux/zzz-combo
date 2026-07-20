import type { Team } from "../data/types";

// 編成はこの端末のlocalStorageにのみ保存する(v1はバックエンド無し)
const KEY = "zzz-combo-teams-v1";

export function loadTeams(): Team[] {
  try {
    const raw = localStorage.getItem(KEY);
    const data = raw ? JSON.parse(raw) : [];
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

function saveTeams(teams: Team[]) {
  localStorage.setItem(KEY, JSON.stringify(teams));
}

export function findTeam(id: string): Team | undefined {
  return loadTeams().find((t) => t.id === id);
}

export function upsertTeam(team: Team): Team {
  const teams = loadTeams();
  const next = { ...team, updatedAt: new Date().toISOString() };
  const i = teams.findIndex((t) => t.id === team.id);
  if (i >= 0) teams[i] = next;
  else teams.unshift(next);
  saveTeams(teams);
  return next;
}

export function deleteTeam(id: string) {
  saveTeams(loadTeams().filter((t) => t.id !== id));
}

export function newTeamId(): string {
  return `t${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}
