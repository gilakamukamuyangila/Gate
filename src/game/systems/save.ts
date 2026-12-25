import { GameState } from "../types";

const SAVE_KEY = "kampung_2005_save_v1";
const MUTE_KEY = "kampung_2005_muted";

export function migrateGameState(raw: Partial<GameState>): GameState {
  const state = raw as GameState;
  // Phase 2 defaults
  if (!state.weather) state.weather = "cerah";
  if (typeof state.weatherTimerMin !== "number") state.weatherTimerMin = 360;
  if (!state.pantry) {
    state.pantry = { kangkung: 0, cabai_rawit: 0, tomat: 0, singkong: 0 };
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

  // Phase 3 safe defaults for Phase 1 & Phase 2 saves
  if (!state.materialsWarehouse) {
    state.materialsWarehouse = { semen: 6, pasir: 6, bata_merah: 8, kabel: 6 };
  }
  if (!state.materialsOutdoor) {
    state.materialsOutdoor = { semen: 0, pasir: 0, bata_merah: 0, kabel: 0 };
  }
  if (typeof state.semenMembatu !== "number") state.semenMembatu = 0;
  if (!state.deliveryTruck) {
    state.deliveryTruck = {
      active: false,
      phase: "arriving",
      x: -4,
      y: 21.4,
      cargo: { semen: 0, pasir: 0, bata_merah: 0, kabel: 0 },
      unloadTimer: 0,
    };
  }
  if (!Array.isArray(state.blueprints)) state.blueprints = [];
  if (!state.builderNpc) {
    state.builderNpc = {
      hired: false,
      dailyWage: 45000,
      active: false,
      x: 10,
      y: 20,
      path: [],
      activityLabel: "Siap disewa",
      targetBlueprintId: null,
    };
  }
  if (!state.solar) {
    state.solar = {
      mode: "hybrid",
      panelCount: 0,
      batteryCount: 0,
      hasInverter: false,
      batteryWh: 0,
      batteryCapWh: 0,
      batteryPct: 0,
      solarOutputW: 0,
      houseLoadW: 0,
      acSpikeW: 0,
      acSpikeTimer: 0,
      netFlowW: 0,
      circuits: { rumah: true, pendingin: true, pompa: true },
      lowBatteryCutoffPct: 20,
      autoShedActive: false,
      switchBoxOpen: false,
    };
  }
  if (!Array.isArray(state.rooms)) state.rooms = [];
  if (typeof state.outdoorTempC !== "number") state.outdoorTempC = 29;
  if (!Array.isArray(state.doorPuffs)) state.doorPuffs = [];
  if (!state.pantryFreshness) {
    state.pantryFreshness = { kangkung: 95, cabai_rawit: 95, tomat: 95, singkong: 98 };
  }
  if (typeof state.materialShopOpen !== "boolean") state.materialShopOpen = false;
  if (state.dot && state.dot.targetBlueprintId === undefined) {
    state.dot.targetBlueprintId = null;
  }

  // Ensure Phase 2 & 3 tasks exist
  if (Array.isArray(state.tasks)) {
    if (!state.tasks.some((t) => t.id === "task_first_harvest")) {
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
    if (!state.tasks.some((t) => t.id === "task_solar_plts")) {
      state.tasks.push({
        id: "task_solar_plts",
        title: "Bangun PLTS Rakitan Mandiri",
        description:
          "Pasang minimal 1 Panel Surya, 1 Bank Aki, dan 1 Kotak Sakelar & Inverter PLTS untuk hemat tagihan PLN.",
        reward: 220000,
        completed: false,
        claimed: false,
        order: 9,
        category: "plts",
      });
    }
    if (!state.tasks.some((t) => t.id === "task_cold_storage")) {
      state.tasks.push({
        id: "task_cold_storage",
        title: "Gudang Pendingin & AC",
        description:
          "Pasang Unit AC dan Rak Penyimpanan di ruangan tertutup agar kesegaran hasil panen bertahan lama.",
        reward: 250000,
        completed: false,
        claimed: false,
        order: 10,
        category: "plts",
      });
    }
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
