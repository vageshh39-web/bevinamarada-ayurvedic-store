export type SavedPlayer = { name: string; jerseyNumber: number };
export type SavedTeam = { id: string; name: string; players: SavedPlayer[] };

const STORAGE_KEY = "vk_saved_teams";

export function getSavedTeams(): SavedTeam[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as SavedTeam[];
  } catch {
    return [];
  }
}

export function saveTeam(team: SavedTeam): void {
  const teams = getSavedTeams();
  const idx = teams.findIndex((t) => t.id === team.id);
  if (idx >= 0) {
    teams[idx] = team;
  } else {
    teams.push(team);
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(teams));
}

export function deleteTeam(id: string): void {
  const teams = getSavedTeams().filter((t) => t.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(teams));
}

export function addTeam(name: string, players: SavedPlayer[]): SavedTeam {
  const team: SavedTeam = {
    id: crypto.randomUUID(),
    name,
    players,
  };
  saveTeam(team);
  return team;
}
