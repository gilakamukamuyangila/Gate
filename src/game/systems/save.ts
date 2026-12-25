import { GameState } from "../types";

const SAVE_KEY = "kampung_2005_save_v1";

export function saveToLocalStorage(state: GameState): boolean {
  try {
    const serialized = JSON.stringify(state);
    window.localStorage.setItem(SAVE_KEY, serialized);
    return true;
  } catch {
    return false;
  }
}

export function loadFromLocalStorage(): GameState | null {
  try {
    const raw = window.localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as GameState;
    if (!parsed || !Array.isArray(parsed.tiles) || !parsed.dot) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function exportSaveJson(state: GameState): void {
  const blob = new Blob([JSON.stringify(state, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `kampung-2005-hari-${state.dayCount}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

export async function importSaveJson(file: File): Promise<GameState | null> {
  try {
    const text = await file.text();
    const parsed = JSON.parse(text) as GameState;
    if (!parsed || !Array.isArray(parsed.tiles) || !parsed.dot) return null;
    return parsed;
  } catch {
    return null;
  }
}
