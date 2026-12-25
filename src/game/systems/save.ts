import { GameState } from "../types";

const SAVE_KEY = "kampung_2005_save_v1";
const MUTE_KEY = "kampung_2005_muted";

function finiteNonNeg(val: unknown, fallback: number): number {
  return typeof val === "number" && Number.isFinite(val) && val >= 0 ? val : fallback;
}

function finitePositiveInt(val: unknown, fallback: number): number {
  return typeof val === "number" && Number.isFinite(val) && val >= 1 ? Math.floor(val) : fallback;
}

function safeMaterialStock(raw: unknown, fallback: { semen: number; pasir: number; bata_merah: number; kabel: number }) {
  const obj = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  return {
    semen: finiteNonNeg(obj.semen, fallback.semen),
    pasir: finiteNonNeg(obj.pasir, fallback.pasir),
    bata_merah: finiteNonNeg(obj.bata_merah, fallback.bata_merah),
    kabel: finiteNonNeg(obj.kabel, fallback.kabel),
  };
}

export function migrateGameState(raw: Partial<GameState>): GameState {
  const state = (raw && typeof raw === "object" ? raw : {}) as GameState;

  // Validate core numeric & dimension fields
  state.version = 3;
  state.mapWidth = finitePositiveInt(state.mapWidth, 42);
  state.mapHeight = finitePositiveInt(state.mapHeight, 26);
  state.money = finiteNonNeg(state.money, 850000);
  state.dayCount = finitePositiveInt(state.dayCount, 1);
  state.minuteOfDay =
    typeof state.minuteOfDay === "number" && Number.isFinite(state.minuteOfDay)
      ? Math.max(0, Math.min(1439.99, state.minuteOfDay))
      : 7 * 60 + 15;
  state.dailyIncome = finiteNonNeg(state.dailyIncome, 0);
  state.dailyExpense = finiteNonNeg(state.dailyExpense, 0);
  state.lastBillDay = finitePositiveInt(state.lastBillDay, 1);
  state.tickCount = finiteNonNeg(state.tickCount, 0);
  if (state.speed !== 0 && state.speed !== 1 && state.speed !== 2 && state.speed !== 3) {
    state.speed = 1;
  }

  // Validate tiles array dimensions if present
  if (Array.isArray(state.tiles)) {
    state.tiles = state.tiles.slice(0, state.mapHeight);
    for (let y = 0; y < state.mapHeight; y++) {
      if (!Array.isArray(state.tiles[y])) {
        state.tiles[y] = [];
      }
      for (let x = 0; x < state.mapWidth; x++) {
        if (!state.tiles[y][x] || typeof state.tiles[y][x] !== "object") {
          state.tiles[y][x] = {
            x,
            y,
            zone: "player_plot",
            floor: "grass",
            wall: "none",
            hasRoof: false,
            hasWire: false,
            hasCleanPipe: false,
            hasWastePipe: false,
            item: null,
            crop: null,
            powered: false,
            hasWater: false,
            waterPressure: "none",
            hasDrainage: false,
            drainToDitch: false,
            switchOn: true,
            irrigated: false,
          };
        }
      }
      state.tiles[y].length = state.mapWidth;
    }
  }

  // Phase 2 defaults (deep-merged)
  if (state.weather !== "cerah" && state.weather !== "mendung" && state.weather !== "hujan") {
    state.weather = "cerah";
  }
  state.weatherTimerMin = finiteNonNeg(state.weatherTimerMin, 360);
  const rawPantry = (state.pantry && typeof state.pantry === "object" ? state.pantry : {}) as Record<string, unknown>;
  state.pantry = {
    kangkung: finiteNonNeg(rawPantry.kangkung, 0),
    cabai_rawit: finiteNonNeg(rawPantry.cabai_rawit, 0),
    tomat: finiteNonNeg(rawPantry.tomat, 0),
    singkong: finiteNonNeg(rawPantry.singkong, 0),
  };
  if (!Array.isArray(state.buyerOrders)) state.buyerOrders = [];
  if (!Array.isArray(state.plnBills)) state.plnBills = [];
  state.whAccumulated = finiteNonNeg(state.whAccumulated, 0);
  if (typeof state.plnDisconnected !== "boolean") state.plnDisconnected = false;
  state.lastNarrativeEventDay = finitePositiveInt(state.lastNarrativeEventDay, state.dayCount);
  state.cropsHarvestedTotal = finiteNonNeg(state.cropsHarvestedTotal, 0);
  if (state.plumbing && typeof state.plumbing === "object") {
    state.plumbing.torenLevel =
      typeof state.plumbing.torenLevel === "number" && Number.isFinite(state.plumbing.torenLevel)
        ? Math.max(0, Math.min(100, state.plumbing.torenLevel))
        : state.plumbing.hasToren
        ? 65
        : 0;
  }
  if (state.dot && state.dot.targetCropPos === undefined) {
    state.dot.targetCropPos = null;
  }

  // Phase 3 safe deep-merged defaults
  state.materialsWarehouse = safeMaterialStock(state.materialsWarehouse, {
    semen: 4,
    pasir: 4,
    bata_merah: 6,
    kabel: 4,
  });
  state.materialsOutdoor = safeMaterialStock(state.materialsOutdoor, {
    semen: 0,
    pasir: 0,
    bata_merah: 0,
    kabel: 0,
  });
  state.semenMembatu = finiteNonNeg(state.semenMembatu, 0);

  const rawTruck = (state.deliveryTruck && typeof state.deliveryTruck === "object"
    ? state.deliveryTruck
    : {}) as Record<string, unknown>;
  state.deliveryTruck = {
    active: Boolean(rawTruck.active),
    phase:
      rawTruck.phase === "arriving" || rawTruck.phase === "unloading" || rawTruck.phase === "leaving"
        ? rawTruck.phase
        : "arriving",
    x: typeof rawTruck.x === "number" && Number.isFinite(rawTruck.x) ? rawTruck.x : -4,
    y: typeof rawTruck.y === "number" && Number.isFinite(rawTruck.y) ? rawTruck.y : 21.4,
    cargo: safeMaterialStock(rawTruck.cargo, { semen: 0, pasir: 0, bata_merah: 0, kabel: 0 }),
    unloadTimer: finiteNonNeg(rawTruck.unloadTimer, 0),
  };

  if (!Array.isArray(state.blueprints)) state.blueprints = [];

  const rawNpc = (state.builderNpc && typeof state.builderNpc === "object"
    ? state.builderNpc
    : {}) as Record<string, unknown>;
  state.builderNpc = {
    hired: Boolean(rawNpc.hired),
    dailyWage: finiteNonNeg(rawNpc.dailyWage, 20000),
    active: Boolean(rawNpc.active),
    x: typeof rawNpc.x === "number" && Number.isFinite(rawNpc.x) ? rawNpc.x : 10,
    y: typeof rawNpc.y === "number" && Number.isFinite(rawNpc.y) ? rawNpc.y : 20,
    path: Array.isArray(rawNpc.path) ? (rawNpc.path as Array<{ x: number; y: number }>) : [],
    activityLabel: typeof rawNpc.activityLabel === "string" ? rawNpc.activityLabel : "Siap disewa",
    targetBlueprintId: typeof rawNpc.targetBlueprintId === "string" ? rawNpc.targetBlueprintId : null,
    workedToday: Boolean(rawNpc.workedToday),
  };

  const rawSolar = (state.solar && typeof state.solar === "object"
    ? state.solar
    : {}) as Record<string, unknown>;
  const rawCircuits = (rawSolar.circuits && typeof rawSolar.circuits === "object"
    ? rawSolar.circuits
    : {}) as Record<string, unknown>;
  state.solar = {
    mode:
      rawSolar.mode === "pln" || rawSolar.mode === "plts" || rawSolar.mode === "hybrid"
        ? rawSolar.mode
        : "hybrid",
    panelCount: finiteNonNeg(rawSolar.panelCount, 0),
    batteryCount: finiteNonNeg(rawSolar.batteryCount, 0),
    hasInverter: Boolean(rawSolar.hasInverter),
    batteryWh: finiteNonNeg(rawSolar.batteryWh, 0),
    batteryCapWh: finiteNonNeg(rawSolar.batteryCapWh, 0),
    batteryPct: Math.min(100, finiteNonNeg(rawSolar.batteryPct, 0)),
    solarOutputW: finiteNonNeg(rawSolar.solarOutputW, 0),
    houseLoadW: finiteNonNeg(rawSolar.houseLoadW, 0),
    acSpikeW: finiteNonNeg(rawSolar.acSpikeW, 0),
    acSpikeTimer: finiteNonNeg(rawSolar.acSpikeTimer, 0),
    netFlowW:
      typeof rawSolar.netFlowW === "number" && Number.isFinite(rawSolar.netFlowW)
        ? rawSolar.netFlowW
        : 0,
    circuits: {
      rumah: typeof rawCircuits.rumah === "boolean" ? rawCircuits.rumah : true,
      pendingin: typeof rawCircuits.pendingin === "boolean" ? rawCircuits.pendingin : true,
      pompa: typeof rawCircuits.pompa === "boolean" ? rawCircuits.pompa : true,
    },
    lowBatteryCutoffPct: Math.max(10, Math.min(50, finiteNonNeg(rawSolar.lowBatteryCutoffPct, 20))),
    autoShedActive: Boolean(rawSolar.autoShedActive),
    pltsBlackout: Boolean(rawSolar.pltsBlackout),
    manualCircuitOverride: Boolean(rawSolar.manualCircuitOverride),
    switchBoxOpen: false,
  };

  if (!Array.isArray(state.rooms)) state.rooms = [];
  state.outdoorTempC =
    typeof state.outdoorTempC === "number" && Number.isFinite(state.outdoorTempC)
      ? state.outdoorTempC
      : 29;
  if (!Array.isArray(state.doorPuffs)) state.doorPuffs = [];
  const rawFresh = (state.pantryFreshness && typeof state.pantryFreshness === "object"
    ? state.pantryFreshness
    : {}) as Record<string, unknown>;
  state.pantryFreshness = {
    kangkung: Math.min(100, finiteNonNeg(rawFresh.kangkung, 95)),
    cabai_rawit: Math.min(100, finiteNonNeg(rawFresh.cabai_rawit, 95)),
    tomat: Math.min(100, finiteNonNeg(rawFresh.tomat, 95)),
    singkong: Math.min(100, finiteNonNeg(rawFresh.singkong, 98)),
  };
  if (typeof state.materialShopOpen !== "boolean") state.materialShopOpen = false;
  if (state.selectedTilePos === undefined) state.selectedTilePos = null;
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
