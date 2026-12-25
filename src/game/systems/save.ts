import { GameState } from "../types";

const SAVE_KEY = "kampung_2005_save_v1";
const MUTE_KEY = "kampung_2005_muted";

export function migrateGameState(raw: Partial<GameState>): GameState {
  const state = raw as GameState;
  // Phase 2 safe backward-compatible defaults
  if (!state.weather) state.weather = "cerah";
  if (typeof state.weatherTimerMin !== "number") state.weatherTimerMin = 360;
  if (!state.pantry) {
    state.pantry = {
      kangkung: 0,
      cabai_rawit: 0,
      tomat: 0,
      singkong: 0,
    };
  }
  if (!Array.isArray(state.buyerOrders)) state.buyerOrders = [];
  if (!Array.isArray(state.plnBills)) state.plnBills = [];
  if (typeof state.whAccumulated !== "number") state.whAccumulated = 0;
  if (typeof state.plnDisconnected !== "boolean") state.plnDisconnected = false;
  if (typeof state.lastNarrativeEventDay !== "number") state.lastNarrativeEventDay = state.dayCount || 1;
  if (typeof state.cropsHarvestedTotal !== "number") state.cropsHarvestedTotal = 0;
  if (state.plumbing && typeof state.plumbing.torenLevel !== "number") {
    state.plumbing.torenLevel = state.plumbing.hasToren ? 65 : 0;
  }
  if (state.dot && state.dot.targetCropPos === undefined) {
    state.dot.targetCropPos = null;
  }
  // Ensure Phase 2 garden task exists if migrating from Phase 1 save
  if (Array.isArray(state.tasks) && !state.tasks.some((t) => t.id === "task_first_harvest")) {
    state.tasks.push({
      id: "task_first_harvest",
      title: "Panen Pertama di Kebun",
      description:
        "Buat Petak Tanah Garapan di halaman, tanam bibit sayur, siram (manual atau Keran Kebun), lalu panen.",
      reward: 95000,
      completed: false,
      claimed: false,
      order: 8,
      category: "kebun",
    });
  }
  return state;
}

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
    const parsed = JSON.parse(raw) as Partial<GameState>;
    if (!parsed || !Array.isArray(parsed.tiles) || !parsed.dot) return null;
    return migrateGameState(parsed);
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
    const parsed = JSON.parse(text) as Partial<GameState>;
    if (!parsed || !Array.isArray(parsed.tiles) || !parsed.dot) return null;
    return migrateGameState(parsed);
  } catch {
    return null;
  }
}

export function loadMutePreference(): boolean {
  try {
    return window.localStorage.getItem(MUTE_KEY) === "1";
  } catch {
    return false;
  }
}

export function saveMutePreference(muted: boolean): void {
  try {
    window.localStorage.setItem(MUTE_KEY, muted ? "1" : "0");
  } catch {
    // ignore
  }
}
