import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  type SavedPlayer,
  type SavedTeam,
  deleteTeam,
  getSavedTeams,
  saveTeam,
} from "@/lib/savedTeamsStore";
import { Check, Edit2, Hash, Plus, Trash2, Users2, X } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

interface Props {
  open: boolean;
  onClose: () => void;
  onSelect: (name: string, players: SavedPlayer[]) => void;
}

type EditState = {
  id: string;
  name: string;
  players: SavedPlayer[];
  newPlayerName: string;
  newPlayerJersey: string;
};

export function SavedTeamPickerDialog({ open, onClose, onSelect }: Props) {
  const [teams, setTeams] = useState<SavedTeam[]>([]);
  const [editState, setEditState] = useState<EditState | null>(null);

  useEffect(() => {
    if (open) {
      setTeams(getSavedTeams());
      setEditState(null);
    }
  }, [open]);

  const reload = () => setTeams(getSavedTeams());

  const handleDelete = (id: string, name: string) => {
    if (!window.confirm(`Delete saved team "${name}"? This cannot be undone.`))
      return;
    deleteTeam(id);
    reload();
    toast.success(`"${name}" deleted.`);
  };

  const handleSelect = (team: SavedTeam) => {
    onSelect(team.name, team.players);
    onClose();
    toast.success(
      `Loaded team "${team.name}" with ${team.players.length} players.`,
    );
  };

  const startEdit = (team: SavedTeam) => {
    setEditState({
      id: team.id,
      name: team.name,
      players: [...team.players],
      newPlayerName: "",
      newPlayerJersey: "",
    });
  };

  const cancelEdit = () => setEditState(null);

  const saveEdit = () => {
    if (!editState) return;
    if (!editState.name.trim()) {
      toast.error("Team name cannot be empty.");
      return;
    }
    saveTeam({
      id: editState.id,
      name: editState.name.trim(),
      players: editState.players,
    });
    reload();
    setEditState(null);
    toast.success("Team saved.");
  };

  const addEditPlayer = () => {
    if (!editState || !editState.newPlayerName.trim()) return;
    const jersey = editState.newPlayerJersey
      ? Number(editState.newPlayerJersey)
      : editState.players.length + 1;
    const nameDup = editState.players.some(
      (p) =>
        p.name.toLowerCase() === editState.newPlayerName.toLowerCase().trim(),
    );
    if (nameDup) {
      toast.error("Duplicate player name.");
      return;
    }
    setEditState((prev) =>
      prev
        ? {
            ...prev,
            players: [
              ...prev.players,
              { name: prev.newPlayerName.trim(), jerseyNumber: jersey },
            ],
            newPlayerName: "",
            newPlayerJersey: "",
          }
        : prev,
    );
  };

  const removeEditPlayer = (idx: number) => {
    setEditState((prev) =>
      prev
        ? { ...prev, players: prev.players.filter((_, i) => i !== idx) }
        : prev,
    );
  };

  const handlePlayerKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      addEditPlayer();
    }
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent
        className="max-w-md w-full bg-card border border-border/50 rounded-2xl p-0 overflow-hidden"
        data-ocid="setup.saved_teams.dialog"
      >
        <DialogHeader className="px-5 pt-5 pb-3 border-b border-border/30">
          <div className="flex items-center gap-2">
            <Users2 className="w-5 h-5 text-primary" />
            <DialogTitle className="font-display font-bold text-lg text-foreground">
              Saved Teams
            </DialogTitle>
          </div>
          <p className="text-xs text-muted-foreground mt-0.5">
            Select a team to auto-fill name and players.
          </p>
        </DialogHeader>

        <ScrollArea className="max-h-[70vh]">
          <div className="px-5 py-4 space-y-3">
            {teams.length === 0 ? (
              <div
                data-ocid="setup.saved_teams.empty_state"
                className="py-10 flex flex-col items-center gap-3 text-center"
              >
                <Users2 className="w-10 h-10 text-muted-foreground/40" />
                <p className="text-sm text-muted-foreground">
                  No saved teams available.
                  <br />
                  Please create a team first.
                </p>
              </div>
            ) : (
              teams.map((team, idx) => (
                <div
                  key={team.id}
                  data-ocid={`setup.saved_teams.item.${idx + 1}`}
                  className="rounded-xl border border-border/40 bg-muted/20 overflow-hidden"
                >
                  {editState?.id === team.id ? (
                    /* EDIT MODE */
                    <div className="p-3 space-y-3">
                      <div className="space-y-1">
                        <Label className="text-xs text-muted-foreground">
                          Team Name
                        </Label>
                        <Input
                          value={editState.name}
                          onChange={(e) =>
                            setEditState((prev) =>
                              prev ? { ...prev, name: e.target.value } : prev,
                            )
                          }
                          className="h-9 bg-input border-border/60 text-sm"
                          autoFocus
                          data-ocid="setup.saved_teams.edit.input"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <Label className="text-xs text-muted-foreground">
                          Players
                        </Label>
                        {editState.players.map((p, pi) => (
                          <div
                            key={`${p.name}-${pi}`}
                            className="flex items-center gap-2 px-2 py-1.5 rounded-lg bg-muted/40 text-xs"
                          >
                            <span className="w-5 h-5 rounded-full bg-primary/20 flex items-center justify-center text-[10px] font-mono text-primary shrink-0">
                              {p.jerseyNumber}
                            </span>
                            <span className="flex-1 text-foreground">
                              {p.name}
                            </span>
                            <button
                              type="button"
                              onClick={() => removeEditPlayer(pi)}
                              className="w-5 h-5 flex items-center justify-center rounded text-destructive/60 hover:text-destructive transition-colors"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </div>
                        ))}

                        {/* Add player row */}
                        <div className="flex gap-1.5 mt-1">
                          <Input
                            value={editState.newPlayerName}
                            onChange={(e) =>
                              setEditState((prev) =>
                                prev
                                  ? { ...prev, newPlayerName: e.target.value }
                                  : prev,
                              )
                            }
                            onKeyDown={handlePlayerKeyDown}
                            placeholder="Player name"
                            className="flex-1 h-8 bg-input border-border/60 text-xs"
                          />
                          <div className="relative w-14">
                            <Hash className="absolute left-1.5 top-1/2 -translate-y-1/2 w-3 h-3 text-muted-foreground pointer-events-none" />
                            <Input
                              type="number"
                              value={editState.newPlayerJersey}
                              onChange={(e) =>
                                setEditState((prev) =>
                                  prev
                                    ? {
                                        ...prev,
                                        newPlayerJersey: e.target.value,
                                      }
                                    : prev,
                                )
                              }
                              placeholder="No"
                              min="0"
                              max="99"
                              className="pl-5 h-8 bg-input border-border/60 text-xs"
                            />
                          </div>
                          <button
                            type="button"
                            onClick={addEditPlayer}
                            className="w-8 h-8 flex items-center justify-center rounded-lg bg-primary/20 text-primary border border-primary/30 hover:bg-primary/30 transition-colors shrink-0"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      <div className="flex gap-2 pt-1">
                        <Button
                          size="sm"
                          onClick={saveEdit}
                          className="flex-1 h-9 bg-neon-green/20 text-neon-green border border-neon-green/30 hover:bg-neon-green/30 text-xs"
                          data-ocid="setup.saved_teams.edit.save_button"
                        >
                          <Check className="w-3.5 h-3.5 mr-1" />
                          Save Changes
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={cancelEdit}
                          className="h-9 px-3 text-muted-foreground hover:text-foreground text-xs"
                          data-ocid="setup.saved_teams.edit.cancel_button"
                        >
                          Cancel
                        </Button>
                      </div>
                    </div>
                  ) : (
                    /* VIEW MODE */
                    <div className="p-3">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="font-semibold text-sm text-foreground flex-1">
                          {team.name}
                        </span>
                        <span className="text-xs text-muted-foreground bg-muted/50 px-2 py-0.5 rounded-full">
                          {team.players.length} players
                        </span>
                      </div>

                      {team.players.length > 0 && (
                        <div className="flex flex-wrap gap-1 mb-3">
                          {team.players.slice(0, 6).map((p, pi) => (
                            <span
                              key={`${p.name}-${pi}`}
                              className="text-xs bg-muted/60 text-foreground/70 px-2 py-0.5 rounded-full border border-border/30"
                            >
                              #{p.jerseyNumber} {p.name}
                            </span>
                          ))}
                          {team.players.length > 6 && (
                            <span className="text-xs text-muted-foreground">
                              +{team.players.length - 6} more
                            </span>
                          )}
                        </div>
                      )}

                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          onClick={() => handleSelect(team)}
                          className="flex-1 h-9 bg-primary/20 text-primary border border-primary/40 hover:bg-primary/30 text-xs font-semibold"
                          data-ocid={`setup.saved_teams.select_button.${idx + 1}`}
                        >
                          <Check className="w-3.5 h-3.5 mr-1" />
                          Select Team
                        </Button>
                        <button
                          type="button"
                          onClick={() => startEdit(team)}
                          className="w-9 h-9 flex items-center justify-center rounded-lg border border-border/40 bg-muted/30 text-muted-foreground hover:text-primary hover:border-primary/40 hover:bg-primary/10 transition-colors shrink-0"
                          data-ocid={`setup.saved_teams.edit_button.${idx + 1}`}
                          title="Edit team"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(team.id, team.name)}
                          className="w-9 h-9 flex items-center justify-center rounded-lg border border-destructive/30 bg-destructive/10 text-destructive/60 hover:text-destructive hover:bg-destructive/20 transition-colors shrink-0"
                          data-ocid={`setup.saved_teams.delete_button.${idx + 1}`}
                          title="Delete team"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </ScrollArea>

        <div className="px-5 py-3 border-t border-border/30">
          <Button
            variant="ghost"
            onClick={onClose}
            className="w-full h-9 text-muted-foreground hover:text-foreground text-sm"
            data-ocid="setup.saved_teams.close_button"
          >
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
